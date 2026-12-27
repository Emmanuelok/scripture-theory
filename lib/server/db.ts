import "server-only";
import { Pool, types, type QueryResultRow } from "pg";

// Return values in the same shapes Supabase's API used, so code written
// against it keeps working: timestamps as ISO strings, dates as
// "YYYY-MM-DD", and counts and numerics as numbers.
types.setTypeParser(1184, (v) => new Date(v).toISOString()); // timestamptz
types.setTypeParser(1114, (v) => new Date(`${v}Z`).toISOString()); // timestamp (stored as UTC)
types.setTypeParser(1082, (v) => v); // date
types.setTypeParser(20, (v) => Number(v)); // int8, e.g. count(*)
types.setTypeParser(1700, (v) => Number(v)); // numeric

/**
 * Postgres access for the server (Railway Postgres in production).
 *
 * Every query the app runs on someone's behalf goes through `asUser`. It
 * opens a transaction, switches to the `anon` or `authenticated` role and
 * records who is asking in `request.jwt.claims`. The row-level security
 * policies in db/migrations read that back through auth.uid() and
 * auth.email(), so the database itself decides what each person may see or
 * change, exactly as it did under Supabase.
 *
 * `asSystem` skips that and runs as the database owner. Use it only for
 * work that is not done on anyone's behalf (health checks, aggregate counts
 * for a verified admin) and never with input that selects other people's
 * rows.
 */

declare global {
  // Reused across hot reloads in development and across route modules.
  var __stPool: Pool | undefined;
}

export type Actor = { id: string; email: string | null } | null;

export type Query = <R extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
) => Promise<R[]>;

export class DbNotConfiguredError extends Error {
  constructor() {
    super("The database is not configured.");
    this.name = "DbNotConfiguredError";
  }
}

export function dbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getPool(): Pool | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!globalThis.__stPool) {
    globalThis.__stPool = new Pool({
      connectionString: url,
      max: Number(process.env.PG_POOL_MAX || 10),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
    globalThis.__stPool.on("error", (err) => console.error("[db] idle client error:", err.message));
  }
  return globalThis.__stPool;
}

async function run<T>(actor: Actor | "system", fn: (q: Query) => Promise<T>): Promise<T> {
  const pool = getPool();
  if (!pool) throw new DbNotConfiguredError();
  const client = await pool.connect();
  try {
    await client.query("begin");
    if (actor !== "system") {
      const claims = actor
        ? { sub: actor.id, email: actor.email ? actor.email.toLowerCase() : null, role: "authenticated" }
        : { role: "anon" };
      await client.query(
        "select set_config('request.jwt.claims', $1, true), set_config('role', $2, true)",
        [JSON.stringify(claims), actor ? "authenticated" : "anon"]
      );
    }
    const q: Query = async (text, params) => (await client.query(text, params as unknown[])).rows;
    const result = await fn(q);
    await client.query("commit");
    return result;
  } catch (err) {
    await client.query("rollback").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

/** Run queries as this person (or as an anonymous visitor when `actor` is null). */
export function asUser<T>(actor: Actor, fn: (q: Query) => Promise<T>): Promise<T> {
  return run(actor, fn);
}

/** Run queries as the database owner. See the note at the top of this file. */
export function asSystem<T>(fn: (q: Query) => Promise<T>): Promise<T> {
  return run("system", fn);
}

// Codes raised by the rules in db/migrations/0012 to 0015, as sentences.
const RAISED: Record<string, string> = {
  age_not_confirmed: "Please confirm on your account page that you're 16 or over first.",
  daily_limit: "You've reached today's limit for this. Please come back tomorrow.",
  item_not_found: "We couldn't find that. It may have been taken down already.",
  own_item: "That one is yours. You can change or remove it yourself.",
  not_allowed: "You don't have permission to do that.",
  reason_needed: "Please give a reason. The person will see it.",
  not_yourself: "You can't change your own role. Ask another administrator.",
  unknown_decision: "That isn't a decision we know.",
  unknown_role: "That isn't a role we know.",
};

/**
 * Turn a database error into something safe to show. Messages raised on
 * purpose by our own SQL functions (`raise exception 'cohort_not_found'`)
 * are short snake_case codes and pass through; anything else is logged and
 * replaced with a generic sentence so table and column names never leak.
 */
export function publicError(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (err instanceof DbNotConfiguredError) return "Cloud features aren't switched on yet.";
  const msg = err instanceof Error ? err.message : String(err);
  if (RAISED[msg]) return RAISED[msg];
  if (/^[a-z][a-z0-9_]{2,40}$/.test(msg)) return msg;
  if (/row-level security|permission denied/i.test(msg)) return "You don't have permission to do that.";
  if (/authentication required/i.test(msg)) return "Please sign in first.";
  console.error("[db]", msg);
  return fallback;
}
