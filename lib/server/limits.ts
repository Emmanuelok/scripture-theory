import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { asSystem, dbConfigured } from "@/lib/server/db";
import { rateLimit } from "@/lib/rate-limit";

/**
 * Rate limits kept in Postgres (identity.rate_limit), so a restart or a new
 * deploy doesn't clear them.
 *
 * Who is being limited (an IP address, a handle, an account) is never
 * written down. Each row's key is a keyed hash of the scope and the caller,
 * made with a key derived from BETTER_AUTH_SECRET, and rows are deleted soon
 * after their window closes.
 */

export type Allowance = { ok: true } | { ok: false; retryAfterSec: number };

let fallbackKey: Buffer | null = null;

function hashKey(): Buffer {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (secret) return createHmac("sha256", secret).update("rate-limit-key.v1").digest();
  // Sign-in is off without the secret. Limits still work until the next restart.
  fallbackKey ??= randomBytes(32);
  return fallbackKey;
}

function rowKey(scope: string, who: string): string {
  return createHmac("sha256", hashKey()).update(`${scope}\n${who}`).digest("hex");
}

let lastPurge = 0;

/** Delete rows whose window has closed. Runs at most once a minute per process. */
export async function purgeRateLimits(force = false): Promise<number> {
  const now = Date.now();
  if (!force && now - lastPurge < 60_000) return 0;
  lastPurge = now;
  const rows = await asSystem((q) =>
    q<{ n: number }>("with gone as (delete from identity.rate_limit where expires_at <= now() returning 1) select count(*) as n from gone")
  );
  return rows[0]?.n ?? 0;
}

/** Count one try. Refuses once `limit` tries have been made inside the window. */
export async function take(scope: string, who: string, limit: number, windowSec: number): Promise<Allowance> {
  const [row] = await asSystem((q) =>
    q<{ hits: number; wait: number }>(
      `insert into identity.rate_limit as r (key, hits, expires_at)
       values ($1, 1, now() + make_interval(secs => $2))
       on conflict (key) do update set
         hits = case when r.expires_at <= now() then 1 else r.hits + 1 end,
         expires_at = case when r.expires_at <= now() then excluded.expires_at else r.expires_at end
       returning hits, ceil(extract(epoch from (expires_at - now())))::int as wait`,
      [rowKey(scope, who), windowSec]
    )
  );
  purgeRateLimits().catch(() => {});
  return row.hits <= limit ? { ok: true } : { ok: false, retryAfterSec: Math.max(1, row.wait) };
}

/** Forget the tries counted so far (after a successful sign-in, say). */
export async function forget(scope: string, who: string): Promise<void> {
  await asSystem((q) => q("delete from identity.rate_limit where key = $1", [rowKey(scope, who)]));
}

/**
 * The caller's network address, for limits only. IPv6 is cut to its /64,
 * which one household usually shares.
 *
 * On Railway the edge sets X-Real-IP itself, so a client can't forge it the
 * way it can X-Forwarded-For.
 */
export function addressFrom(h: Headers): string {
  const onRailway = Boolean(process.env.RAILWAY_ENVIRONMENT_NAME);
  const raw = onRailway
    ? h.get("x-real-ip")
    : (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip"));
  const ip = (raw ?? "").trim().toLowerCase();
  if (!ip) return "unknown";
  if (!ip.includes(":") || ip.startsWith("::ffff:")) return ip.replace("::ffff:", "");
  const [head, tail] = ip.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups = ip.includes("::") ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right] : left;
  return `${groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":")}::/64`;
}

/**
 * A limit for something a visitor can do without an account. The database
 * count uses the hashed address; if the database can't be reached the check
 * falls back to this process's memory rather than letting everything through.
 */
export async function takeByAddress(h: Headers | null, scope: string, limit: number, windowSec: number): Promise<Allowance> {
  const who = h ? addressFrom(h) : "unknown";
  if (dbConfigured()) {
    try {
      return await take(scope, who, limit, windowSec);
    } catch (err) {
      console.error("[limits]", err instanceof Error ? err.message : err);
    }
  }
  const r = rateLimit(`${scope}:${who}`, limit, windowSec * 1000);
  return r.ok ? { ok: true } : { ok: false, retryAfterSec: r.retryAfterSec };
}

export function waitText(sec: number): string {
  if (sec < 90) return "a minute";
  if (sec < 3600) return `${Math.ceil(sec / 60)} minutes`;
  const h = Math.ceil(sec / 3600);
  return h === 1 ? "an hour" : `${h} hours`;
}
