"use client";

import {
  checkIsAdminAction,
  deleteTestimonyAction,
  editTestimonyAction,
  listMyTestimoniesAction,
  listPublishedTestimoniesAction,
  listTestimoniesByStatusAction,
  setTestimonyStatusAction,
  submitTestimonyAction,
} from "@/lib/server/actions/testimonies";

/* ──────────────────────────────────────────────────────────────────
   Testimonies: real stories, submitted and reviewed.

   Synthetic stories were removed. The witness page reads from the
   `testimonies` table; this lib lists the published ones and submits
   a new one for editorial review.

   Editorial workflow:
     1. A believer submits, and the row is saved with status 'pending'.
     2. A maintainer reviews it at /admin/testimonies.
     3. The editor sets the status to 'published' (which stamps
        published_at) or 'hidden'.
     4. The witness page shows only 'published' testimonies.

   Privacy:
     - First name (or initials) and a country. The city and the contact
       are optional and go to the editor only. The database refuses both
       columns to every request except the author's own and an admin's.
     - A story belongs to the account that sent it, so its author can
       change it or take it back. Nobody else can see whose it is.

   The queries run on the app's Postgres database through server actions
   (lib/server/data/testimonies.ts). Every function returns an empty
   list, false or { ok: false } when the database isn't configured or
   can't be reached, so the witness page never looks broken.

   Schema: db/migrations/0006_testimonies.sql, hardened by
   0009_pii_column_hardening.sql. Admin checks use admin_emails and
   is_admin() from 0005_prayer_admin.sql. To add yourself to the
   allowlist, put your email in ADMIN_EMAILS on Railway and redeploy.
────────────────────────────────────────────────────────────────── */

export type PublishedTestimony = {
  id: string;
  first_name: string;
  initials_only: boolean;
  /** The country as its author wrote it. The city is never part of this. */
  country: string | null;
  before_text: string;
  encounter: string;
  now_text: string;
  verse: string | null;
  published_at: string | null;
  created_at: string;
};

export type TestimonySubmission = {
  firstName: string;
  initialsOnly?: boolean;
  city?: string;
  country?: string;
  before: string;
  encounter: string;
  now: string;
  verse?: string;
  contact?: string;
};

const UNREACHABLE = "We couldn't reach the server. Please try again in a moment.";

/** Call a server action; if the request itself fails, log it and return `fallback`. */
async function call<T>(label: string, fallback: T, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.warn(`[testimonies] ${label} error`, err instanceof Error ? err.message : err);
    return fallback;
  }
}

/**
 * Whether to use the editorial queue. The browser can't see the server's
 * settings, so this is always true; when the database isn't configured the
 * calls below return empty lists, false or { ok: false } with a message
 * instead of failing. In a component, useAuth().configured is true only
 * when the server has its database and sign-in set up.
 */
export function isTestimonyCloudConfigured(): boolean {
  return true;
}

/** Pretty-print the believer's display name honouring the initials-only flag. */
export function displayName(t: { first_name: string; initials_only: boolean }): string {
  if (!t.initials_only) return t.first_name;
  // "Mary Anne" → "M. A.", "Mary" → "M."
  return t.first_name
    .trim()
    .split(/\s+/)
    .map((s) => `${s.charAt(0).toUpperCase()}.`)
    .join(" ");
}

/** Published testimonies, newest first. */
export async function listPublishedTestimonies(limit = 60): Promise<PublishedTestimony[]> {
  return call("list", [], () => listPublishedTestimoniesAction(limit));
}

const FIRST_NAME_MAX = 64;
const TEXT_MIN = 10;
const TEXT_MAX = 2000;
const VERSE_MAX = 64;
const COUNTRY_MAX = 64;
const CONTACT_MAX = 256;

