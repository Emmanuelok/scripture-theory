import "server-only";
import { asUser, dbConfigured, publicError, type Actor } from "@/lib/server/db";
import { int, isUuid, text } from "@/lib/server/validate";
import type { AdminTestimony, PublishedTestimony } from "@/lib/testimonies-cloud";

/**
 * Testimonies queries. Every function runs as the person asking, or as an
 * anonymous visitor, so the row-level security in db/migrations/0006 and the
 * column grants in 0009 decide what they can read and change:
 *
 * - Anyone may submit a testimony. It always starts as 'pending', and only
 *   the columns the believer writes are set; id, user_id, published_at and
 *   created_at take their defaults.
 * - Visitors and signed-in people read published testimonies only, through
 *   the public columns below. contact goes to admins only, and device_id
 *   and user_id are never returned to anyone.
 * - Admins (is_admin(), 0005) read every testimony, contact included, and
 *   move it between pending, published and hidden.
 */

type Result = { ok: boolean; error?: string };
type Status = AdminTestimony["status"];

const STATUSES = ["pending", "published", "hidden"] as const;

/**
 * What the witness page shows. Every column here is in the anon column
 * grant from 0009. Never add contact, device_id or user_id.
 */
const PUBLIC_COLUMNS = "id, first_name, initials_only, place, before_text, encounter, now_text, verse, created_at";
const ADMIN_COLUMNS =
  "id, first_name, initials_only, place, before_text, encounter, now_text, verse, contact, status, published_at, created_at";

// The same limits as validateTestimony() in lib/testimonies-cloud.ts and the
// check constraints in 0006.
const FIRST_NAME_MAX = 64;
const PLACE_MAX = 96;
const TEXT_MIN = 10;
const TEXT_MAX = 2000;
const VERSE_MAX = 64;
const CONTACT_MAX = 256;
// Device ids are made in the browser: a UUID, or a short base-36 string
// where crypto.randomUUID is missing.
const DEVICE_ID = /^[A-Za-z0-9_-]{1,64}$/;
// PostgREST capped every read at 1000 rows; keep the same ceiling.
const MAX_ROWS = 1000;

const NOT_FOUND = "We couldn't find that testimony.";
const NOT_SAVED = "We couldn't save your testimony. Please try again, or send it by email instead.";
const NOT_SET_UP = "This site can't save testimonies yet. Please send yours by email or copy it instead.";

function isStatus(v: unknown): v is Status {
  return typeof v === "string" && (STATUSES as readonly string[]).includes(v);
}

/** A string, or nothing at all. Anything else (numbers, objects) is refused. */
function optionalString(v: unknown): v is string | undefined | null {
  return v == null || typeof v === "string";
}

/**
 * Published testimonies, newest first.
 *
 * Signed-in people get them exactly as before: with published_at, ordered by
 * it. Visitors hold SELECT only on the columns granted to anon in 0009, which
 * leaves out published_at, so their list is ordered by when each story was
 * submitted and published_at comes back as null. (Under PostgREST the same
 * query failed for visitors with a permission error, so they saw nothing.)
 */
export async function listPublishedTestimonies(actor: Actor, limit: unknown): Promise<PublishedTestimony[]> {
  const n = int(limit, 1, MAX_ROWS, 60);
  const sql = actor
    ? `select ${PUBLIC_COLUMNS}, published_at from public.testimonies
        where status = 'published'
        order by published_at desc nulls last
        limit $1`
    : `select ${PUBLIC_COLUMNS}, null::timestamptz as published_at from public.testimonies
        where status = 'published'
        order by created_at desc
        limit $1`;
  try {
    return await asUser(actor, (q) => q<PublishedTestimony>(sql, [n]));
  } catch (err) {
    publicError(err);
    return [];
  }
}

export type SubmitTestimonyInput = {
  firstName?: unknown;
  initialsOnly?: unknown;
  city?: unknown;
  country?: unknown;
  before?: unknown;
  encounter?: unknown;
  now?: unknown;
  verse?: unknown;
  contact?: unknown;
  deviceId?: unknown;
};

