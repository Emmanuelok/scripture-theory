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
// After migrating:
//   ADMIN_EMAILS      addresses (comma-separated) added to the admin allowlist.
//                     Addresses are never removed automatically.
//   ADMIN_HANDLES     handles (comma-separated) set aside for administrators
//   ADMIN_CLAIM_CODE  the one-time code, 16 characters or more, that turns the
//                     account with a set-aside handle into an administrator.
//                     Only a scrypt hash is stored. Being listed grants
//                     nothing without the code. See db/migrations/README.md.

import { readFileSync, readdirSync } from "node:fs";
import { createHash, randomBytes, scryptSync } from "node:crypto";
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

/** The same normal form as handleKey() in lib/handles.ts. */
function handleKey(raw) {
  return raw.normalize("NFKC").trim().toLowerCase().normalize("NFKC");
}

/** The same format as hashPassword() in better-auth/crypto, which checks it. */
function hashCode(code) {
  const salt = randomBytes(16).toString("hex");
  const key = scryptSync(code.normalize("NFKC"), salt, 64, { N: 16384, r: 16, p: 1, maxmem: 128 * 16384 * 16 * 2 });
  return `${salt}:${key.toString("hex")}`;
}

const MIN_CLAIM_CODE = 16;

async function setAsideAdminHandles() {
  const handles = [...new Set((process.env.ADMIN_HANDLES || "").split(",").map(handleKey).filter(Boolean))];
  const code = (process.env.ADMIN_CLAIM_CODE || "").trim();
  const usable = code.length >= MIN_CLAIM_CODE;
  if (code && !usable) {
    console.warn(`[db-migrate] ADMIN_CLAIM_CODE is shorter than ${MIN_CLAIM_CODE} characters, so it was ignored.`);
  }
  // Take the code away from every handle that hasn't used it, then give it
  // back to the ones listed now. Deleting either variable therefore disarms it.
  await client.query("update identity.admin_handles set code_hash = null where claimed_at is null");
  let armed = 0;
  for (const handle of handles) {
    const { rows } = await client.query(
      `insert into identity.admin_handles (handle, code_hash) values ($1, $2)
       on conflict (handle) do update set code_hash = excluded.code_hash
         where identity.admin_handles.claimed_at is null
       returning handle`,
      [handle, usable ? hashCode(code) : null]
    );
    if (rows.length && usable) armed++;
  }
  if (handles.length) {
    console.log(`[db-migrate] admin handles: ${handles.length} set aside, ${armed} waiting to be claimed with the code.`);
  }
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

    await setAsideAdminHandles();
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
