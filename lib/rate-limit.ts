/**
 * Best-effort in-memory rate limiter (fixed window).
 *
 * Intended for abuse control on expensive/abusable API routes (e.g. the
 * email-sending intake endpoint). On serverless platforms each instance
 * keeps its own counter, so this bounds — but does not perfectly cap —
 * distributed abuse. For a hard global limit, back this with a shared store
 * (such as Redis); the interface is intentionally swappable.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
let lastSweep = 0;

function sweep(now: number) {
  // Amortised cleanup so the map can't grow unbounded under attack.
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, b] of buckets) {
    if (b.resetAt <= now) buckets.delete(key);
  }
}

export type RateLimitResult = {
  ok: boolean;
  remaining: number;
  resetAt: number;
  retryAfterSec: number;
};

/**
 * @param key    stable identity for the caller (e.g. ip:route)
 * @param limit  max requests allowed per window
 * @param windowMs  window length in milliseconds
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  sweep(now);
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { ok: true, remaining: limit - 1, resetAt, retryAfterSec: 0 };
  }
  if (existing.count >= limit) {
    return {
      ok: false,
      remaining: 0,
      resetAt: existing.resetAt,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  existing.count += 1;
  return { ok: true, remaining: limit - existing.count, resetAt: existing.resetAt, retryAfterSec: 0 };
}

/**
 * Extract a best-effort client IP from proxy headers. Railway sets X-Real-IP
 * itself; the first X-Forwarded-For entry is whatever the caller typed, so it
 * is only used elsewhere. For limits that must survive a restart, use
 * takeByAddress() in lib/server/limits.ts.
 */
export function clientIp(req: Request): string {
  const real = req.headers.get("x-real-ip")?.trim();
  if (process.env.RAILWAY_ENVIRONMENT_NAME) return real || "unknown";
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || real || "unknown";
}