/** The same checks as validateTestimony() in the browser, repeated because anyone can call the action. */
function checkSubmission(input: SubmitTestimonyInput): { ok: false; error: string } | { ok: true } {
  for (const v of [input.firstName, input.city, input.country, input.before, input.encounter, input.now, input.verse, input.contact]) {
    if (!optionalString(v)) return { ok: false, error: "Please check your answers and try again." };
  }
  const firstName = typeof input.firstName === "string" ? input.firstName.trim() : "";
  if (!firstName) return { ok: false, error: "First name (or initials) is required." };
  if (firstName.length > FIRST_NAME_MAX) return { ok: false, error: `First name max ${FIRST_NAME_MAX} characters.` };
  for (const [value, label] of [
    [input.before, "Before"],
    [input.encounter, "Jesus met me"],
    [input.now, "Now"],
  ] as const) {
    const v = typeof value === "string" ? value.trim() : "";
    if (v.length < TEXT_MIN) return { ok: false, error: `${label}: at least ${TEXT_MIN} characters.` };
    if (v.length > TEXT_MAX) return { ok: false, error: `${label}: at most ${TEXT_MAX} characters.` };
  }
  if (typeof input.verse === "string" && input.verse.trim().length > VERSE_MAX)
    return { ok: false, error: `Verse max ${VERSE_MAX} characters.` };
  if (typeof input.contact === "string" && input.contact.trim().length > CONTACT_MAX)
    return { ok: false, error: `Contact max ${CONTACT_MAX} characters.` };
  if (input.initialsOnly != null && typeof input.initialsOnly !== "boolean")
    return { ok: false, error: "Please check your answers and try again." };
  return { ok: true };
}

/**
 * Put a testimony in the editorial queue as 'pending'.
 *
 * The insert has no RETURNING: Postgres reads a returned row back under the
 * SELECT policies, and a pending row is visible to admins only, so asking
 * for the new id made every other submission fail (as PostgREST's
 * insert().select() did). The browser never needed the id, so it is left out.
 */
export async function submitTestimony(actor: Actor, raw: SubmitTestimonyInput | null | undefined): Promise<Result> {
  const input: SubmitTestimonyInput = raw && typeof raw === "object" ? raw : {};
  const check = checkSubmission(input);
  if (!check.ok) return check;
  if (!dbConfigured()) return { ok: false, error: NOT_SET_UP };

  const place =
    [input.city, input.country]
      .map((x) => (typeof x === "string" ? x.trim() : ""))
      .filter(Boolean)
      .join(", ")
      .slice(0, PLACE_MAX) || null;
  const deviceId = typeof input.deviceId === "string" && DEVICE_ID.test(input.deviceId) ? input.deviceId : null;

  try {
    await asUser(actor, (q) =>
      q(
        `insert into public.testimonies
           (first_name, initials_only, place, before_text, encounter, now_text, verse, contact, status, device_id)
         values ($1, $2, $3, $4, $5, $6, $7, $8, 'pending', $9)`,
        [
          (input.firstName as string).trim(),
          input.initialsOnly === true,
          place,
          (input.before as string).trim(),
          (input.encounter as string).trim(),
          (input.now as string).trim(),
          text(input.verse, VERSE_MAX),
          text(input.contact, CONTACT_MAX),
          deviceId,
        ]
      )
    );
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err, NOT_SAVED) };
  }
}

// ── Admin (the policies in 0006 check is_admin() themselves) ──────

/** True when the signed-in person's email is on the admin allowlist (0005). */
export async function checkIsAdmin(actor: Actor): Promise<boolean> {
  if (!actor) return false;
  try {
    const rows = await asUser(actor, (q) => q<{ admin: boolean }>("select public.is_admin() as admin"));
    return rows[0]?.admin === true;
  } catch (err) {
    publicError(err);
    return false;
  }
}

/**
 * The editorial queue for one status, newest submission first, with the
 * private contact column. Asks is_admin() as well as relying on RLS:
 * signed-in people can read published rows, and contact must reach admins
 * only.
 */
export async function listTestimoniesByStatus(actor: Actor, status: unknown, limit: unknown): Promise<AdminTestimony[]> {
  if (!actor || !isStatus(status)) return [];
  const n = int(limit, 1, MAX_ROWS, 100);
  try {
    return await asUser(actor, (q) =>
      q<AdminTestimony>(
        `select ${ADMIN_COLUMNS} from public.testimonies
          where public.is_admin() and status = $1
          order by created_at desc
          limit $2`,
        [status, n]
      )
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

/**
 * Move a testimony to pending, published or hidden. Publishing stamps
 * published_at; any other status clears it. Rows a non-admin can't update
 * are left alone.
 */
export async function setTestimonyStatus(actor: Actor, id: unknown, status: unknown): Promise<Result> {
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };
  if (!isStatus(status)) return { ok: false, error: "Choose pending, published or hidden." };
  try {
    await asUser(actor, (q) =>
      q(
        `update public.testimonies
            set status = $2::text,
                published_at = case when $2::text = 'published' then now() else null end
          where id = $1`,
        [id, status]
      )
    );
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}
