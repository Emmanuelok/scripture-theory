import "server-only";
import { randomUUID } from "node:crypto";
import { asUser, publicError, type Actor, type Query } from "@/lib/server/db";
import { isUuid, oneOf, text } from "@/lib/server/validate";
import type { AdminClaim, ChurchClaim, IntroRequest, IntroRequestEvent } from "@/lib/pastor";

/**
 * Pastor tools: church claims and introduction requests. Every function runs
 * as the person asking (or as an anonymous visitor), so the rules in
 * db/migrations/0002, 0013 and 0014 decide what they can read and change:
 *   - a claim gives nothing until an administrator has verified it;
 *   - a pastor sees and edits only their own claims, and moving a verified
 *     claim to another church or city sends it back for review;
 *   - a verified pastor sees requests sent to their church, or to their city
 *     and country when no particular church was chosen;
 *   - a disciple sees the requests they sent, with or without their name, and
 *     a pastor is never told who sent one without a name;
 *   - the evidence a claimant gives is for them and administrators only.
 */

type Result = { ok: boolean; error?: string };

const CLAIM_COLUMNS =
  "id, user_id, church_name, city, country, tradition, osm_id, service_times, contact_email, " +
  "pastor_name, pastor_role, notes, evidence, status, review_reason, verified, created_at, updated_at";
const REQUEST_COLUMNS =
  "id, disciple_user_id, alias, contact, stage, note, target_claim_id, target_city, target_country, " +
  "status, pastor_user_id, created_at, updated_at";
const EVENT_COLUMNS = "id, request_id, by_user_id, status, note, at";

/**
 * The claim columns a pastor may write, with the longest value kept for each.
 * `verified` and the review columns are left out on purpose, and the
 * database refuses them too (0013).
 */
const CLAIM_FIELDS = {
  church_name: 200,
  city: 120,
  country: 120,
  tradition: 120,
  osm_id: 64,
  service_times: 500,
  contact_email: 254,
  pastor_name: 120,
  pastor_role: 120,
  notes: 2000,
  evidence: 2000,
} as const;
type ClaimField = keyof typeof CLAIM_FIELDS;
const CLAIM_FIELD_NAMES = Object.keys(CLAIM_FIELDS) as ClaimField[];
const REQUIRED_CLAIM_FIELDS: readonly ClaimField[] = ["church_name", "city", "country"];
const REQUIRED_MESSAGE = "Church name, city, and country are required.";

const STATUSES: readonly IntroRequest["status"][] = ["pending", "accepted", "declined", "completed"];

function asRecord(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

function has(obj: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key) && obj[key] !== undefined;
}

/**
 * Record an audit event without letting a refusal undo the change it
 * describes. The savepoint keeps the surrounding transaction usable if the
 * events policy turns the insert down, which is how the separate request
 * the browser used to send behaved.
 */
async function recordEvent(q: Query, requestId: string, byUserId: string, status: string, note: string | null) {
  await q("savepoint intro_event");
  try {
    await q(
      `insert into public.intro_request_events (request_id, by_user_id, status, note)
       values ($1, $2, $3, $4)`,
      [requestId, byUserId, status, note]
    );
    await q("release savepoint intro_event");
  } catch {
    await q("rollback to savepoint intro_event");
  }
}

// ── Church claims ─────────────────────────────────────────────

