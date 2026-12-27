import "server-only";
import { asUser, publicError, type Actor } from "@/lib/server/db";
import { int, isUuid, oneOf, text } from "@/lib/server/validate";
import type { AdminYes, MyYes, SendingYes } from "@/lib/sending-cloud";

/**
 * Wall of Yeses (the Cloud of Witnesses) queries. Every function runs as the
 * person asking, or as an anonymous visitor, so the rules in
 * db/migrations/0007 to 0009, 0014 and 0015 decide what they can read and
 * change:
 *
 * - A yes for the wall needs an account, one each, and waits for a moderator.
 *   Its author can change it, take it down, or keep only the count.
 * - A yes that isn't for the wall needs no account. It adds one to a number
 *   and stores nothing at all, so whatever else was typed is dropped here
 *   before it reaches the database.
 * - Visitors and signed-in people see approved public entries only, through
 *   the wall columns below. user_id, device_id and moderation notes never
 *   leave the server except, for the notes, to a moderator.
 */

type Result = { ok: boolean; error?: string };

/** What the public wall shows. Never add device_id, user_id or flagged_reason here (see 0009). */
const WALL_COLUMNS = "id, first_name, region, prayer, said_yes_at, public, souls_walking_with, prayed_for_count";
const ADMIN_COLUMNS = `${WALL_COLUMNS}, hidden, flagged_reason, device_id, review`;

const NAME_MAX = 32;
const REGION_MAX = 64;
const PRAYER_MAX = 280;
const REASON_MAX = 280;
const SOULS_MAX = 10_000;
// Device ids are made in the browser (lib/sending-cloud.ts): a UUID, or a
// short base-36 string where crypto.randomUUID is missing.
const DEVICE_ID = /^[A-Za-z0-9_-]{1,64}$/;
// PostgREST capped every read at 1000 rows; keep the same ceiling.
const MAX_ROWS = 1000;

const NOT_FOUND = "We couldn't find that entry.";

function deviceId(v: unknown): string | null {
  return typeof v === "string" && DEVICE_ID.test(v) ? v : null;
}

/** A trimmed string of 1..max characters; null when empty, too long or not a string. */
function bounded(v: unknown, max: number): string | null {
  const t = text(v, max + 1);
  return t && t.length <= max ? t : null;
}

/** Everyone who has said yes: on the wall, waiting to be read, or private. */
export async function getYesCount(actor: Actor): Promise<number> {
  try {
    const rows = await asUser(actor, (q) => q<{ count: number }>("select public.count_yeses() as count"));
    return rows[0]?.count ?? 0;
  } catch (err) {
    publicError(err);
    return 0;
  }
}

