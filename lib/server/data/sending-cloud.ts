import "server-only";
import { asUser, publicError, type Actor } from "@/lib/server/db";
import { int, isUuid, oneOf, text } from "@/lib/server/validate";
import type { AdminYes, SendingYes } from "@/lib/sending-cloud";

/**
 * Wall of Yeses (the Cloud of Witnesses) queries. Every function runs as the
 * person asking, or as an anonymous visitor, so the row-level security and
 * column grants in db/migrations/0007, 0008 and 0009 decide what they can
 * read and change:
 *
 * - Visitors and signed-in people see public, unhidden entries only, and
 *   only through the wall columns below: first name, country or region,
 *   the optional prayer and the two counters. device_id, user_id and
 *   flagged_reason never leave the server except to an admin.
 * - Anyone may register a yes. Counters, timestamps, moderation flags and
 *   user_id take their defaults.
 * - The souls count changes only through update_my_souls(), which matches
 *   the entry's id and the device that created it.
 * - Admins (is_admin(), 0005) read every entry and can hide, restore or
 *   delete one.
 */

type Result = { ok: boolean; error?: string };

/** What the public wall shows. Never add device_id, user_id or flagged_reason here (see 0009). */
const WALL_COLUMNS = "id, first_name, region, prayer, said_yes_at, public, souls_walking_with, prayed_for_count";
const ADMIN_COLUMNS = `${WALL_COLUMNS}, hidden, flagged_reason, device_id`;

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

/**
 * Number of entries the caller can see. For visitors and signed-in people
 * that is the public, unhidden entries; admins count every entry.
 */
export async function getYesCount(actor: Actor): Promise<number> {
  try {
    // count(id), not count(*): anon holds SELECT on named columns only (0009).
    const rows = await asUser(actor, (q) =>
      q<{ count: number }>("select count(id) as count from public.sending_covenant")
    );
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
          where public = true and hidden = false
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

/** Register a yes. Returns the new entry's wall columns, or null on failure. */
export async function sayYes(actor: Actor, raw: SayYesInput | null | undefined): Promise<SendingYes | null> {
  const input: SayYesInput = raw && typeof raw === "object" ? raw : {};
  const firstName = bounded(input.firstName, NAME_MAX);
  const region = bounded(input.region, REGION_MAX);
  if (!firstName || !region) return null;
  if (input.prayer != null && typeof input.prayer !== "string") return null;
  const prayer = text(input.prayer, PRAYER_MAX + 1);
  if (prayer && prayer.length > PRAYER_MAX) return null;
  // Missing means public, as before. Anything other than a real boolean is
  // refused rather than guessed, so nobody is made public by mistake.
  if (input.isPublic != null && typeof input.isPublic !== "boolean") return null;
  const isPublic = input.isPublic ?? true;
  try {
    // RETURNING reads the new row back under the wall's SELECT policy. A
    // private entry is not visible to its (non-admin) author, so Postgres
    // refuses the insert, exactly as PostgREST's insert().select() did.
    const rows = await asUser(actor, (q) =>
      q<SendingYes>(
        `insert into public.sending_covenant (first_name, region, prayer, public, device_id)
         values ($1, $2, $3, $4, $5)
         returning ${WALL_COLUMNS}`,
        [firstName, region, prayer, isPublic, deviceId(input.deviceId)]
      )
    );
    return rows[0] ?? null;
  } catch (err) {
    publicError(err);
    return null;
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

/** Sum of souls_walking_with across the entries the caller can see. */
export async function getTotalSouls(actor: Actor): Promise<number> {
  try {
    const rows = await asUser(actor, (q) =>
      q<{ total: number }>("select coalesce(sum(souls_walking_with), 0) as total from public.sending_covenant")
    );
    return rows[0]?.total ?? 0;
  } catch (err) {
    publicError(err);
    return 0;
  }
}

/**
 * Set this device's own souls count (clamped to 0..10000) through
 * update_my_souls(), then read the entry back. Null when the id and device
 * don't match, the entry is hidden, or the caller can't see it.
 */
export async function updateMySouls(actor: Actor, id: unknown, device: unknown, n: unknown): Promise<SendingYes | null> {
  const dev = deviceId(device);
  if (!isUuid(id) || !dev) return null;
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

// ── Admin (the policies in 0007 check is_admin() themselves) ──────

/**
 * Entries for the moderation queue, including private ones, with device_id
 * and flagged_reason. Asks is_admin() as well as relying on RLS: signed-in
 * people can see public rows, and these columns must reach admins only.
 */
export async function listYesesForAdmin(actor: Actor, filter: unknown, limit: unknown): Promise<AdminYes[]> {
  if (!actor) return [];
  const hidden = oneOf(filter, ["visible", "hidden"] as const, "visible") === "hidden";
  const n = int(limit, 1, MAX_ROWS, 200);
  try {
    return await asUser(actor, (q) =>
      q<AdminYes>(
        `select ${ADMIN_COLUMNS} from public.sending_covenant
          where public.is_admin() and hidden = $1
          order by said_yes_at desc
          limit $2`,
        [hidden, n]
      )
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

/** Hide an entry (with an optional reason) or restore it. Rows a non-admin can't update are left alone. */
export async function setYesHidden(actor: Actor, id: unknown, hidden: unknown, reason?: unknown): Promise<Result> {
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };
  if (typeof hidden !== "boolean") return { ok: false, error: "Choose whether to hide or restore the entry." };
  const flaggedReason = hidden ? text(reason, REASON_MAX) : null;
  try {
    await asUser(actor, (q) =>
      q("update public.sending_covenant set hidden = $2, flagged_reason = $3 where id = $1", [id, hidden, flaggedReason])
    );
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

/** Delete an entry. Rows a non-admin can't delete are left alone. */
export async function deleteYesAsAdmin(actor: Actor, id: unknown): Promise<Result> {
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };
  try {
    await asUser(actor, (q) => q("delete from public.sending_covenant where id = $1", [id]));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}
