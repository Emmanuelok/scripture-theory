"use client";

import {
  adminDeleteRequestAction,
  adminListFlagReasonsAction,
  adminListPrayerRequestsAction,
  adminSetRequestStatusAction,
  deleteRequestAction,
  editRequestAction,
  flagRequestAction,
  listMyIntercessionsAction,
  listMyRequestsAction,
  listPrayedIdsAction,
  listRequestsAction,
  markAnsweredAction,
  prayForAction,
  submitRequestAction,
} from "@/lib/server/actions/prayer-wall";

/* ──────────────────────────────────────────────────────────────────
   Prayer Wall — two-way intercession across the global Body.

   One believer posts a short request. Any signed-in believer can pray
   for it. The counter is unique-intercessors (no inflation). All
   functions are null-safe when the database isn't configured; the
   queries themselves live in lib/server/data/prayer-wall.ts.
────────────────────────────────────────────────────────────────── */

/** What anyone may see. Whose request it is never leaves the database. */
export type PrayerRequest = {
  id: string;
  alias: string | null;
  body: string;
  language: string;
  status: "open" | "answered" | "hidden";
  prayer_count: number;
  created_at: string;
  updated_at: string;
};

/** Your own request, with where it stands. */
export type MyPrayer = PrayerRequest & {
  anonymous: boolean;
  /** waiting: not read yet · shown: on the Wall · hidden: taken down */
  review: "waiting" | "shown" | "hidden";
  edited_at: string | null;
};

export type AdminPrayer = MyPrayer & { flagged_count: number; review_reasons: string[] };

export type PrayerIntercession = {
  id: string;
  request_id: string;
  intercessor_user_id: string;
  prayed_at: string;
};

const MAX_BODY = 600;
const MIN_BODY = 5;

export function validateBody(body: string): { ok: boolean; error?: string } {
  const t = body.trim();
  if (t.length < MIN_BODY) return { ok: false, error: `At least ${MIN_BODY} characters.` };
  if (t.length > MAX_BODY) return { ok: false, error: `At most ${MAX_BODY} characters.` };
  return { ok: true };
}

export type ListOpts = {
  limit?: number;
  language?: string;
  status?: "open" | "answered";
};

/** Public-facing feed (anyone can read). */
export async function listRequests(opts: ListOpts = {}): Promise<PrayerRequest[]> {
  return listRequestsAction(opts);
}

/** Posts I have submitted, with or without my name. */
export async function listMyRequests(): Promise<MyPrayer[]> {
  return listMyRequestsAction();
}

/** Requests I have interceded for. */
export async function listMyIntercessions(): Promise<{ request: PrayerRequest; prayedAt: string }[]> {
  return listMyIntercessionsAction();
}

export type SubmitInput = {
  body: string;
  alias?: string;
  language?: string;
  /** Show no name. The request still belongs to your account, and only you can see that. */
  anonymous?: boolean;
};

export async function submitRequest(
  input: SubmitInput
): Promise<{ ok: boolean; request?: MyPrayer; error?: string }> {
  const v = validateBody(input.body);
  if (!v.ok) return { ok: false, error: v.error };
  return submitRequestAction(input);
}

/** Change a request you posted. It is checked again before it shows. */
export async function editRequest(
  id: string,
  input: SubmitInput
): Promise<{ ok: boolean; request?: MyPrayer; error?: string }> {
  const v = validateBody(input.body);
  if (!v.ok) return { ok: false, error: v.error };
  return editRequestAction(id, input);
}

export async function deleteRequest(id: string): Promise<{ ok: boolean; error?: string }> {
  return deleteRequestAction(id);
}

export async function markAnswered(id: string, answered = true): Promise<{ ok: boolean; error?: string }> {
  return markAnsweredAction(id, answered);
}

/** Atomic: record intercession + return new unique-intercessor count. */
export async function prayFor(requestId: string): Promise<{ ok: boolean; count?: number; error?: string }> {
  return prayForAction(requestId);
}

export async function flagRequest(requestId: string, reason: string): Promise<{ ok: boolean; error?: string }> {
  return flagRequestAction(requestId, reason);
}

/** IDs of requests the current user has prayed for (for UI state). */
export async function listPrayedIds(): Promise<Set<string>> {
  return new Set(await listPrayedIdsAction());
}

/* ──────────────────────────────────────────────────────────────────
   Moderation (gated server-side by is_moderator())

   Three reports from three people hide a request until someone has looked
   (migration 0014). Every decision made here is written to the log. The
   queue for every kind of post is at /admin/moderation.
────────────────────────────────────────────────────────────────── */

export type AdminPrayerStatus = "waiting" | "open" | "answered" | "hidden" | "all";

export async function adminListPrayerRequests(status: AdminPrayerStatus, limit = 100): Promise<AdminPrayer[]> {
  return adminListPrayerRequestsAction(status, limit);
}

export type FlagReason = { reason: string | null; at: string };

export async function adminListFlagReasons(requestId: string): Promise<FlagReason[]> {
  return adminListFlagReasonsAction(requestId);
}

export async function adminSetRequestStatus(
  id: string,
  status: "open" | "answered" | "hidden",
): Promise<{ ok: boolean; error?: string }> {
  return adminSetRequestStatusAction(id, status);
}

export async function adminDeleteRequest(id: string): Promise<{ ok: boolean; error?: string }> {
  return adminDeleteRequestAction(id);
}
