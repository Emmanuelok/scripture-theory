"use client";

import {
  adminDeleteRequestAction,
  adminListFlagReasonsAction,
  adminListPrayerRequestsAction,
  adminSetRequestStatusAction,
  deleteRequestAction,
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

export type PrayerRequest = {
  id: string;
  user_id: string | null;
  alias: string | null;
  body: string;
  language: string;
  status: "open" | "answered" | "hidden";
  prayer_count: number;
  flagged_count: number;
  created_at: string;
  updated_at: string;
};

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
/** Public-facing feed (anyone can read). */
export async function listRequests(opts: ListOpts = {}): Promise<PrayerRequest[]> {
  return listRequestsAction(opts);
}

/** Posts I have submitted. */
export async function listMyRequests(): Promise<PrayerRequest[]> {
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
  /** When true, user_id is set to NULL so the request truly is anonymous. */
  anonymous?: boolean;
};

export async function submitRequest(
  input: SubmitInput
): Promise<{ ok: boolean; request?: PrayerRequest; error?: string }> {
  const v = validateBody(input.body);
  if (!v.ok) return { ok: false, error: v.error };
  return submitRequestAction(input);
}

export async function deleteRequest(id: string): Promise<{ ok: boolean; error?: string }> {
  return deleteRequestAction(id);
}

export async function markAnswered(id: string): Promise<{ ok: boolean; error?: string }> {
  return markAnsweredAction(id);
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
   Admin moderation (gated server-side by is_admin())

   Auto-hide kicks in at 3 distinct flags (see migration 0003). This
   admin surface lets a maintainer:
     - see auto-hidden + manually-hidden requests
     - read every flag's reason
     - restore (set status='open') or hard-delete

   See migration 0005_prayer_admin.sql for the policies + RPCs.
────────────────────────────────────────────────────────────────── */

export type AdminPrayerStatus = "open" | "answered" | "hidden" | "all";

export async function adminListPrayerRequests(status: AdminPrayerStatus, limit = 100): Promise<PrayerRequest[]> {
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