export async function listMyClaims(actor: Actor): Promise<ChurchClaim[]> {
  if (!actor) return [];
  try {
    return await asUser(actor, (q) =>
      q<ChurchClaim>(
        `select ${CLAIM_COLUMNS} from public.church_claims
          where user_id = $1
          order by created_at desc`,
        [actor.id]
      )
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

export async function createClaim(
  actor: Actor,
  patch: unknown
): Promise<{ ok: boolean; claim?: ChurchClaim; error?: string }> {
  if (!actor) return { ok: false, error: "Sign in first." };
  const input = asRecord(patch);
  const values = CLAIM_FIELD_NAMES.map((f) => text(input[f], CLAIM_FIELDS[f]));
  const missing = CLAIM_FIELD_NAMES.some((f, i) => !values[i] && REQUIRED_CLAIM_FIELDS.includes(f));
  if (missing) return { ok: false, error: REQUIRED_MESSAGE };
  try {
    const placeholders = values.map((_, i) => `$${i + 2}`).join(", ");
    const rows = await asUser(actor, (q) =>
      q<ChurchClaim>(
        `insert into public.church_claims (user_id, ${CLAIM_FIELD_NAMES.join(", ")})
         values ($1, ${placeholders})
         returning ${CLAIM_COLUMNS}`,
        [actor.id, ...values]
      )
    );
    return rows[0] ? { ok: true, claim: rows[0] } : { ok: false, error: "We couldn't save that claim. Please try again." };
  } catch (err) {
    return { ok: false, error: publicError(err, "We couldn't save that claim. Please try again.") };
  }
}

export async function updateClaim(actor: Actor, id: unknown, patch: unknown): Promise<Result> {
  if (!isUuid(id)) return { ok: false, error: "We couldn't find that claim." };
  const input = asRecord(patch);
  // Column names come from CLAIM_FIELDS, never from the input.
  const sets: string[] = [];
  const params: unknown[] = [id];
  for (const field of CLAIM_FIELD_NAMES) {
    if (!has(input, field)) continue;
    const value = text(input[field], CLAIM_FIELDS[field]);
    if (!value && REQUIRED_CLAIM_FIELDS.includes(field)) return { ok: false, error: REQUIRED_MESSAGE };
    params.push(value);
    sets.push(`${field} = $${params.length}`);
  }
  if (sets.length === 0) return { ok: true };
  try {
    const rows = await asUser(actor, (q) => q(`update public.church_claims set ${sets.join(", ")} where id = $1 returning id`, params));
    return rows.length ? { ok: true } : { ok: false, error: "We couldn't find that claim." };
  } catch (err) {
    return { ok: false, error: publicError(err, "We couldn't save that claim. Please try again.") };
  }
}

export async function deleteClaim(actor: Actor, id: unknown): Promise<Result> {
  if (!isUuid(id)) return { ok: false, error: "We couldn't find that claim." };
  try {
    const rows = await asUser(actor, (q) => q("delete from public.church_claims where id = $1 returning id", [id]));
    return rows.length ? { ok: true } : { ok: false, error: "We couldn't find that claim." };
  } catch (err) {
    return { ok: false, error: publicError(err, "We couldn't remove that claim. Please try again.") };
  }
}

// ── Intro requests ────────────────────────────────────────────

export async function submitIntroRequest(
  actor: Actor,
  raw: unknown
): Promise<{ ok: boolean; request?: IntroRequest; error?: string }> {
  if (!actor) return { ok: false, error: "Sign in first." };
  const input = asRecord(raw);
  const stage = input.stage;
  if (typeof stage !== "number" || !Number.isInteger(stage) || stage < 1 || stage > 12) {
    return { ok: false, error: "Choose a stage between 1 and 12." };
  }
  const targetClaimId = input.target_claim_id ?? null;
  if (targetClaimId !== null && !isUuid(targetClaimId)) {
    return { ok: false, error: "We couldn't find that church." };
  }
  // Any truthy value means anonymous, as before: when in doubt, store less.
  const anonymous = Boolean(input.anonymous);
  const alias = text(input.alias, 60);
  const contact = text(input.contact, 200);
  const note = text(input.note, 2000);
  const targetCity = text(input.target_city, 120);
  const targetCountry = text(input.target_country, 120);
  const discipleId = anonymous ? null : actor.id;
  const fallback = "We couldn't send your request. Please try again.";

  try {
    const request = await asUser(actor, async (q) => {
      const id = randomUUID();
      // No RETURNING: the row that says who sent it is written by a trigger
      // after the insert, so the sender can read it from the next statement on.
      await q(
        `insert into public.intro_requests
           (id, disciple_user_id, alias, contact, stage, note, target_claim_id, target_city, target_country)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [id, discipleId, alias, contact, stage, note, targetClaimId, targetCity, targetCountry]
      );
      const rows = await q<IntroRequest>(`select ${REQUEST_COLUMNS} from public.intro_requests where id = $1`, [id]);
      if (!anonymous) {
        // Audit trail. Skipped for anonymous requests, where it would tie
        // the request back to the person who sent it.
        await recordEvent(q, id, actor.id, "pending", "Created");
      }
      return rows[0];
    });
    return { ok: true, request };
  } catch (err) {
    return { ok: false, error: publicError(err, fallback) };
  }
}

const I_SENT = "(disciple_user_id = $1 or public.i_sent_intro(id))";

/** Requests this person sent, with or without their name. */
export async function listMyIntroRequests(actor: Actor): Promise<IntroRequest[]> {
  if (!actor) return [];
  try {
    return await asUser(actor, (q) =>
      q<IntroRequest>(`select ${REQUEST_COLUMNS} from public.intro_requests where ${I_SENT} order by created_at desc`, [actor.id])
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

/** Requests from other people that reach this person as a verified pastor. */
export async function listIncomingIntroRequests(actor: Actor): Promise<IntroRequest[]> {
  if (!actor) return [];
  try {
    return await asUser(actor, (q) =>
      q<IntroRequest>(
        // The account behind a request isn't something a pastor needs.
        `select ${REQUEST_COLUMNS.replace("disciple_user_id", "null::uuid as disciple_user_id")} from public.intro_requests
          where public.i_may_shepherd(target_claim_id, target_city, target_country) and (${I_SENT}) is not true
          order by created_at desc`,
        [actor.id]
      )
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

/** Take back a request you sent. The pastor stops seeing it, and it is deleted. */
export async function withdrawIntroRequest(actor: Actor, id: unknown): Promise<Result> {
  if (!actor) return { ok: false, error: "Sign in first." };
  if (!isUuid(id)) return { ok: false, error: "We couldn't find that request." };
  try {
    const rows = await asUser(actor, (q) => q("delete from public.intro_requests where id = $1 returning id", [id]));
    return rows.length ? { ok: true } : { ok: false, error: "We couldn't find that request." };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

export async function updateIntroStatus(actor: Actor, id: unknown, status: unknown, note?: unknown): Promise<Result> {
  if (!actor) return { ok: false, error: "Sign in first." };
  if (!isUuid(id)) return { ok: false, error: "We couldn't find that request." };
  const next = (STATUSES as readonly unknown[]).includes(status) ? (status as IntroRequest["status"]) : null;
  if (!next) return { ok: false, error: "That isn't a status a request can have." };
  try {
    const found = await asUser(actor, async (q) => {
      const updated = await q<{ id: string }>(
        "update public.intro_requests set status = $2, pastor_user_id = $3 where id = $1 returning id",
        [id, next, actor.id]
      );
      if (updated.length > 0) await recordEvent(q, id, actor.id, next, text(note, 1000));
      return updated.length > 0;
    });
    return found ? { ok: true } : { ok: false, error: "We couldn't find that request." };
  } catch (err) {
    return { ok: false, error: publicError(err, "We couldn't update that request. Please try again.") };
  }
}

export async function listEventsForRequest(actor: Actor, id: unknown): Promise<IntroRequestEvent[]> {
  if (!isUuid(id)) return [];
  try {
    return await asUser(actor, (q) =>
      q<IntroRequestEvent>(
        `select ${EVENT_COLUMNS} from public.intro_request_events
          where request_id = $1
          order by at asc`,
        [id]
      )
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

// ── Administrators (each function in 0014 checks is_admin() itself) ─

/** Church claims waiting for review, or in any other state, with the evidence given. */
export async function adminListClaims(actor: Actor, status: unknown): Promise<AdminClaim[]> {
  if (!actor) return [];
  try {
    return await asUser(actor, (q) =>
      q<AdminClaim>("select * from public.admin_claims($1)", [
        oneOf(status, ["pending", "verified", "refused", "withdrawn", "all"] as const, "pending"),
      ])
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

/** Verify a claim, refuse it, or withdraw a verification. The last two need a reason, which the claimant sees. */
export async function adminReviewClaim(actor: Actor, id: unknown, decision: unknown, reason?: unknown): Promise<Result> {
  if (!actor) return { ok: false, error: "Please sign in first." };
  if (!isUuid(id)) return { ok: false, error: "We couldn't find that claim." };
  const d = oneOf(decision, ["verified", "refused", "withdrawn"] as const, "refused");
  if (d !== decision) return { ok: false, error: "That isn't a decision we know." };
  try {
    const [r] = await asUser(actor, (q) =>
      q<{ found: boolean }>("select public.admin_review_claim($1, $2, $3) as found", [id, d, text(reason, 500)])
    );
    return r?.found ? { ok: true } : { ok: false, error: "We couldn't find that claim." };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}
