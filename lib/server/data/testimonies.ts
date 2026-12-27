import "server-only";
import { asUser, dbConfigured, publicError, type Actor } from "@/lib/server/db";
import { int, isUuid, text } from "@/lib/server/validate";
import type { AdminTestimony, MyTestimony, PublishedTestimony } from "@/lib/testimonies-cloud";

/**
 * Testimonies queries. Every function runs as the person asking, or as an
 * anonymous visitor, so the rules in db/migrations/0006, 0009 and 0014
 * decide what they can read and change:
 *
 * - Sending a story for the wall needs an account. It always starts as
 *   'pending', and an editor reads it before it shows. Its author can change
 *   it (it is read again) or take it back.
 * - The city and the contact are readable only through my_testimonies(), for
 *   the author, and admin_testimonies(), for an admin. No request role can
 *   select those columns, so no other answer from this server can hold them.
 * - Nobody but the server knows which account a story belongs to.
 */

type Result = { ok: boolean; error?: string };
type Status = AdminTestimony["status"];

const STATUSES = ["pending", "published", "hidden"] as const;

/** What the witness page shows: initials when that was asked for. The database refuses the full name, city, contact and user_id here (0014). */
const PUBLIC_COLUMNS = "id, shown_name as first_name, initials_only, country, before_text, encounter, now_text, verse, created_at, published_at";

// The same limits as validateTestimony() in lib/testimonies-cloud.ts and the
// check constraints in 0006.
const FIRST_NAME_MAX = 64;
const CITY_MAX = 96;
const COUNTRY_MAX = 64;
const TEXT_MIN = 10;
const TEXT_MAX = 2000;
const VERSE_MAX = 64;
const CONTACT_MAX = 256;
// PostgREST capped every read at 1000 rows; keep the same ceiling.
const MAX_ROWS = 1000;

const NOT_FOUND = "We couldn't find that testimony.";
const NOT_SAVED = "We couldn't save your testimony. Please try again, or send it by email instead.";
const SIGN_IN = "Please sign in to send your story here. Without an account you can still send it by email or copy it.";
const NOT_SET_UP = "This site can't save testimonies yet. Please send yours by email or copy it instead.";

function isStatus(v: unknown): v is Status {
  return typeof v === "string" && (STATUSES as readonly string[]).includes(v);
}

/** A string, or nothing at all. Anything else (numbers, objects) is refused. */
function optionalString(v: unknown): v is string | undefined | null {
  return v == null || typeof v === "string";
}