/** Recent public entries for the wall, newest first. */
export async function listCloud(actor: Actor, limit: unknown): Promise<SendingYes[]> {
  const n = int(limit, 1, MAX_ROWS, 60);
  try {
    return await asUser(actor, (q) =>
      q<SendingYes>(
        `select ${WALL_COLUMNS} from public.sending_covenant
          where public = true and hidden = false ${actor ? "and review = 'shown'" : ""}
          order by said_yes_at desc
          limit $1`,
        [n]
      )
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

export type SayYesInput = {
  firstName?: unknown;
  region?: unknown;
  prayer?: unknown;
  isPublic?: unknown;
  deviceId?: unknown;
};

export type SayYesResult = { ok: true; private: true } | { ok: true; private: false; yes: MyYes } | { ok: false; error: string };

/**
 * Say yes. With isPublic false, everything else in the input is ignored and
 * nothing about the person is stored, returned or logged.
 */
export async function sayYes(actor: Actor, raw: SayYesInput | null | undefined): Promise<SayYesResult> {
  const input: SayYesInput = raw && typeof raw === "object" ? raw : {};
  // Anything other than a real boolean is refused rather than guessed, so
  // nobody is made public by mistake.
  if (typeof input.isPublic !== "boolean") return { ok: false, error: "Please choose whether your yes goes on the wall." };
  if (!input.isPublic) {
    try {
      // Run as a visitor even when someone is signed in: this has nothing to
      // do with their account.
      await asUser(null, (q) => q("select public.say_private_yes()"));
      return { ok: true, private: true };
    } catch (err) {
      return { ok: false, error: publicError(err, "We couldn't count your yes just now. Please try again in a moment.") };
    }
  }
  if (!actor) return { ok: false, error: "Please sign in to put your yes on the wall, or untick the box to be counted privately." };
  const v = readYes(input);
  if (!v) return { ok: false, error: "Please check your first name and country." };
  try {
    const rows = await asUser(actor, (q) =>
      q<MyYes>(
        `insert into public.sending_covenant (first_name, region, prayer, public)
         values ($1, $2, $3, true)
         returning ${WALL_COLUMNS}, review`,
        [v.firstName, v.region, v.prayer]
      )
    );
    return rows[0] ? { ok: true, private: false, yes: rows[0] } : { ok: false, error: "We couldn't save your yes. Please try again." };
  } catch (err) {
    if ((err as { code?: string })?.code === "23505") {
      return { ok: false, error: "You've already said yes from this account. You can change it below." };
    }
    return { ok: false, error: publicError(err, "We couldn't save your yes. Please try again.") };
  }
}

function readYes(input: SayYesInput): { firstName: string; region: string; prayer: string | null } | null {
  const firstName = bounded(input.firstName, NAME_MAX);
  const region = bounded(input.region, REGION_MAX);
  if (!firstName || !region) return null;
  if (input.prayer != null && typeof input.prayer !== "string") return null;
  const prayer = text(input.prayer, PRAYER_MAX + 1);
  if (prayer && prayer.length > PRAYER_MAX) return null;
  return { firstName, region, prayer };
}

/** This account's own entry, wherever it is in review. */
export async function getMyAccountYes(actor: Actor): Promise<MyYes | null> {
  if (!actor) return null;
  try {
    const rows = await asUser(actor, (q) => q<MyYes>(`select ${WALL_COLUMNS}, review from public.my_yes()`));
    return rows[0] ?? null;
  } catch (err) {
    publicError(err);
    return null;
  }
}

/** Change your entry. It waits for a moderator again before it shows. */
export async function editMyYes(actor: Actor, raw: SayYesInput | null | undefined): Promise<{ ok: boolean; yes?: MyYes; error?: string }> {
  if (!actor) return { ok: false, error: "Please sign in first." };
  const v = readYes(raw && typeof raw === "object" ? raw : {});
  if (!v) return { ok: false, error: "Please check your first name and country." };
  try {
    const rows = await asUser(actor, (q) =>
      q<MyYes>(
        `update public.sending_covenant set first_name = $1, region = $2, prayer = $3
          where id in (select id from public.my_yes()) returning ${WALL_COLUMNS}, review`,
        [v.firstName, v.region, v.prayer]
      )
    );
    return rows[0] ? { ok: true, yes: rows[0] } : { ok: false, error: NOT_FOUND };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

/** Take your entry off the wall for good. `keepCount` leaves your yes in the number, with nothing about you. */
export async function removeMyYes(actor: Actor, keepCount: unknown): Promise<Result> {
  if (!actor) return { ok: false, error: "Please sign in first." };
  try {
    const rows = await asUser(actor, (q) =>
      keepCount === true
        ? q<{ ok: boolean }>("select public.make_my_yes_private() as ok")
        : q<{ ok: boolean }>("delete from public.sending_covenant where id in (select id from public.my_yes()) returning true as ok")
    );
    return rows[0]?.ok ? { ok: true } : { ok: false, error: NOT_FOUND };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

/** One entry by id, if the caller can see it (public and unhidden, or any entry for an admin). */
export async function getMyYes(actor: Actor, id: unknown): Promise<SendingYes | null> {
  if (!isUuid(id)) return null;
  try {
    const rows = await asUser(actor, (q) =>
      q<SendingYes>(`select ${WALL_COLUMNS} from public.sending_covenant where id = $1`, [id])
    );
    return rows[0] ?? null;
  } catch (err) {
    publicError(err);
    return null;
  }
}

/** Sum of souls_walking_with across the entries on the wall. */
export async function getTotalSouls(actor: Actor): Promise<number> {
  try {
    const rows = await asUser(actor, (q) =>
      q<{ total: number }>(
        `select coalesce(sum(souls_walking_with), 0) as total from public.sending_covenant
          where public = true and hidden = false ${actor ? "and review = 'shown'" : ""}`
      )
    );
    return rows[0]?.total ?? 0;
  } catch (err) {
    publicError(err);
    return 0;
  }
}

/**
 * Set your own souls count (clamped to 0..10000) through update_my_souls(),
 * which matches your account, or for an entry older than accounts the device
 * that made it. Null when neither matches or the entry is hidden.
 */
export async function updateMySouls(actor: Actor, id: unknown, device: unknown, n: unknown): Promise<SendingYes | null> {
  const dev = deviceId(device) ?? "";
  if (!isUuid(id) || (!dev && !actor)) return null;
  const souls = int(n, 0, SOULS_MAX, 0);
  try {
    return await asUser(actor, async (q) => {
      const [r] = await q<{ n: number | null }>("select public.update_my_souls($1, $2, $3) as n", [id, dev, souls]);
      if (typeof r?.n !== "number") return null;
      const rows = await q<SendingYes>(`select ${WALL_COLUMNS} from public.sending_covenant where id = $1`, [id]);
      return rows[0] ?? null;
    });
  } catch (err) {
    publicError(err);
    return null;
  }
}

/** Lift up one entry in prayer through pray_for_yes(). Returns the new count. */
export async function prayForYes(actor: Actor, yesId: unknown): Promise<{ ok: boolean; count?: number; error?: string }> {
  if (!isUuid(yesId)) return { ok: false, error: NOT_FOUND };
  try {
    const rows = await asUser(actor, (q) => q<{ count: number }>("select public.pray_for_yes($1) as count", [yesId]));
    const count = rows[0]?.count;
    return { ok: true, count: typeof count === "number" ? count : undefined };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

// ── Moderators (each function checks is_moderator() itself, and 0014 logs every decision) ─

export async function listYesesForAdmin(actor: Actor, filter: unknown, limit: unknown): Promise<AdminYes[]> {
  if (!actor) return [];
  const hidden = oneOf(filter, ["visible", "hidden"] as const, "visible") === "hidden";
  const n = int(limit, 1, MAX_ROWS, 200);
  try {
    return await asUser(actor, (q) => q<AdminYes>(`select ${ADMIN_COLUMNS} from public.admin_yeses($1, $2)`, [hidden, n]));
  } catch (err) {
    publicError(err);
    return [];
  }
}

async function decide(actor: Actor, id: string, decision: "show" | "hide" | "delete", reason: string | null): Promise<Result> {
  if (!actor) return { ok: false, error: "Please sign in first." };
  try {
    const [r] = await asUser(actor, (q) =>
      q<{ found: boolean }>("select public.mod_decide('yes', $1, $2, $3) as found", [id, decision, reason])
    );
    return r?.found ? { ok: true } : { ok: false, error: NOT_FOUND };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

/** Hide an entry (with an optional reason), or put it on the wall. */
export async function setYesHidden(actor: Actor, id: unknown, hidden: unknown, reason?: unknown): Promise<Result> {
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };
  if (typeof hidden !== "boolean") return { ok: false, error: "Choose whether to hide or restore the entry." };
  return decide(actor, id, hidden ? "hide" : "show", hidden ? text(reason, REASON_MAX) : null);
}

export async function deleteYesAsAdmin(actor: Actor, id: unknown): Promise<Result> {
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };
  return decide(actor, id, "delete", null);
}
