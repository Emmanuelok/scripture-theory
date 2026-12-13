/**
 * Shared setup for database tests.
 *
 * These tests run only when TEST_DATABASE_URL points at a Postgres server
 * whose user can create databases (for example
 * postgres://postgres@127.0.0.1:54329/postgres). Each test file gets a fresh
 * database with every migration applied, so files never see each other's
 * rows. Without TEST_DATABASE_URL the suites are skipped.
 */
import { execFileSync } from "node:child_process";
import path from "node:path";
import pg from "pg";
import type { Actor } from "@/lib/server/db";

export const TEST_DB_URL = process.env.TEST_DATABASE_URL;
export const hasTestDb = Boolean(TEST_DB_URL);

function withDb(url: string, db: string) {
  const u = new URL(url);
  u.pathname = `/${db}`;
  return u.toString();
}

/** Create a fresh, fully migrated database and point DATABASE_URL at it. */
export async function freshDatabase(name: string): Promise<string> {
  // TEST_DB_PREFIX keeps two test runs on one server from using the same names.
  const prefix = (process.env.TEST_DB_PREFIX ?? "").replace(/[^a-z0-9_]/gi, "_").toLowerCase();
  const db = `st_test_${prefix}${name.replace(/[^a-z0-9_]/gi, "_").toLowerCase()}`;
  const admin = new pg.Client({ connectionString: TEST_DB_URL });
  await admin.connect();
  await admin.query(`drop database if exists ${db} with (force)`);
  await admin.query(`create database ${db}`);
  await admin.end();
  const url = withDb(TEST_DB_URL!, db);
  execFileSync("node", [path.resolve(__dirname, "../../scripts/db-migrate.mjs")], {
    env: { ...process.env, DATABASE_URL: url, ADMIN_EMAILS: "admin@example.test" },
    stdio: "pipe",
  });
  process.env.DATABASE_URL = url;
  return url;
}

/** Create people the way sign-in does (identity."user" mirrors into auth.users). */
export async function makeActors(url: string, emails: string[]): Promise<Record<string, Exclude<Actor, null>>> {
  const c = new pg.Client({ connectionString: url });
  await c.connect();
  const out: Record<string, Exclude<Actor, null>> = {};
  for (const email of emails) {
    const r = await c.query(
      `insert into identity."user" (name, email, "emailVerified") values ($1, $2, true) returning id`,
      [email.split("@")[0], email]
    );
    out[email.split("@")[0]] = { id: r.rows[0].id, email };
  }
  await c.end();
  return out;
}

/** Run raw SQL as the database owner (for arranging test data). */
export async function ownerQuery<R extends pg.QueryResultRow = pg.QueryResultRow>(url: string, sql: string, params: unknown[] = []) {
  const c = new pg.Client({ connectionString: url });
  await c.connect();
  try {
    return (await c.query<R>(sql, params)).rows;
  } finally {
    await c.end();
  }
}

/** Close the app's pool so the test process can exit. */
export async function closePools() {
  await globalThis.__stPool?.end().catch(() => {});
  globalThis.__stPool = undefined;
}
