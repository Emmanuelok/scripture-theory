#!/usr/bin/env node
// Apply the SQL files in db/migrations to the database in DATABASE_URL.
//
//   node scripts/db-migrate.mjs           apply anything new
//   node scripts/db-migrate.mjs --status  list what has been applied
//
// Railway runs this as the service's pre-deploy command, so a deploy only
// goes live once the database is up to date. Each file runs once, in name
// order, inside its own transaction. The files are also written to be safe
// to re-run by hand.
//
// After migrating, any addresses in ADMIN_EMAILS (comma-separated) are added
// to the admin allowlist. Addresses are never removed automatically.

import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "db", "migrations");
const LOCK_KEY = 482_190_331; // arbitrary, fixed: one migrator at a time

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("[db-migrate] DATABASE_URL is not set, so there is nothing to migrate. The app will run without cloud features.");
  process.exit(0);
}

const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 15_000 });

function checksum(sql) {
  return createHash("sha256").update(sql).digest("hex").slice(0, 16);
}

async function main() {
  await client.connect();
  await client.query("select pg_advisory_lock($1)", [LOCK_KEY]);
  try {
    await client.query(`
      create schema if not exists ops;
      revoke all on schema ops from public;
      create table if not exists ops.schema_migrations (
        name        text primary key,
        checksum    text not null,
        applied_at  timestamptz not null default now()
      );
    `);
    const { rows } = await client.query("select name, checksum, applied_at from ops.schema_migrations order by name");
    const applied = new Map(rows.map((r) => [r.name, r]));

    const files = readdirSync(DIR).filter((f) => /^\d{4}_.+\.sql$/.test(f)).sort();

    if (process.argv.includes("--status")) {
      for (const f of files) {
        const a = applied.get(f);
        console.log(`${a ? "applied " + a.applied_at.toISOString() : "pending                 "}  ${f}`);
      }
      return;
    }

    let ran = 0;
    for (const f of files) {
      const sql = readFileSync(path.join(DIR, f), "utf8");
      const sum = checksum(sql);
      const prev = applied.get(f);
      if (prev) {
        if (prev.checksum !== sum) {
          console.warn(`[db-migrate] ${f} has changed since it was applied. It will not run again; add a new migration file for the change.`);
        }
        continue;
      }
      process.stdout.write(`[db-migrate] applying ${f} … `);
      await client.query("begin");
      try {
        await client.query(sql);
        await client.query("insert into ops.schema_migrations (name, checksum) values ($1, $2)", [f, sum]);
        await client.query("commit");
        ran++;
        console.log("done");
      } catch (err) {
        await client.query("rollback").catch(() => {});
        console.log("failed");
        throw new Error(`${f}: ${err.message}`);
      }
    }
    console.log(ran ? `[db-migrate] applied ${ran} migration(s).` : "[db-migrate] the database is up to date.");

    const admins = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
    if (admins.length) {
      const res = await client.query(
        "insert into public.admin_emails (email) select unnest($1::text[]) on conflict do nothing",
        [admins]
      );
      console.log(`[db-migrate] admin allowlist: ${res.rowCount} new, ${admins.length} configured.`);
    }
  } finally {
    await client.query("select pg_advisory_unlock($1)", [LOCK_KEY]).catch(() => {});
  }
}

main()
  .then(() => client.end())
  .catch(async (err) => {
    console.error("[db-migrate] stopped:", err.message);
    await client.end().catch(() => {});
    process.exit(1);
  });
