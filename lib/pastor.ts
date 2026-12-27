"use client";

import {
  createClaimAction,
  deleteClaimAction,
  listEventsForRequestAction,
  listIncomingIntroRequestsAction,
  listMyClaimsAction,
  listMyIntroRequestsAction,
  submitIntroRequestAction,
  updateClaimAction,
  adminListClaimsAction,
  adminReviewClaimAction,
  updateIntroStatusAction,
  withdrawIntroRequestAction,
} from "@/lib/server/actions/pastor";

/* ──────────────────────────────────────────────────────────────────
   Pastor tools: church claims and introduction requests.

   The queries live in lib/server/data/pastor.ts and run on the app's
   Postgres database, where the rules in db/migrations/0002, 0013 and 0014
   decide who sees what. Every function here returns an empty list or
   { ok: false } when the database isn't set up or can't be reached, so
   the pages that use them keep working.
────────────────────────────────────────────────────────────────── */

export type ChurchClaim = {
  id: string;
  user_id: string;
  church_name: string;
  city: string;
  country: string;
  tradition: string | null;
  osm_id: string | null;
  service_times: string | null;
  contact_email: string | null;
  pastor_name: string | null;
  pastor_role: string | null;
  notes: string | null;
  /** How an administrator can check the claim. Only they and the claimant see it. */
  evidence: string | null;
  status: "pending" | "verified" | "refused" | "withdrawn";
  review_reason: string | null;
  verified: boolean;
  created_at: string;
  updated_at: string;
};

/** A claim as an administrator reviews it, with the claimant's name on the site. */
export type AdminClaim = Omit<ChurchClaim, "user_id" | "verified"> & { claimant: string | null; reviewed_at: string | null };

export type IntroRequest = {
  id: string;
  disciple_user_id: string | null;
  alias: string | null;
  contact: string | null;
  stage: number | null;
  note: string | null;
  target_claim_id: string | null;
  target_city: string | null;
  target_country: string | null;
  status: "pending" | "accepted" | "declined" | "completed";
  pastor_user_id: string | null;
  created_at: string;
  updated_at: string;
};

export type IntroRequestEvent = {
  id: string;
  request_id: string;
  by_user_id: string | null;
  status: string;
  note: string | null;
  at: string;
};

/** The fields a pastor fills in when claiming a church. */
export type ClaimInput = Omit<
  ChurchClaim,
  "id" | "user_id" | "verified" | "status" | "review_reason" | "created_at" | "updated_at"
>;

/**
 * Fields to change on a claim. `verified` is accepted for compatibility but
 * the server ignores it: only a reviewer should mark a claim verified.
 */
export type ClaimPatch = Partial<Omit<ChurchClaim, "id" | "user_id" | "created_at" | "updated_at">>;

/** Call a server action; if the request itself fails, log it and return `fallback`. */
async function call<T>(label: string, fallback: T, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.error(label, err);
    return fallback;
  }
}

const OFFLINE = "We couldn't reach the server. Check your connection and try again.";

/* ── Church claims ──────────────────────────────────────── */

/** Churches the signed-in person has claimed, newest first. */
export async function listMyClaims(): Promise<ChurchClaim[]> {
  return call("listMyClaims", [], () => listMyClaimsAction());
}

export async function createClaim(
  patch: ClaimInput
): Promise<{ ok: boolean; claim?: ChurchClaim; error?: string }> {
  return call("createClaim", { ok: false, error: OFFLINE }, () => createClaimAction(patch));
}

export async function updateClaim(id: string, patch: ClaimPatch): Promise<{ ok: boolean; error?: string }> {
  return call("updateClaim", { ok: false, error: OFFLINE }, () => updateClaimAction(id, patch));
}

export async function deleteClaim(id: string): Promise<{ ok: boolean; error?: string }> {
  return call("deleteClaim", { ok: false, error: OFFLINE }, () => deleteClaimAction(id));
}

/* ── Intro requests ─────────────────────────────────────── */

export type SubmitIntroInput = {
  alias?: string;
  contact?: string;
  stage: number;
  note?: string;
  target_claim_id?: string | null;
  target_city?: string | null;
  target_country?: string | null;
  /** When true, the pastor sees no name, contact or account. The sender still sees its status. */
  anonymous?: boolean;
};

export async function submitIntroRequest(
  input: SubmitIntroInput
): Promise<{ ok: boolean; request?: IntroRequest; error?: string }> {
  return call("submitIntroRequest", { ok: false, error: OFFLINE }, () => submitIntroRequestAction(input));
}

/** Disciple-side: requests I sent, with or without my name. */
export async function listMyIntroRequests(): Promise<IntroRequest[]> {
  return call("listMyIntroRequests", [], () => listMyIntroRequestsAction());
}

/** Pastor-side: requests for a church I'm verified for, or for its city. */
export async function listIncomingIntroRequests(): Promise<IntroRequest[]> {
  return call("listIncomingIntroRequests", [], () => listIncomingIntroRequestsAction());
}

export async function updateIntroStatus(
  id: string,
  status: IntroRequest["status"],
  note?: string
): Promise<{ ok: boolean; error?: string }> {
  return call("updateIntroStatus", { ok: false, error: OFFLINE }, () => updateIntroStatusAction(id, status, note));
}

/** The audit trail of a request, oldest first. */
export async function listEventsForRequest(id: string): Promise<IntroRequestEvent[]> {
  return call("listEventsForRequest", [], () => listEventsForRequestAction(id));
}

/** Take back a request I sent. */
export async function withdrawIntroRequest(id: string): Promise<{ ok: boolean; error?: string }> {
  return call("withdrawIntroRequest", { ok: false, error: OFFLINE }, () => withdrawIntroRequestAction(id));
}

/* ── Administrators ─────────────────────────────────────── */

export type ClaimStatus = ChurchClaim["status"];

export async function adminListClaims(status: ClaimStatus | "all"): Promise<AdminClaim[]> {
  return call("adminListClaims", [], () => adminListClaimsAction(status));
}

export async function adminReviewClaim(
  id: string,
  decision: "verified" | "refused" | "withdrawn",
  reason?: string
): Promise<{ ok: boolean; error?: string }> {
  return call("adminReviewClaim", { ok: false, error: OFFLINE }, () => adminReviewClaimAction(id, decision, reason));
}