// The form maps each message to its field by the label it starts with
// (components/TestimonyForm.tsx), so keep those prefixes.
export function validateTestimony(s: TestimonySubmission): { ok: boolean; error?: string } {
  if (!s.firstName.trim()) return { ok: false, error: "First name (or initials) is required." };
  if (s.firstName.trim().length > FIRST_NAME_MAX)
    return { ok: false, error: `First name max ${FIRST_NAME_MAX} characters.` };
  for (const [field, label] of [
    ["before", "Before"],
    ["encounter", "Jesus met me"],
    ["now", "Now"],
  ] as const) {
    const v = (s[field] ?? "").trim();
    if (v.length < TEXT_MIN)
      return { ok: false, error: `${label}: at least ${TEXT_MIN} characters.` };
    if (v.length > TEXT_MAX)
      return { ok: false, error: `${label}: at most ${TEXT_MAX} characters.` };
  }
  if (/[,;/\n]/.test(s.country ?? ""))
    return { ok: false, error: "Country: please give only the country here. Your city has its own box." };
  if ((s.country ?? "").trim().length > COUNTRY_MAX)
    return { ok: false, error: `Country: at most ${COUNTRY_MAX} characters.` };
  if ((s.verse ?? "").length > VERSE_MAX)
    return { ok: false, error: `Verse max ${VERSE_MAX} characters.` };
  if ((s.contact ?? "").length > CONTACT_MAX)
    return { ok: false, error: `Contact max ${CONTACT_MAX} characters.` };
  return { ok: true };
}

const toInput = (s: TestimonySubmission) => ({
  firstName: s.firstName,
  initialsOnly: Boolean(s.initialsOnly),
  city: s.city,
  country: s.country,
  before: s.before,
  encounter: s.encounter,
  now: s.now,
  verse: s.verse,
  contact: s.contact,
});

/** Send a testimony to the editor. Needs an account. */
export async function submitTestimony(s: TestimonySubmission): Promise<{ ok: boolean; error?: string }> {
  const v = validateTestimony(s);
  if (!v.ok) return { ok: false, error: v.error };
  return call("submit", { ok: false, error: UNREACHABLE }, () => submitTestimonyAction(toInput(s)));
}

/** The stories this account has sent, with everything its author wrote. */
export async function listMyTestimonies(): Promise<MyTestimony[]> {
  return call("mine", [], () => listMyTestimoniesAction());
}

export async function editTestimony(id: string, s: TestimonySubmission): Promise<{ ok: boolean; error?: string }> {
  const v = validateTestimony(s);
  if (!v.ok) return { ok: false, error: v.error };
  return call("edit", { ok: false, error: UNREACHABLE }, () => editTestimonyAction(id, toInput(s)));
}

export async function deleteTestimony(id: string): Promise<{ ok: boolean; error?: string }> {
  return call("delete", { ok: false, error: UNREACHABLE }, () => deleteTestimonyAction(id));
}

/* ──────────────────────────────────────────────────────────────────
   Admin helpers. The database checks is_admin() and logs every decision
   (0014); anyone else gets false or an empty list, and changes nothing.
────────────────────────────────────────────────────────────────── */

/** Your own story, with the parts only you and the editor see. */
export type MyTestimony = PublishedTestimony & {
  status: "pending" | "published" | "hidden";
  city: string | null;
  contact: string | null;
};

export type AdminTestimony = MyTestimony & { review_reasons: string[] };

/** True if the signed-in person is an administrator. */
export async function checkIsAdmin(): Promise<boolean> {
  return call("is_admin", false, () => checkIsAdminAction());
}

export async function listTestimoniesByStatus(
  status: "pending" | "published" | "hidden",
  limit = 100,
): Promise<AdminTestimony[]> {
  return call("admin list", [], () => listTestimoniesByStatusAction(status, limit));
}

export async function setTestimonyStatus(
  id: string,
  status: "pending" | "published" | "hidden",
): Promise<{ ok: boolean; error?: string }> {
  return call("set status", { ok: false, error: UNREACHABLE }, () => setTestimonyStatusAction(id, status));
}
