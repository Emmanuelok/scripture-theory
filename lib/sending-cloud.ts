"use client";

import {
  deleteYesAsAdminAction,
  getMyYesAction,
  getTotalSoulsAction,
  getYesCountAction,
  listCloudAction,
  listYesesForAdminAction,
  prayForYesAction,
  editMyYesAction,
  getMyAccountYesAction,
  removeMyYesAction,
  sayYesAction,
  setYesHiddenAction,
  updateMySoulsAction,
} from "@/lib/server/actions/sending-cloud";

/* ──────────────────────────────────────────────────────────────────
   Project 1M · the Cloud of Witnesses

   A registry of believers who have prayed the Acts 1:8 yes. It is not a
   leaderboard or a counter to show off. It is a "great cloud of
   witnesses" (Hebrews 12:1) whose visible yes emboldens others to say
   theirs.

   Editorial guardrails:
   - First name and country or region only. No last names, no emails, and
     no personal details that could expose someone in a hostile place.
   - The one-line prayer is optional.
   - The aggregate count is the headline; the wall of recent yeses is
     the encouragement.
   - A yes for the wall needs an account and waits for a moderator, since
     it carries a real name and a country. Its author can change it, take
     it down, or keep only the count.
   - A yes that isn't for the wall needs no account. The server adds one to
     a number and keeps nothing else, and nothing is written on this device
     either, so nobody who picks it up can find it.

   The queries run on the app's Postgres database through server actions
   (lib/server/data/sending-cloud.ts). The server reads only the wall
   columns for everyone but admins, and row-level security decides which
   entries each person can see or change, so device ids and moderation
   notes stay with admins. Every function returns 0, an empty list, null
   or { ok: false } when the database isn't configured or can't be
   reached, so the page never breaks; whether to show the "coming soon"
   panel instead is up to the component (see isCloudConfigured).

   Schema: db/migrations/0007, hardened by 0008, 0009, 0014 (review and
   ownership) and 0015 (the private count).
────────────────────────────────────────────────────────────────── */

export type SendingYes = {
  id: string;
  first_name: string;
  region: string;
  prayer: string | null;
  said_yes_at: string;
  public: boolean;
  /** Self-reported souls this evangelist is praying for / walking with. */
  souls_walking_with: number;
  /** How many times the Body has lifted this believer up in prayer. */
  prayed_for_count: number;
};

/** This account's own entry. waiting: a moderator hasn't read it yet. */
export type MyYes = SendingYes & { review: "waiting" | "shown" | "hidden" };

const SOULS_MAX = 10_000;
const PRAYED_FOR_KEY = "scripture-theory-sending-prayed-for";

const LOCAL_ID_KEY = "scripture-theory-sending-yes-id";
const LOCAL_DEVICE_KEY = "scripture-theory-sending-device";

/* ──────────────────────────────────────────────────────────────────
   Local-side helpers — remember this device's own yes so the page
   can show "You said yes on [date]" without sign-in.
────────────────────────────────────────────────────────────────── */

export function getLocalYesId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(LOCAL_ID_KEY);
  } catch {
    return null;
  }
}

/** The id an older entry was made with on this device, if there is one. New entries belong to an account instead. */
function localDeviceId(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(LOCAL_DEVICE_KEY) ?? "";
  } catch {
    return "";
  }
}

/* ──────────────────────────────────────────────────────────────────
   Validation
────────────────────────────────────────────────────────────────── */

const NAME_MAX = 32;
const REGION_MAX = 64;
const PRAYER_MAX = 280;

export function validateYes(input: {
  firstName: string;
  region: string;
  prayer?: string;
}): { ok: boolean; error?: string } {
  const fn = input.firstName.trim();
  const rg = input.region.trim();
  const pr = (input.prayer ?? "").trim();
  if (fn.length < 1) return { ok: false, error: "Please enter your first name." };
  if (fn.length > NAME_MAX) return { ok: false, error: `Please keep your first name to ${NAME_MAX} characters or fewer.` };
  if (rg.length < 1) return { ok: false, error: "Please enter your country or region." };
  if (rg.length > REGION_MAX) return { ok: false, error: `Please keep your country or region to ${REGION_MAX} characters or fewer.` };
  if (pr.length > PRAYER_MAX) return { ok: false, error: `Please keep your prayer to ${PRAYER_MAX} characters or fewer.` };
  return { ok: true };
}

/* ──────────────────────────────────────────────────────────────────
   Server calls
────────────────────────────────────────────────────────────────── */

const UNREACHABLE = "We couldn't reach the server. Please try again in a moment.";

/** Call a server action; if the request itself fails, log it and return `fallback`. */
async function call<T>(label: string, fallback: T, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.warn(`[sending-cloud] ${label} error`, err instanceof Error ? err.message : err);
    return fallback;
  }
}

/**
 * Whether to show the live wall. The browser can't see the server's
 * settings, so this is always true; when the database isn't configured the
 * calls below return 0, empty lists and null instead of failing. In a
 * component, useAuth().configured is true only when the server has its
 * database and sign-in set up.
 */
export function isCloudConfigured(): boolean {
  return true;
}

/** Everyone who has said yes, on the wall or privately. */
export async function getYesCount(): Promise<number> {
  return call("count", 0, () => getYesCountAction());
}

/** Recent public entries for the wall (first name and region only). */
export async function listCloud(limit = 60): Promise<SendingYes[]> {
  return call("list", [], () => listCloudAction(limit));
}

export type SayYesAnswer = { ok: true; private: true } | { ok: true; private: false; yes: MyYes } | { ok: false; error: string };

/**
 * Say yes. For a private yes, nothing that was typed is sent: the request
 * carries only `isPublic: false`.
 */
