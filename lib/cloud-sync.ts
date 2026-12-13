"use client";

import type { Profile } from "@/lib/profile";
import { pushCloudProfileAction, readCloudProfileAction } from "@/lib/server/actions/cloud-sync";
import { slotKey } from "@/lib/slots";
import { SYNC_KEYS, pickSyncKeys } from "@/lib/sync-keys";

/**
 * Cloud sync for the on-device profile.
 *
 * Design:
 * - The local profile remains the source of truth on each device.
 * - Sync is a switch on /account, off by default. Signing in alone sends
 *   nothing from the profile.
 * - When a signed-in person turns it on, we pull the cloud profile and
 *   merge it with the local one (see `mergeProfiles` below).
 * - While it's on, local changes push the syncable keys (debounced).
 * - When signed out, or with sync off, nothing leaves the device.
 *
 * The cloud copy is one row per person in public.profiles
 * (db/migrations/0001_profiles.sql), read and written through server
 * actions. The queries live in lib/server/data/cloud-sync.ts, and
 * row-level security keeps each person to their own row. None of these
 * functions throw: when the server can't be reached they report a failure
 * and everything stays on the device.
 *
 * The Secret Place never syncs (see /privacy): it is not in `SYNCABLE`
 * below, and the server drops it too if a client sends it anyway.
 */

export type SyncableKey = keyof Profile;

// Keys that sync copies to the account once a person turns sync on. The
// list lives in lib/sync-keys.ts so the server keeps exactly the same keys.
// The Secret Place (Matthew 6:6) is deliberately left out.
const SYNCABLE: SyncableKey[] = [...SYNC_KEYS];

const SYNC_PREFS_BASE = "scripture-theory-sync-prefs";

/** Fired on window whenever the sync switch changes on this device. */
export const SYNC_PREFS_EVENT = "st:sync-prefs";

export type SyncPrefs = {
  /** Sync is off until the person turns it on at /account. */
  enabled?: boolean;
  /** The account that turned sync on. Another account on this device starts with sync off. */
  userId?: string;
  /** Kept only so older saved preferences still parse. It has no effect. */
  includeSecretPlace?: boolean;
};

function prefsKey(): string {
  // One switch per person on a shared device (see lib/slots.ts).
  return slotKey(SYNC_PREFS_BASE);
}

export function loadSyncPrefs(): SyncPrefs {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(prefsKey());
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? (parsed as SyncPrefs) : {};
  } catch {
    return {};
  }
}

export function saveSyncPrefs(prefs: SyncPrefs) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(prefsKey(), JSON.stringify(prefs));
  } catch {}
  try {
    window.dispatchEvent(new CustomEvent(SYNC_PREFS_EVENT));
  } catch {}
}

/** Is sync switched on for this account on this device? Off by default. */
export function isSyncOn(userId: string | null | undefined): boolean {
  if (!userId) return false;
  const p = loadSyncPrefs();
  return p.enabled === true && p.userId === userId;
}

/** Turn sync on or off for this account on this device. */
export function setSyncOn(userId: string, on: boolean) {
  saveSyncPrefs(on ? { enabled: true, userId } : { enabled: false });
}

/**
 * The profile keys that sync copies to the account. `prefs` is accepted so
 * older callers keep compiling, but `includeSecretPlace` has no effect: an
 * older /account page could save it as true, and the Secret Place must stay
 * on the device whatever that old preference says.
 */
export function syncableKeys(prefs?: SyncPrefs): SyncableKey[] {
  return [...SYNCABLE];
}

function pickSyncable(profile: Profile): Partial<Profile> {
  return pickSyncKeys(profile as unknown as Record<string, unknown>);
}

export type CloudCopy = { profile: Partial<Profile>; updatedAt: string };

/**
 * The result of looking for the cloud copy. `cloud: null` means there is
 * none yet; `ok: false` means we couldn't find out (signed out, offline,
 * or cloud features switched off), so the caller should leave it alone.
 */
export type CloudRead = { ok: true; cloud: CloudCopy | null } | { ok: false; error: string };

const UNREACHABLE = "We couldn't reach the server. Everything is still saved on this device.";