/** Published testimonies, newest first. */
export async function listPublishedTestimonies(actor: Actor, limit: unknown): Promise<PublishedTestimony[]> {
  const n = int(limit, 1, MAX_ROWS, 60);
  try {
    return await asUser(actor, (q) =>
      q<PublishedTestimony>(
        `select ${PUBLIC_COLUMNS} from public.testimonies
          where status = 'published'
          order by published_at desc nulls last
          limit $1`,
        [n]
      )
    );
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
  // "Accra, Ghana" in the country box would put the city on the wall.
  if (typeof input.country === "string" && /[,;/\n]/.test(input.country))
    return { ok: false, error: "Country: please give only the country here. Your city has its own box." };
  if (typeof input.country === "string" && input.country.trim().length > COUNTRY_MAX)
    return { ok: false, error: `Country: at most ${COUNTRY_MAX} characters.` };
  if (input.initialsOnly != null && typeof input.initialsOnly !== "boolean")
    return { ok: false, error: "Please check your answers and try again." };
  return { ok: true };
}

const values = (input: SubmitTestimonyInput) => [
  (input.firstName as string).trim(),
  input.initialsOnly === true,
  text(input.city, CITY_MAX),
  text(input.country, COUNTRY_MAX),
  (input.before as string).trim(),
  (input.encounter as string).trim(),
  (input.now as string).trim(),
  text(input.verse, VERSE_MAX),
  text(input.contact, CONTACT_MAX),
];

/** Put a testimony in the editorial queue as 'pending'. */
export async function submitTestimony(actor: Actor, raw: SubmitTestimonyInput | null | undefined): Promise<Result> {
  const input: SubmitTestimonyInput = raw && typeof raw === "object" ? raw : {};
  const check = checkSubmission(input);
  if (!check.ok) return check;
  if (!dbConfigured()) return { ok: false, error: NOT_SET_UP };
  if (!actor) return { ok: false, error: SIGN_IN };
  try {
    await asUser(actor, (q) =>
      q(
        `insert into public.testimonies
           (first_name, initials_only, city, country, before_text, encounter, now_text, verse, contact)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        values(input)
      )
    );
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err, NOT_SAVED) };
  }
}

/** The stories this person has sent, with their city and contact. */
export async function listMyTestimonies(actor: Actor): Promise<MyTestimony[]> {
  if (!actor) return [];
  try {
    return await asUser(actor, (q) => q<MyTestimony>("select * from public.my_testimonies()"));
  } catch (err) {
    publicError(err);
    return [];
  }
}

/** Change your own story. An editor reads it again before it shows. */
export async function editTestimony(actor: Actor, id: unknown, raw: SubmitTestimonyInput | null | undefined): Promise<Result> {
  if (!actor) return { ok: false, error: SIGN_IN };
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };
  const input: SubmitTestimonyInput = raw && typeof raw === "object" ? raw : {};
  const check = checkSubmission(input);
  if (!check.ok) return check;
  try {
    const rows = await asUser(actor, (q) =>
      q(
        `update public.testimonies
            set first_name = $1, initials_only = $2, city = $3, country = $4, before_text = $5, encounter = $6,
                now_text = $7, verse = $8, contact = $9
          where id = $10 and id in (select id from public.my_testimonies()) returning id`,
        [...values(input), id]
      )
    );
    return rows.length ? { ok: true } : { ok: false, error: NOT_FOUND };
  } catch (err) {
    return { ok: false, error: publicError(err, NOT_SAVED) };
  }
}

/** Take your own story back for good. */
export async function deleteTestimony(actor: Actor, id: unknown): Promise<Result> {
  if (!actor) return { ok: false, error: SIGN_IN };
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };
  try {
    const rows = await asUser(actor, (q) => q("delete from public.testimonies where id = $1 returning id", [id]));
    return rows.length ? { ok: true } : { ok: false, error: NOT_FOUND };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

// ── Admin (each function in 0014 checks for itself, and logs every decision) ─

/** True when the signed-in person is an administrator (0005, 0012). */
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

/** The editorial queue for one status, newest first, with the private city and contact. */
export async function listTestimoniesByStatus(actor: Actor, status: unknown, limit: unknown): Promise<AdminTestimony[]> {
  if (!actor || !isStatus(status)) return [];
  const n = int(limit, 1, MAX_ROWS, 100);
  try {
    return await asUser(actor, (q) => q<AdminTestimony>("select * from public.admin_testimonies($1, $2)", [status, n]));
  } catch (err) {
    publicError(err);
    return [];
  }
}

/** Publish a testimony, hide it, or put it back in the queue. */
export async function setTestimonyStatus(actor: Actor, id: unknown, status: unknown): Promise<Result> {
  if (!isUuid(id)) return { ok: false, error: NOT_FOUND };
  if (!isStatus(status)) return { ok: false, error: "Choose pending, published or hidden." };
  if (!actor) return { ok: false, error: "Please sign in first." };
  const decision = status === "published" ? "show" : status === "hidden" ? "hide" : "wait";
  try {
    const [r] = await asUser(actor, (q) =>
      q<{ found: boolean }>("select public.mod_decide('testimony', $1, $2) as found", [id, decision])
    );
    return r?.found ? { ok: true } : { ok: false, error: NOT_FOUND };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}