export async function sayYes(input: {
  firstName: string;
  region: string;
  prayer?: string;
  isPublic: boolean;
}): Promise<SayYesAnswer> {
  if (!input.isPublic) {
    return call<SayYesAnswer>("private yes", { ok: false, error: UNREACHABLE }, () => sayYesAction({ isPublic: false }));
  }
  const v = validateYes(input);
  if (!v.ok) return { ok: false, error: v.error ?? "Please check the fields above." };
  return call<SayYesAnswer>("insert", { ok: false, error: UNREACHABLE }, () =>
    sayYesAction({
      firstName: input.firstName.trim(),
      region: input.region.trim(),
      prayer: (input.prayer ?? "").trim(),
      isPublic: true,
    }),
  );
}

/** This account's entry, or for one made before accounts, this device's. */
export async function getMyYes(): Promise<MyYes | null> {
  const mine = await call("my-account-yes", null, () => getMyAccountYesAction());
  if (mine) return mine;
  const id = getLocalYesId();
  if (!id) return null;
  const old = await call("my-yes", null, () => getMyYesAction(id));
  return old ? { ...old, review: "shown" } : null;
}

export async function editMyYes(input: { firstName: string; region: string; prayer?: string }): Promise<{ ok: boolean; yes?: MyYes; error?: string }> {
  const v = validateYes(input);
  if (!v.ok) return { ok: false, error: v.error };
  return call("edit yes", { ok: false, error: UNREACHABLE }, () => editMyYesAction(input));
}

/** Take your entry down. `keepCount` leaves only the count, with nothing about you. */
export async function removeMyYes(keepCount: boolean): Promise<{ ok: boolean; error?: string }> {
  return call("remove yes", { ok: false, error: UNREACHABLE }, () => removeMyYesAction(keepCount));
}

/**
 * Aggregate of souls being walked with, summed across all evangelists.
 * This is the harvest count; if 1M evangelists each walk with one soul,
 * the prayer of Project 1M is answered. Postgres does the sum.
 */
export async function getTotalSouls(): Promise<number> {
  return call("sum souls", 0, () => getTotalSoulsAction());
}

/** Update your own souls count. Bounded 0..SOULS_MAX. */
export async function updateMySouls(id: string, n: number): Promise<SendingYes | null> {
  const clamped = Math.max(0, Math.min(SOULS_MAX, Math.floor(n)));
  // update_my_souls() matches your account, or for an entry older than
  // accounts the device that made it. Null means neither matched.
  return call("update souls", null, () => updateMySoulsAction(id, localDeviceId(), clamped));
}

/* ──────────────────────────────────────────────────────────────────
   The Wall of Yeses — letting the Body lift up new evangelists in prayer.
────────────────────────────────────────────────────────────────── */

/** localStorage-tracked set of yes IDs this device has prayed for. */
export function getLocalPrayedSet(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(PRAYED_FOR_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function addLocalPrayed(id: string): void {
  if (typeof window === "undefined") return;
  try {
    const cur = getLocalPrayedSet();
    cur.add(id);
    window.localStorage.setItem(PRAYED_FOR_KEY, JSON.stringify(Array.from(cur)));
  } catch {}
}

/**
 * Lift up one yes in prayer. The server bumps the count atomically
 * through pray_for_yes(); this device remembers who it has prayed for,
 * so the same device can't click twice on the same person. Returns the
 * new prayed_for_count.
 */
export async function prayForYes(yesId: string): Promise<{ ok: boolean; count?: number; error?: string }> {
  if (getLocalPrayedSet().has(yesId)) {
    return { ok: false, error: "You've already prayed for this brother or sister." };
  }
  const res = await call("pray", { ok: false, error: UNREACHABLE }, () => prayForYesAction(yesId));
  if (res.ok) addLocalPrayed(yesId);
  return res;
}

/** Number of days since said_yes_at — used to highlight new yeses. */
export function daysSince(iso: string): number {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return Number.POSITIVE_INFINITY;
  const ms = Date.now() - then;
  return Math.max(0, Math.floor(ms / 86_400_000));
}

/** Pretty short label like "2,341" with thousands separator. */
export function formatYesCount(n: number): string {
  return n.toLocaleString();
}

/** Percent of the 1M prayer (capped at 100). */
export function percentOfMillion(n: number): number {
  const p = (n / 1_000_000) * 100;
  if (!Number.isFinite(p)) return 0;
  return Math.max(0, Math.min(100, p));
}

/* ──────────────────────────────────────────────────────────────────
   Moderators: the Wall of Yeses.

   The database checks is_moderator() and writes each decision to the log
   (0014). Anyone else gets an empty list or an error, and changes nothing.
────────────────────────────────────────────────────────────────── */

export type AdminYes = SendingYes & {
  hidden: boolean;
  flagged_reason: string | null;
  device_id: string | null;
  review: "waiting" | "shown" | "hidden";
};

export type YesFilter = "visible" | "hidden";

export async function listYesesForAdmin(filter: YesFilter, limit = 200): Promise<AdminYes[]> {
  return call("admin list", [], () => listYesesForAdminAction(filter, limit));
}

export async function setYesHidden(
  id: string,
  hidden: boolean,
  reason?: string,
): Promise<{ ok: boolean; error?: string }> {
  return call("admin hide", { ok: false, error: UNREACHABLE }, () => setYesHiddenAction(id, hidden, reason));
}

/**
 * Hard-delete a yes. Reserved for clear abuse or safety cases; most
 * removals should use hide instead so the audit trail survives.
 */
export async function deleteYesAsAdmin(id: string): Promise<{ ok: boolean; error?: string }> {
  return call("admin delete", { ok: false, error: UNREACHABLE }, () => deleteYesAsAdminAction(id));
}