/** Look for the signed-in user's cloud profile, telling "none yet" apart from failure. */
export async function readCloudProfile(): Promise<CloudRead> {
  try {
    return await readCloudProfileAction();
  } catch (err) {
    console.warn("[cloud-sync] pull failed", err instanceof Error ? err.message : err);
    return { ok: false, error: UNREACHABLE };
  }
}

/**
 * Pull the user's cloud profile.
 * Returns null if not signed in, no row exists yet, or the pull failed.
 */
export async function pullCloudProfile(): Promise<CloudCopy | null> {
  const res = await readCloudProfile();
  return res.ok ? res.cloud : null;
}

/**
 * Push the local profile to the cloud (upsert).
 */
export async function pushCloudProfile(profile: Profile): Promise<{ ok: boolean; error?: string }> {
  const payload = pickSyncable(profile);
  try {
    return await pushCloudProfileAction(payload);
  } catch {
    return { ok: false, error: UNREACHABLE };
  }
}

/**
 * Identity of a record inside each syncable array collection. Different
 * collections key on different fields — memory on `verseId`, nations on
 * `iso`, family-altar on date+dayId — so a naive `id`-only merge would
 * DROP every record that has no `id` (silent data loss). Each entry here
 * returns a stable identity so cross-device union merges never lose or
 * duplicate a believer's records.
 */
const COLLECTION_IDENTITY: Partial<Record<SyncableKey, (r: unknown) => string | undefined>> = {
  prayingFor: (r) => (r as { id?: string }).id,
  memory: (r) => (r as { verseId?: string }).verseId,
  disciples: (r) => (r as { id?: string }).id,
  fasts: (r) => (r as { id?: string }).id,
  examens: (r) => (r as { id?: string }).id,
  forgiveness: (r) => (r as { id?: string }).id,
  listening: (r) => (r as { id?: string }).id,
  sermons: (r) => (r as { id?: string }).id,
  fruit: (r) => (r as { id?: string }).id,
  healing: (r) => (r as { id?: string }).id,
  calling: (r) => (r as { id?: string }).id,
  saved: (r) => (r as { id?: string }).id,
  nationsPrayed: (r) => (r as { iso?: string }).iso,
  familyAltar: (r) => {
    const f = r as { date?: string; dayId?: string };
    return f.date != null && f.dayId != null ? `${f.date}::${f.dayId}` : undefined;
  },
};

/**
 * Merge a cloud profile into a local one.
 * The local profile wins for scalar keys it has set; the cloud fills gaps.
 * Array-of-record collections are UNION-merged by each collection's
 * identity field (local overrides cloud on collision) so that records
 * created on one device are never wiped by a leaner blob from another.
 */
export function mergeProfiles(local: Profile, cloud: Partial<Profile>): Profile {
  const out: Profile = { ...cloud, ...local };

  for (const key of Object.keys(COLLECTION_IDENTITY) as SyncableKey[]) {
    const identity = COLLECTION_IDENTITY[key]!;
    const a = (local[key] as unknown as unknown[] | undefined) ?? [];
    const b = (cloud[key] as unknown as unknown[] | undefined) ?? [];
    if (a.length === 0 && b.length === 0) continue;
    const byId = new Map<string, unknown>();
    const extras: unknown[] = []; // records without a resolvable identity — keep, never drop
    for (const r of b) {
      const id = r != null ? identity(r) : undefined;
      if (id != null) byId.set(id, r);
      else if (r != null) extras.push(r);
    }
    for (const r of a) {
      const id = r != null ? identity(r) : undefined;
      if (id != null) byId.set(id, r); // local overrides cloud
      else if (r != null) extras.push(r);
    }
    // @ts-expect-error — key is keyof Profile
    out[key] = [...byId.values(), ...extras];
  }

  return out;
}

/** Debounced cloud push. ProfileSyncBridge calls it only while sync is on. */
let pushTimer: ReturnType<typeof setTimeout> | null = null;

/** Drop a push that hasn't been sent yet (used when sync is switched off). */
export function cancelScheduledPush() {
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = null;
}
export function schedulePush(profile: Profile, delay = 1500) {
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    pushTimer = null;
    pushCloudProfile(profile).catch(() => {
      /* swallow — surfaced via /account status */
    });
  }, delay);
}
