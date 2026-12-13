import "server-only";
import { asSystem, asUser, publicError, type Actor } from "@/lib/server/db";
import { int, isEmail, isUuid, oneOf, text } from "@/lib/server/validate";
import { emailConfigured, sendEmail, simpleEmailHtml } from "@/lib/server/email";
import { siteUrl } from "@/lib/server/auth-config";

/**
 * Tools for the first batch of users: invitation requests, feedback, and
 * the admin pages that manage them (db/migrations/0011_first_batch.sql).
 *
 * Visitors and members can only add a request or a message. Everything
 * else checks public.is_admin() inside the database, through RLS, so a
 * non-admin calling these functions gets nothing back.
 */

type Result = { ok: boolean; error?: string };

export type FeedbackKind = "idea" | "problem" | "thanks" | "other";
export type FeedbackStatus = "new" | "read" | "done";
export type FeedbackItem = {
  id: string;
  kind: FeedbackKind;
  body: string;
  page: string | null;
  contact: string | null;
  status: FeedbackStatus;
  created_at: string;
  from_member: boolean;
};
export type Invite = { email: string; note: string | null; created_at: string; accepted_at: string | null };
export type InviteRequest = { email: string; note: string | null; created_at: string };
export type AdminOverview = {
  people: { total: number; joinedThisWeek: number; activeThisWeek: number };
  invites: { pending: number; accepted: number; requests: number };
  feedback: { new: number; total: number };
  prayer: { open: number; hidden: number };
  testimonies: { pending: number };
  yeses: { total: number };
  cohorts: { total: number };
};

// ── Visitors and members ──────────────────────────────────────────

export async function requestInvite(actor: Actor, email: unknown, note: unknown): Promise<Result> {
  if (!isEmail(email)) return { ok: false, error: "Please enter a valid email address." };
  try {
    await asUser(actor, (q) =>
      q("insert into public.beta_requests (email, note) values ($1, $2) on conflict do nothing", [
        email.trim().toLowerCase(),
        text(note, 300),
      ])
    );
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err, "We couldn't save your request. Please try again.") };
  }
}

export async function submitFeedback(
  actor: Actor,
  input: { kind?: unknown; body?: unknown; page?: unknown; contact?: unknown }
): Promise<Result> {
  const body = text(input.body, 2000);
  if (!body || body.length < 3) return { ok: false, error: "Please write a few words first." };
  const contact = text(input.contact, 254);
  if (contact && !isEmail(contact)) return { ok: false, error: "That email address doesn't look right." };
  try {
    await asUser(actor, (q) =>
      q("insert into public.feedback (user_id, kind, body, page, contact) values ($1, $2, $3, $4, $5)", [
        actor?.id ?? null,
        oneOf(input.kind, ["idea", "problem", "thanks", "other"] as const, "other"),
        body,
        text(input.page, 200),
        contact ? contact.toLowerCase() : null,
      ])
    );
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err, "We couldn't send that. Please try again.") };
  }
}

// ── Admin ─────────────────────────────────────────────────────────

export async function isAdmin(actor: Actor): Promise<boolean> {
  if (!actor) return false;
  try {
    const rows = await asUser(actor, (q) => q<{ ok: boolean }>("select public.is_admin() as ok"));
    return Boolean(rows[0]?.ok);
  } catch {
    return false;
  }
}

/** Counts only: no names, emails or content. */
export async function adminOverview(actor: Actor): Promise<AdminOverview | null> {
  // Verified through the database first; only then read aggregate counts
  // across tables the request roles can't see (people, sessions).
  if (!(await isAdmin(actor))) return null;
  try {
    const [r] = await asSystem((q) =>
      q<Record<string, number>>(`
        select
          (select count(*) from identity."user")                                                as people_total,
          (select count(*) from identity."user" where "createdAt" > now() - interval '7 days')  as people_week,
          (select count(distinct "userId") from identity."session"
             where "updatedAt" > now() - interval '7 days')                                     as people_active,
          (select count(*) from public.beta_invites where accepted_at is null)                  as invites_pending,
          (select count(*) from public.beta_invites where accepted_at is not null)              as invites_accepted,
          (select count(*) from public.beta_requests)                                           as invite_requests,
          (select count(*) from public.feedback where status = 'new')                           as feedback_new,
          (select count(*) from public.feedback)                                                as feedback_total,
          (select count(*) from public.prayer_requests where status = 'open')                   as prayer_open,
          (select count(*) from public.prayer_requests where status = 'hidden')                 as prayer_hidden,
          (select count(*) from public.testimonies where status = 'pending')                    as testimonies_pending,
          (select count(*) from public.sending_covenant)                                        as yeses_total,
          (select count(*) from public.cohorts)                                                 as cohorts_total
      `)
    );
    return {
      people: { total: r.people_total, joinedThisWeek: r.people_week, activeThisWeek: r.people_active },
      invites: { pending: r.invites_pending, accepted: r.invites_accepted, requests: r.invite_requests },
      feedback: { new: r.feedback_new, total: r.feedback_total },
      prayer: { open: r.prayer_open, hidden: r.prayer_hidden },
      testimonies: { pending: r.testimonies_pending },
      yeses: { total: r.yeses_total },
      cohorts: { total: r.cohorts_total },
    };
  } catch (err) {
    publicError(err);
    return null;
  }
}

