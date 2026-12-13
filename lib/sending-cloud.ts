"use client";

import {
  deleteYesAsAdminAction,
  getMyYesAction,
  getTotalSoulsAction,
  getYesCountAction,
  listCloudAction,
  listYesesForAdminAction,
  prayForYesAction,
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
   - Visitors can take part without signing in. This device's own entry
     is remembered by the id and device id kept in localStorage.

   The queries run on the app's Postgres database through server actions
   (lib/server/data/sending-cloud.ts). The server reads only the wall
   columns for everyone but admins, and row-level security decides which
   entries each person can see or change, so device ids and moderation
   notes stay with admins. Every function returns 0, an empty list, null
   or { ok: false } when the database isn't configured or can't be
   reached, so the page never breaks; whether to show the "coming soon"
   panel instead is up to the component (see isCloudConfigured).

   Schema: db/migrations/0007_sending_covenant.sql, hardened by
   0008_sending_update_hardening.sql and 0009_pii_column_hardening.sql.
   Admin checks use admin_emails and is_admin() from 0005_prayer_admin.sql.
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

export function setLocalYesId(id: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_ID_KEY, id);
  } catch {}
}

export function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") return "";
  try {
    let id = window.localStorage.getItem(LOCAL_DEVICE_KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : Math.random().toString(36).slice(2) + Date.now().toString(36);
      window.localStorage.setItem(LOCAL_DEVICE_KEY, id);
    }
    return id;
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

/**
 * Number of yeses on the wall: public, unhidden entries for visitors and
 * signed-in people (an admin's count includes every entry).
 */
export async function getYesCount(): Promise<number> {
  return call("count", 0, () => getYesCountAction());
}

/** Recent public entries for the wall (first name and region only). */
export async function listCloud(limit = 60): Promise<SendingYes[]> {
  return call("list", [], () => listCloudAction(limit));
}

/** Register a yes. Returns the new row, or null on failure. */
export async function sayYes(input: {
  firstName: string;
  region: string;
  prayer?: string;
  isPublic?: boolean;
}): Promise<SendingYes | null> {
  const v = validateYes(input);
  if (!v.ok) return null;

  const row = await call("insert", null, () =>
    sayYesAction({
      firstName: input.firstName.trim(),
      region: input.region.trim(),
      prayer: (input.prayer ?? "").trim(),
      isPublic: input.isPublic ?? true,
      deviceId: getOrCreateDeviceId() || null,
    }),
  );
  if (row) setLocalYesId(row.id);
  return row;
}

/** Look up this device's own entry by the local id we stored. */
export async function getMyYes(): Promise<SendingYes | null> {
  const id = getLocalYesId();
  if (!id) return null;
  return call("my-yes", null, () => getMyYesAction(id));
}

/**
 * Aggregate of souls being walked with, summed across all evangelists.
 * This is the harvest count; if 1M evangelists each walk with one soul,
 * the prayer of Project 1M is answered. Postgres does the sum.
 */
export async function getTotalSouls(): Promise<number> {
  return call("sum souls", 0, () => getTotalSoulsAction());
}

/**
 * Update the calling device's own souls count. Bounded 0..SOULS_MAX.
 * Matched by device_id so a believer can adjust their own count from
 * the same device without signing in.
 */
export async function updateMySouls(n: number): Promise<SendingYes | null> {
  const id = getLocalYesId();
  const device = getOrCreateDeviceId();
  if (!id || !device) return null;
  const clamped = Math.max(0, Math.min(SOULS_MAX, Math.floor(n)));
  // The server calls update_my_souls() (migration 0008), which matches
  // id and device, clamps the value and only ever writes
  // souls_walking_with, then reads the entry back. Null means the device
  // or id didn't match.
  return call("update souls", null, () => updateMySoulsAction(id, device, clamped));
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
   Admin helpers: Wall moderation.

   The server checks is_admin() (db/migrations/0005_prayer_admin.sql)
   through the policies in 0007. Anyone else gets an empty list, and
   their hide, restore or delete changes nothing.
────────────────────────────────────────────────────────────────── */

export type AdminYes = SendingYes & {
  hidden: boolean;
  flagged_reason: string | null;
  device_id: string | null;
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
