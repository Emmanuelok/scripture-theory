import "server-only";
import { asUser, publicError, type Actor } from "@/lib/server/db";
import { int, isUuid, oneOf, text } from "@/lib/server/validate";
import type { FlagReason, PrayerRequest } from "@/lib/prayer-wall";

/**
 * Prayer Wall queries. Every function runs as the person asking (or as an
 * anonymous visitor), so the row-level security in 0003, 0005 and 0009
 * decides what they can read and change, as it did under Supabase.
 */

type Result = { ok: boolean; error?: string };

const PUBLIC_COLUMNS =
  "id, alias, body, language, status, prayer_count, flagged_count, created_at, updated_at";

export async function listRequests(
  actor: Actor,
  opts: { limit?: unknown; language?: unknown; status?: unknown } = {}
): Promise<PrayerRequest[]> {
  const status = oneOf(opts.status, ["open", "answered"] as const, "open");
  const language = text(opts.language, 8);
  const limit = int(opts.limit, 1, 200, 50);
  try {
    // Public feed: the poster's user_id is never selected (see 0009).
    return await asUser(actor, (q) =>
      q<PrayerRequest>(
        `select ${PUBLIC_COLUMNS} from public.prayer_requests
          where status = $1 and ($2::text is null or language = $2)
          order by created_at desc limit $3`,
        [status, language, limit]
      )
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

export async function listMyRequests(actor: Actor): Promise<PrayerRequest[]> {
  if (!actor) return [];
  try {
    return await asUser(actor, (q) =>
      q<PrayerRequest>(
        "select * from public.prayer_requests where user_id = $1 order by created_at desc",
        [actor.id]
      )
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

export async function listMyIntercessions(actor: Actor): Promise<{ request: PrayerRequest; prayedAt: string }[]> {
  if (!actor) return [];
  try {
    // Inner join: a request the person can no longer see (hidden by
    // moderators, deleted) drops out, as the embedded select did before.
    const rows = await asUser(actor, (q) =>
      q<PrayerRequest & { prayed_at_: string }>(
        `select r.*, i.prayed_at as prayed_at_
           from public.prayer_intercessions i
           join public.prayer_requests r on r.id = i.request_id
          where i.intercessor_user_id = $1
          order by i.prayed_at desc
          limit 100`,
        [actor.id]
      )
    );
    return rows.map(({ prayed_at_, ...request }) => ({ request, prayedAt: prayed_at_ }));
  } catch (err) {
    publicError(err);
    return [];
  }
}

export async function submitRequest(
  actor: Actor,
  input: { body?: unknown; alias?: unknown; language?: unknown; anonymous?: unknown }
): Promise<{ ok: boolean; request?: PrayerRequest; error?: string }> {
  if (!actor) return { ok: false, error: "Sign in first." };
  const body = text(input.body, 600);
  if (!body || body.length < 5) return { ok: false, error: "At least 5 characters." };
  const alias = text(input.alias, 60);
  const language = text(input.language, 8) || "en";
  try {
    const rows = await asUser(actor, (q) =>
      q<PrayerRequest>(
        `insert into public.prayer_requests (user_id, alias, body, language)
         values ($1, $2, $3, $4) returning *`,
        [input.anonymous === true ? null : actor.id, alias, body, language]
      )
    );
    return rows[0] ? { ok: true, request: rows[0] } : { ok: false, error: "Submit failed." };
  } catch (err) {
    return { ok: false, error: publicError(err, "Submit failed.") };
  }
}

export async function deleteRequest(actor: Actor, id: unknown): Promise<Result> {
  if (!isUuid(id)) return { ok: false, error: "Unknown request." };
  try {
    await asUser(actor, (q) => q("delete from public.prayer_requests where id = $1", [id]));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

export async function markAnswered(actor: Actor, id: unknown): Promise<Result> {
  if (!isUuid(id)) return { ok: false, error: "Unknown request." };
  try {
    await asUser(actor, (q) => q("update public.prayer_requests set status = 'answered' where id = $1", [id]));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

export async function prayFor(actor: Actor, requestId: unknown): Promise<{ ok: boolean; count?: number; error?: string }> {
  if (!actor) return { ok: false, error: "Sign in to pray." };
  if (!isUuid(requestId)) return { ok: false, error: "Unknown request." };
  try {
    const rows = await asUser(actor, (q) => q<{ count: number }>("select public.pray_for($1) as count", [requestId]));
    const count = rows[0]?.count;
    return { ok: true, count: typeof count === "number" ? count : undefined };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

export async function flagRequest(actor: Actor, requestId: unknown, reason: unknown): Promise<Result> {
  if (!isUuid(requestId)) return { ok: false, error: "Unknown request." };
  try {
    await asUser(actor, (q) =>
      q("select public.flag_prayer_request($1, $2)", [requestId, text(reason, 300) ?? ""])
    );
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

export async function listPrayedIds(actor: Actor): Promise<string[]> {
  if (!actor) return [];
  try {
    const rows = await asUser(actor, (q) =>
      q<{ request_id: string }>(
        "select request_id from public.prayer_intercessions where intercessor_user_id = $1",
        [actor.id]
      )
    );
    return rows.map((r) => r.request_id);
  } catch (err) {
    publicError(err);
    return [];
  }
}

// ── Admin (each policy and function checks is_admin() itself) ─────

export async function adminListPrayerRequests(actor: Actor, status: unknown, limit: unknown): Promise<PrayerRequest[]> {
  if (!actor) return [];
  try {
    return await asUser(actor, (q) =>
      q<PrayerRequest>("select * from public.admin_list_prayer_requests($1, $2)", [
        oneOf(status, ["open", "answered", "hidden", "all"] as const, "all"),
        int(limit, 1, 500, 100),
      ])
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

export async function adminListFlagReasons(actor: Actor, requestId: unknown): Promise<FlagReason[]> {
  if (!actor || !isUuid(requestId)) return [];
  try {
    return await asUser(actor, (q) =>
      q<FlagReason>("select reason, at from public.admin_list_flag_reasons($1)", [requestId])
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

export async function adminSetRequestStatus(actor: Actor, id: unknown, status: unknown): Promise<Result> {
  if (!isUuid(id)) return { ok: false, error: "Unknown request." };
  const s = oneOf(status, ["open", "answered", "hidden"] as const, "open");
  try {
    await asUser(actor, (q) => q("update public.prayer_requests set status = $2 where id = $1", [id, s]));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

export async function adminDeleteRequest(actor: Actor, id: unknown): Promise<Result> {
  return deleteRequest(actor, id);
}