export async function listInvites(actor: Actor): Promise<Invite[]> {
  if (!actor) return [];
  try {
    return await asUser(actor, (q) =>
      q<Invite>("select email, note, created_at, accepted_at from public.beta_invites order by created_at desc limit 1000")
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

export async function listInviteRequests(actor: Actor): Promise<InviteRequest[]> {
  if (!actor) return [];
  try {
    return await asUser(actor, (q) =>
      q<InviteRequest>("select email, note, created_at from public.beta_requests order by created_at asc limit 1000")
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

async function sendInvitation(email: string) {
  if (!emailConfigured()) return;
  const url = `${siteUrl()}/account`;
  const paragraphs = [
    "You're invited to try Scripture Theory while it's still in its first round of testing.",
    "It's a place to read the Bible, pray (for yourself, for others and for the nations), and grow as a disciple of Jesus alongside a local church. Signing in is optional; it keeps your reading and prayers in step across your devices.",
    "To create your account, open the link below and sign in with this email address. If something doesn't work or could be clearer, there's a feedback link at the bottom of every page, and we read every message.",
  ];
  await sendEmail({
    to: email,
    subject: "You're invited to Scripture Theory",
    text: `${paragraphs.join("\n\n")}\n\nSign in: ${url}\n`,
    html: simpleEmailHtml({
      heading: "You're invited to Scripture Theory",
      paragraphs,
      buttonLabel: "Create your account",
      buttonUrl: url,
      footer: "You're receiving this because someone on the Scripture Theory team added your address to the testing list.",
    }),
  });
}

/** Add one or more addresses to the invite list. Optionally emails each new one. */
export async function addInvites(
  actor: Actor,
  emails: unknown,
  note: unknown,
  sendEmails: unknown
): Promise<{ ok: boolean; added: number; skipped: string[]; error?: string }> {
  if (!actor) return { ok: false, added: 0, skipped: [], error: "Please sign in first." };
  const list = (Array.isArray(emails) ? emails : typeof emails === "string" ? emails.split(/[\s,;]+/) : [])
    .slice(0, 200)
    .map((e) => (typeof e === "string" ? e.trim().toLowerCase() : ""))
    .filter(Boolean);
  const valid = Array.from(new Set(list.filter((e) => isEmail(e))));
  const skipped = list.filter((e) => !isEmail(e));
  if (!valid.length) return { ok: false, added: 0, skipped, error: "No valid email addresses found." };
  try {
    const added = await asUser(actor, async (q) => {
      if (!(await q<{ ok: boolean }>("select public.is_admin() as ok"))[0]?.ok) return null;
      return q<{ email: string }>(
        `insert into public.beta_invites (email, note, invited_by)
         select unnest($1::text[]), $2, $3
         on conflict (email) do nothing
         returning email`,
        [valid, text(note, 200), actor.id]
      );
    });
    if (!added) return { ok: false, added: 0, skipped, error: "You don't have permission to do that." };
    // Anyone who asked for an invitation and is now invited leaves the request list.
    await asUser(actor, (q) => q("delete from public.beta_requests where email = any($1::text[])", [valid])).catch(() => {});
    if (sendEmails === true) {
      for (const row of added) await sendInvitation(row.email).catch(() => {});
    }
    return { ok: true, added: added.length, skipped };
  } catch (err) {
    return { ok: false, added: 0, skipped, error: publicError(err) };
  }
}

export async function removeInvite(actor: Actor, email: unknown): Promise<Result> {
  if (!actor || !isEmail(email)) return { ok: false, error: "Unknown address." };
  try {
    await asUser(actor, (q) => q("delete from public.beta_invites where email = $1", [email.trim().toLowerCase()]));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

export async function dismissInviteRequest(actor: Actor, email: unknown): Promise<Result> {
  if (!actor || !isEmail(email)) return { ok: false, error: "Unknown address." };
  try {
    await asUser(actor, (q) => q("delete from public.beta_requests where email = $1", [email.trim().toLowerCase()]));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

export async function listFeedback(actor: Actor, status: unknown, limit: unknown): Promise<FeedbackItem[]> {
  if (!actor) return [];
  const s = oneOf(status, ["new", "read", "done", "all"] as const, "all");
  try {
    return await asUser(actor, (q) =>
      q<FeedbackItem>(
        `select id, kind, body, page, contact, status, created_at, (user_id is not null) as from_member
           from public.feedback
          where ($1 = 'all' or status = $1)
          order by created_at desc
          limit $2`,
        [s, int(limit, 1, 500, 200)]
      )
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

export async function setFeedbackStatus(actor: Actor, id: unknown, status: unknown): Promise<Result> {
  if (!actor || !isUuid(id)) return { ok: false, error: "Unknown message." };
  try {
    await asUser(actor, (q) =>
      q("update public.feedback set status = $2 where id = $1", [id, oneOf(status, ["new", "read", "done"] as const, "read")])
    );
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

export async function deleteFeedback(actor: Actor, id: unknown): Promise<Result> {
  if (!actor || !isUuid(id)) return { ok: false, error: "Unknown message." };
  try {
    await asUser(actor, (q) => q("delete from public.feedback where id = $1", [id]));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}
