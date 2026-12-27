"use client";

import { slotKey } from "@/lib/slots";
import {
  allowBackAction,
  changeCohortCodeAction,
  createCohortAction,
  deleteCohortPrayerAction,
  getCohortByCodeAction,
  joinCohortAction,
  leaveCohortAction,
  listCohortMembersAction,
  listCohortPrayersAction,
  listCohortProgressAction,
  listMyCohortsAction,
  listRemovedMembersAction,
  postCohortPrayerAction,
  publishWeekCompleteAction,
  removeCohortMemberAction,
} from "@/lib/server/actions/cohorts";

/* ──────────────────────────────────────────────────────────────────
   cohorts — small groups walking Foundations together.

   The queries live in lib/server/data/cohorts.ts and run on the app's
   Postgres database, where the rules in db/migrations/0004_cohorts.sql
   decide who sees what. Every function here returns null, false or an
   empty list when the database isn't set up or can't be reached, so the
   rest of the platform keeps working.
────────────────────────────────────────────────────────────────── */

export type Cohort = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  leader_id: string;
  starts_on: string | null;
  course: string;
  created_at: string;
  updated_at: string;
};

export type CohortMember = {
  id: string;
  cohort_id: string;
  user_id: string;
  alias: string;
  role: "leader" | "member";
  joined_at: string;
};

export type CohortPrayer = {
  id: string;
  cohort_id: string;
  user_id: string;
  alias: string;
  body: string;
  created_at: string;
  /** waiting: only its author and the leader see it · hidden: taken down */
  review: "waiting" | "shown" | "hidden";
};

/** Someone the leader removed. They can't rejoin until the leader allows it. */
export type RemovedMember = { id: string; alias: string; removed_at: string };

export type CohortProgress = {
  id: string;
  cohort_id: string;
  user_id: string;
  week: number;
  completed_at: string;
};

/**
 * A friendly, short, unambiguous join code. The server draws codes from the
 * same alphabet when it creates a cohort.
 */
export function generateCohortCode(): string {
  // A–H, J, K, M–N, P–T, W–Z (no I, L, O, U, V — visual ambiguity)
  const alphabet = "ABCDEFGHJKMNPQRSTWXYZ";
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

export function normalizeCode(c: string): string {
  return c.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
}

/** Call a server action; if the request itself fails, log it and return `fallback`. */
async function call<T>(label: string, fallback: T, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.error(label, err);
    return fallback;
  }
}

/** Create a cohort led by the signed-in person. The server picks the join code. */
export async function createCohort(input: {
  name: string;
  description?: string;
  startsOn?: string;
  alias: string;
}): Promise<Cohort | null> {
  return call("createCohort", null, () => createCohortAction(input));
}

export async function joinCohort(code: string, alias: string): Promise<string | null> {
  if (!normalizeCode(code)) return null;
  return call("joinCohort", null, () => joinCohortAction(code, alias));
}

export async function leaveCohort(cohortId: string): Promise<boolean> {
  return call("leaveCohort", false, () => leaveCohortAction(cohortId));
}

/** Cohorts the signed-in person leads or belongs to, newest first. */
export async function listMyCohorts(): Promise<Cohort[]> {
  return call("listMyCohorts", [], () => listMyCohortsAction());
}

/** Only members and the leader can see a cohort; for anyone else this is null. */
export async function getCohortByCode(code: string): Promise<Cohort | null> {
  if (!normalizeCode(code)) return null;
  return call("getCohortByCode", null, () => getCohortByCodeAction(code));
}

export async function listCohortMembers(cohortId: string): Promise<CohortMember[]> {
  return call("listCohortMembers", [], () => listCohortMembersAction(cohortId));
}

export async function listCohortProgress(cohortId: string): Promise<CohortProgress[]> {
  return call("listCohortProgress", [], () => listCohortProgressAction(cohortId));
}

export async function publishWeekComplete(cohortId: string, week: number): Promise<boolean> {
  return call("publishWeekComplete", false, () => publishWeekCompleteAction(cohortId, week));
}

/** The latest 100 prayers in the cohort's thread, newest first. */
export async function listCohortPrayers(cohortId: string): Promise<CohortPrayer[]> {
  return call("listCohortPrayers", [], () => listCohortPrayersAction(cohortId));
}

export async function postCohortPrayer(
  cohortId: string,
  alias: string,
  body: string
): Promise<CohortPrayer | null> {
  return call("postCohortPrayer", null, () => postCohortPrayerAction(cohortId, alias, body));
}

export async function deleteCohortPrayer(prayerId: string): Promise<boolean> {
  return call("deleteCohortPrayer", false, () => deleteCohortPrayerAction(prayerId));
}

/* ── For the leader ─────────────────────────────────────── */

export async function removeCohortMember(memberId: string): Promise<boolean> {
  return call("removeCohortMember", false, () => removeCohortMemberAction(memberId));
}

export async function listRemovedMembers(cohortId: string): Promise<RemovedMember[]> {
  return call("listRemovedMembers", [], () => listRemovedMembersAction(cohortId));
}

export async function allowBack(removalId: string): Promise<boolean> {
  return call("allowBack", false, () => allowBackAction(removalId));
}

/** Give the cohort a new code. The old one stops working at once. */
export async function changeCohortCode(cohortId: string): Promise<string | null> {
  return call("changeCohortCode", null, () => changeCohortCodeAction(cohortId));
}

/**
 * On-device cache of the believer's primary active cohort id, so the
 * course week view can offer "publish to cohort" without hitting the
 * network on every render. Per-slot.
 */
const ACTIVE_COHORT_KEY = "scripture-theory-active-cohort";

export function getActiveCohortId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(slotKey(ACTIVE_COHORT_KEY));
  } catch {
    return null;
  }
}

export function setActiveCohortId(id: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (id) window.localStorage.setItem(slotKey(ACTIVE_COHORT_KEY), id);
    else window.localStorage.removeItem(slotKey(ACTIVE_COHORT_KEY));
  } catch {}
}
