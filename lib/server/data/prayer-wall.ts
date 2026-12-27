import "server-only";
import { asUser, publicError, type Actor } from "@/lib/server/db";
import { int, isUuid, oneOf, text } from "@/lib/server/validate";
import type { AdminPrayer, FlagReason, MyPrayer, PrayerRequest } from "@/lib/prayer-wall";

/**
 * Prayer Wall queries. Every function runs as the person asking (or as an
 * anonymous visitor), so the rules in db/migrations/0003, 0005, 0009 and
 * 0014 decide what they can read and change:
 *
 * - A request belongs to its author's account, named or not, and no request
 *   role can read the column that says whose it is. My posts works because
 *   the database compares the author itself.
 * - The database decides whether a new or edited request shows at once or
 *   waits for a moderator. Nothing sent from here can change that answer.
 * - A request that was taken down stays down whatever its author does.
 */

type Result = { ok: boolean; error?: string };

/** What anyone may see. user_id isn't readable by any request role. */
const PUBLIC_COLUMNS = "id, alias, body, language, status, prayer_count, created_at, updated_at";
/** What the author sees of their own. */
const MY_COLUMNS = `${PUBLIC_COLUMNS}, anonymous, review, edited_at`;

const UNKNOWN = "We couldn't find that request.";

export async function listRequests(
  actor: Actor,
  opts: { limit?: unknown; language?: unknown; status?: unknown } = {}
): Promise<PrayerRequest[]> {
  const status = oneOf(opts.status, ["open", "answered"] as const, "open");
  const language = text(opts.language, 8);
  const limit = int(opts.limit, 1, 200, 50);
  try {
    // `review` is asked for by the policy, but a moderator's policy is wider
    // than the public one, so say it here too: the feed is the public feed.
    return await asUser(actor, (q) =>
      q<PrayerRequest>(
        `select ${PUBLIC_COLUMNS} from public.prayer_requests
          where status = $1 and ($2::text is null or language = $2)
            ${actor ? "and review = 'shown'" : ""}
          order by created_at desc limit $3`,
        [status, language, limit]
      )
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

export async function listMyRequests(actor: Actor): Promise<MyPrayer[]> {
  if (!actor) return [];
  try {
    return await asUser(actor, (q) =>
      q<MyPrayer>(
        `select ${MY_COLUMNS} from public.prayer_requests
          where id in (select public.my_prayer_ids()) order by created_at desc`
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
    // moderators, deleted) drops out.
    const rows = await asUser(actor, (q) =>
      q<PrayerRequest & { prayed_at_: string }>(
        `select ${PUBLIC_COLUMNS.split(", ").map((c) => `r.${c}`).join(", ")}, i.prayed_at as prayed_at_
           from public.prayer_intercessions i
           join public.prayer_requests r on r.id = i.request_id and r.review = 'shown'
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

type Input = { body?: unknown; alias?: unknown; language?: unknown; anonymous?: unknown };

function readInput(input: Input) {
  const body = text(input.body, 600);
  if (!body || body.length < 5) return null;
  const alias = text(input.alias, 60);
  return {
    body,
    // No name given means no name shown, whatever the box says.
    anonymous: input.anonymous === true || !alias,
    alias: input.anonymous === true ? null : alias,
    language: text(input.language, 8) || "en",
  };
}

export async function submitRequest(
  actor: Actor,
  input: Input
): Promise<{ ok: boolean; request?: MyPrayer; error?: string }> {
  if (!actor) return { ok: false, error: "Sign in first." };
  const v = readInput(input);
  if (!v) return { ok: false, error: "At least 5 characters." };
  try {
    const rows = await asUser(actor, (q) =>
      q<MyPrayer>(
        `insert into public.prayer_requests (anonymous, alias, body, language)
         values ($1, $2, $3, $4) returning ${MY_COLUMNS}`,
        [v.anonymous, v.alias, v.body, v.language]
      )
    );
    return rows[0] ? { ok: true, request: rows[0] } : { ok: false, error: "Submit failed." };
  } catch (err) {
    return { ok: false, error: publicError(err, "We couldn't save your request. Please try again.") };
  }
}

/** Change your own request. It is checked again, so it may wait before it shows. */
export async function editRequest(
  actor: Actor,
  id: unknown,
  input: Input
): Promise<{ ok: boolean; request?: MyPrayer; error?: string }> {
  if (!actor) return { ok: false, error: "Sign in first." };
  if (!isUuid(id)) return { ok: false, error: UNKNOWN };
  const v = readInput(input);
  if (!v) return { ok: false, error: "At least 5 characters." };
  try {
    const rows = await asUser(actor, (q) =>
      q<MyPrayer>(
        `update public.prayer_requests set anonymous = $2, alias = $3, body = $4, language = $5
          where id = $1 and id in (select public.my_prayer_ids()) returning ${MY_COLUMNS}`,
        [id, v.anonymous, v.alias, v.body, v.language]
      )
    );
    return rows[0] ? { ok: true, request: rows[0] } : { ok: false, error: UNKNOWN };
  } catch (err) {
    return { ok: false, error: publicError(err, "We couldn't save your changes. Please try again.") };
  }
}

export async function deleteRequest(actor: Actor, id: unknown): Promise<Result> {
  if (!isUuid(id)) return { ok: false, error: UNKNOWN };
  if (!actor) return { ok: false, error: "Sign in first." };
  try {
    const rows = await asUser(actor, (q) => q("delete from public.prayer_requests where id = $1 returning id", [id]));
    return rows.length ? { ok: true } : { ok: false, error: UNKNOWN };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

/** Mark your own request answered, or open again. This never brings back one that was taken down. */
export async function markAnswered(actor: Actor, id: unknown, answered: unknown = true): Promise<Result> {
  if (!isUuid(id)) return { ok: false, error: UNKNOWN };
  if (!actor) return { ok: false, error: "Sign in first." };
  try {
    const rows = await asUser(actor, (q) =>
      q("update public.prayer_requests set status = $2 where id = $1 and id in (select public.my_prayer_ids()) returning id", [
        id,
        answered === false ? "open" : "answered",
      ])
    );
    return rows.length ? { ok: true } : { ok: false, error: UNKNOWN };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

export async function prayFor(actor: Actor, requestId: unknown): Promise<{ ok: boolean; count?: number; error?: string }> {
  if (!actor) return { ok: false, error: "Sign in to pray." };
  if (!isUuid(requestId)) return { ok: false, error: UNKNOWN };
  try {
    const rows = await asUser(actor, (q) => q<{ count: number }>("select public.pray_for($1) as count", [requestId]));
    const count = rows[0]?.count;
    return { ok: true, count: typeof count === "number" ? count : undefined };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

/** The older way to report a request. Screens use reportItem() in lib/server/data/safety.ts. */
export async function flagRequest(actor: Actor, requestId: unknown, reason: unknown): Promise<Result> {
  if (!isUuid(requestId)) return { ok: false, error: UNKNOWN };
  if (!actor) return { ok: false, error: "Please sign in first." };
  try {
    await asUser(actor, (q) =>
      q("select public.report_item('prayer', $1, 'other', $2)", [requestId, text(reason, 300) ?? ""])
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

// ── Moderators (each function checks is_moderator() itself, and 0014 logs every decision) ─

export async function adminListPrayerRequests(actor: Actor, status: unknown, limit: unknown): Promise<AdminPrayer[]> {
  if (!actor) return [];
  try {
    return await asUser(actor, (q) =>
      q<AdminPrayer>(
        `select ${MY_COLUMNS}, flagged_count, review_reasons from public.admin_list_prayer_requests($1, $2)`,
        [oneOf(status, ["waiting", "open", "answered", "hidden", "all"] as const, "all"), int(limit, 1, 500, 100)]
      )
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
  if (!isUuid(id)) return { ok: false, error: UNKNOWN };
  const s = oneOf(status, ["open", "answered", "hidden"] as const, "open");
  return decide(actor, id, s === "hidden" ? "hide" : s === "answered" ? "answered" : "show");
}

export async function adminDeleteRequest(actor: Actor, id: unknown): Promise<Result> {
  if (!isUuid(id)) return { ok: false, error: UNKNOWN };
  return decide(actor, id, "delete");
}

async function decide(actor: Actor, id: string, decision: string): Promise<Result> {
  try {
    const [r] = await asUser(actor, (q) =>
      q<{ found: boolean }>("select public.mod_decide('prayer', $1, $2) as found", [id, decision])
    );
    return r?.found ? { ok: true } : { ok: false, error: UNKNOWN };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}
