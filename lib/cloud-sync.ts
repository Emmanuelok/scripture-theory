"use client";

import { loadProfile, saveSyncedProfile, type Profile } from "@/lib/profile";
import {
  clearCloudProfileAction,
  pushCloudProfileAction,
  readCloudProfileAction,
  readLockedKeyAction,
  saveLockedKeyAction,
} from "@/lib/server/actions/cloud-sync";
import { activeSlotId, slotKey } from "@/lib/slots";
import { DEFAULT_KINDS, PRIVATE_KINDS, SYNC_KEYS, isPrivateKind, isSyncKey, pickSyncKeys, type PrivateKind, type SyncKey } from "@/lib/sync-keys";
import { mergeCopies, pickMarks, type Copy, type Marks } from "@/lib/sync-merge";
import { forgetVaultKey, keepVaultKey, localVaultKey, newVaultKey, open, seal, unwrapVaultKey, wrapVaultKey, type Sealed } from "@/lib/vault";

/**
 * Cloud sync for the on-device profile.
 *
 * - The profile on each device is the working copy. Sync is a switch on
 *   /account, off by default. Signing in alone sends nothing.
 * - The person chooses which kinds of record are carried. The choice belongs
 *   to the account, so every device keeps to the latest one, and a kind that
 *   is unticked is removed from the account.
 * - Private kinds are encrypted here before they are sent (lib/vault.ts). A
 *   device that hasn't been given the recovery key passes them along
 *   unopened and never overwrites them.
 * - Deletions stick: see lib/sync-merge.ts. Two devices saving at the same
 *   moment can't overwrite each other: the server refuses the second, which
 *   then merges and tries again.
 *
 * None of these functions throw. When the server can't be reached they say
 * so and everything stays on the device. The Secret Place is never read here.
 */

export type KindChoice = { list: SyncKey[]; at: string };

/** What a device sends. */
export type CloudDoc = {
  /** The version this was built on, or null when there was none. */
  rev: number | null;
  profile: Partial<Profile>;
  marks: Marks;
  kinds: KindChoice;
  locked: Partial<Record<PrivateKind, Sealed>>;
};

export type CloudCopy = {
  profile: Partial<Profile>;
  marks: Marks;
  kinds: KindChoice | null;
  locked: Partial<Record<string, Sealed>>;
  /** The vault key, locked with the recovery key. */
  lockedKey: string | null;
  /** Private kinds saved before they were encrypted, handed back so they aren't lost. */
  unlocked?: Partial<Profile>;
  rev: number;
  updatedAt: string;
};

/**
 * The result of looking for the cloud copy. `cloud: null` means there is
 * none yet; `ok: false` means we couldn't find out (signed out, offline,
 * or cloud features switched off), so the caller should leave it alone.
 */
export type CloudRead = { ok: true; cloud: CloudCopy | null } | { ok: false; error: string };
export type PushResult = { ok: true; rev: number } | { ok: false; conflict?: boolean; error: string };

const SYNC_PREFS_BASE = "scripture-theory-sync-prefs";

/** Fired on window whenever the sync switch or the choice changes on this device. */
export const SYNC_PREFS_EVENT = "st:sync-prefs";
/** Fired on window when a sync finishes, with a SyncState. */
export const SYNC_STATE_EVENT = "st:sync-state";

export type SyncPrefs = {
  /** Sync is off until the person turns it on at /account. */
  enabled?: boolean;
  /** The account that turned sync on. Another account on this device starts with sync off. */
  userId?: string;
  /** The kinds to carry, and when they were chosen. Missing means the ordinary kinds. */
  kinds?: KindChoice;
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
  const before = loadSyncPrefs();
  const kinds = before.userId === userId ? cleanChoice(before.kinds) : null;
  // Turned off, it still says whose it was, so removing this person from the
  // device can clear the key to their locked records as well.
  saveSyncPrefs({ enabled: on, userId, ...(kinds ? { kinds } : {}) });
}

/**
 * What the switch on /account does. If the account's last choice was to
 * carry nothing (it had been cleared), start again with the ordinary kinds.
 */
export async function turnSyncOn(userId: string): Promise<SyncState> {
  setSyncOn(userId, true);
  const state = await syncNow(userId);
  if (!state.ok || chosenKinds().list.length) return state;
  chooseKinds(DEFAULT_KINDS);
  return syncNow(userId);
}

/** Another person on this device whose walk already syncs with this account, if there is one. */
export function otherSlotSyncing(userId: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (!k || !k.startsWith(SYNC_PREFS_BASE) || k === prefsKey()) continue;
      const p = JSON.parse(window.localStorage.getItem(k) ?? "{}") as SyncPrefs;
      if (p.enabled && p.userId === userId) return k === SYNC_PREFS_BASE ? "default" : k.slice(SYNC_PREFS_BASE.length + 1);
    }
  } catch {}
  return null;
}

// ── Choosing what is carried ──────────────────────────────────────

const LONG_AGO = "2000-01-01T00:00:00.000Z";

function cleanChoice(c: KindChoice | undefined | null): KindChoice | null {
  if (!c || !Array.isArray(c.list) || typeof c.at !== "string") return null;
  return { list: SYNC_KEYS.filter((k) => c.list.includes(k)), at: c.at };
}

/** What this device believes the choice is. The default is dated long ago, so any real choice wins over it. */
export function chosenKinds(): KindChoice {
  return cleanChoice(loadSyncPrefs().kinds) ?? { list: [...DEFAULT_KINDS], at: LONG_AGO };
}

export function chooseKinds(list: readonly string[]) {
  const last = Date.parse(chosenKinds().at);
  const at = new Date(Math.max(Date.now(), last + 1)).toISOString();
  saveSyncPrefs({ ...loadSyncPrefs(), kinds: { list: list.filter(isSyncKey), at } });
}

// ── Talking to the server ─────────────────────────────────────────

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

/** The cloud copy, or null when there is none or it couldn't be read. */
export async function pullCloudProfile(): Promise<CloudCopy | null> {
  const res = await readCloudProfile();
  return res.ok ? res.cloud : null;
}

/** Send one version. Only what the choice allows leaves this device, and never a private kind in plain text. */
export async function pushCloudProfile(doc: CloudDoc): Promise<PushResult> {
  const ordinary = doc.kinds.list.filter((k) => !isPrivateKind(k));
  const clean: CloudDoc = {
    rev: doc.rev,
    profile: pickSyncKeys(doc.profile as Record<string, unknown>, ordinary),
    marks: pickMarks(doc.marks, ordinary),
    kinds: doc.kinds,
    locked: Object.fromEntries(Object.entries(doc.locked).filter(([k]) => isPrivateKind(k) && doc.kinds.list.includes(k))),
  };
  try {
    return await pushCloudProfileAction(clean);
  } catch {
    return { ok: false, error: UNREACHABLE };
  }
}

/** Remove the copy from the account and stop syncing here. Other devices stop at their next sync. */
export async function clearCloudCopy(userId: string): Promise<{ ok: boolean; error?: string }> {
  cancelScheduledSync();
  setSyncOn(userId, false);
  try {
    const res = await clearCloudProfileAction();
    if (res.ok) forgetVaultKey(userId);
    return res;
  } catch {
    return { ok: false, error: UNREACHABLE };
  }
}

// ── One sync ──────────────────────────────────────────────────────

export type SyncState = {
  at: string;
  ok: boolean;
  error?: string;
  /** Private kinds in the account that this device can't open until it is given the recovery key. */
  waiting: PrivateKind[];
};

let lastState: SyncState | null = null;
export const lastSync = () => lastState;

function finish(state: Omit<SyncState, "at">): SyncState {
  lastState = { ...state, at: new Date().toISOString() };
  try {
    window.dispatchEvent(new CustomEvent(SYNC_STATE_EVENT, { detail: lastState }));
  } catch {}
  return lastState;
}

type Opened = { records: unknown; marks: Record<string, string> };
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

const newer = (a: KindChoice, b: KindChoice | null): KindChoice => (b && b.at > a.at ? b : a);

async function runSync(userId: string): Promise<SyncState> {
  // The person on this device can switch, or turn sync off, while a request
  // is in the air. Their records must not meet someone else's account.
  const slot = activeSlotId();
  const still = () => isSyncOn(userId) && activeSlotId() === slot;

  for (let attempt = 0; attempt < 5; attempt++) {
    if (!still()) return finish({ ok: true, waiting: [] });
    const read = await readCloudProfile();
    if (!read.ok) return finish({ ok: false, error: read.error, waiting: [] });
    const cloud = read.cloud;
    if (!still()) return finish({ ok: true, waiting: [] });

    const mineChoice = chosenKinds();
    const choice = newer(mineChoice, cloud?.kinds ?? null);
    const vaultKey = localVaultKey(userId);
    const chosenPrivate = PRIVATE_KINDS.filter((k) => choice.list.includes(k));

    // Open what can be opened. What can't is carried along untouched.
    const theirs: Copy = { data: { ...(cloud?.profile ?? {}) }, marks: { ...(cloud?.marks ?? {}) } };
    const opened: Partial<Record<PrivateKind, Opened>> = {};
    const unopened: Partial<Record<PrivateKind, Sealed>> = {};
    for (const k of chosenPrivate) {
      const sealed = cloud?.locked[k];
      if (!sealed) continue;
      const o = vaultKey ? await open<Opened>(vaultKey, userId, k, sealed) : null;
      if (o) {
        opened[k] = o;
        (theirs.data as Record<string, unknown>)[k] = o.records;
        theirs.marks[k] = o.marks ?? {};
      } else unopened[k] = sealed;
    }
    const waiting = Object.keys(unopened) as PrivateKind[];

    // From here to saving, nothing waits, so nothing can change underneath.
    if (!still()) return finish({ ok: true, waiting: [] });
    if (choice !== mineChoice) saveSyncPrefs({ ...loadSyncPrefs(), kinds: choice });
    const local = loadProfile();
    let mine: Copy = { data: local, marks: local.syncMarks ?? {} };
    if (cloud?.unlocked) mine = mergeCopies(mine, { data: cloud.unlocked, marks: {} }, PRIVATE_KINDS);
    const keys = choice.list.filter((k) => !waiting.includes(k as PrivateKind));
    const merged = mergeCopies(mine, theirs, keys);
    const nextLocal: Profile = { ...merged.data, syncMarks: Object.keys(merged.marks).length ? merged.marks : undefined };
    if (!same({ ...local, syncMarks: undefined }, { ...nextLocal, syncMarks: undefined }) || !same(local.syncMarks, nextLocal.syncMarks)) {
      saveSyncedProfile(nextLocal);
    }

    const locked: CloudDoc["locked"] = { ...unopened };
    for (const k of chosenPrivate) {
      if (unopened[k]) continue;
      const records = (merged.data as Record<string, unknown>)[k];
      const marks = merged.marks[k] ?? {};
      if (records === undefined && !Object.keys(marks).length) continue;
      const was = opened[k];
      if (was && same(was.records, records) && same(was.marks, marks)) locked[k] = cloud!.locked[k]!;
      else if (vaultKey) locked[k] = await seal(vaultKey, userId, k, { records, marks } satisfies Opened);
      // Without a vault key this kind simply isn't sent. It never goes in plain text.
    }

    const ordinary = choice.list.filter((k) => !isPrivateKind(k));
    const doc: CloudDoc = {
      rev: cloud?.rev ?? null,
      profile: pickSyncKeys(merged.data as Record<string, unknown>, ordinary),
      marks: pickMarks(merged.marks, ordinary),
      kinds: choice,
      locked,
    };
    const unchanged =
      cloud &&
      !cloud.unlocked &&
      same(cloud.kinds, doc.kinds) &&
      same(sorted(cloud.profile), sorted(doc.profile)) &&
      same(sorted(cloud.marks), sorted(doc.marks)) &&
      same(sorted(cloud.locked), sorted(doc.locked));
    if (unchanged) return finish({ ok: true, waiting });

    if (!still()) return finish({ ok: true, waiting: [] });
    const res = await pushCloudProfile(doc);
    if (res.ok) return finish({ ok: true, waiting });
    if (!res.conflict) return finish({ ok: false, error: res.error, waiting });
    // Another device saved first. Bring in what it saved and try again.
  }
  return finish({ ok: false, error: "Your other devices are saving at the same time. We'll try again soon.", waiting: [] });
}

/** Postgres returns object keys in its own order, so compare without order. */
function sorted(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sorted);
  if (!v || typeof v !== "object") return v;
  return Object.fromEntries(
    Object.entries(v)
      .filter(([, x]) => x !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([k, x]) => [k, sorted(x)])
  );
}

let queue: Promise<unknown> = Promise.resolve();

/** Bring this device and the account together. One at a time, in order. */
export function syncNow(userId: string): Promise<SyncState> {
  const next = queue.then(() => runSync(userId)).catch(() => finish({ ok: false, error: UNREACHABLE, waiting: [] }));
  queue = next;
  return next;
}

let timer: ReturnType<typeof setTimeout> | null = null;

/** Drop a sync that hasn't started yet (used when sync is switched off). */
export function cancelScheduledSync() {
  if (timer) clearTimeout(timer);
  timer = null;
}

/** Sync a moment after the last change, so typing doesn't send every letter. */
export function scheduleSync(userId: string, delay = 1500) {
  cancelScheduledSync();
  timer = setTimeout(() => {
    timer = null;
    void syncNow(userId);
  }, delay);
}

/** Bring a cloud copy into a local one. Local wins unless the marks say the other side changed it later. */
export function mergeProfiles(local: Profile, cloud: Partial<Profile>): Profile {
  const merged = mergeCopies({ data: local, marks: local.syncMarks ?? {} }, { data: cloud, marks: cloud.syncMarks ?? {} });
  return { ...merged.data, ...(Object.keys(merged.marks).length ? { syncMarks: merged.marks } : {}) };
}

// ── The key to the private kinds ──────────────────────────────────

export const hasVaultKey = (userId: string) => localVaultKey(userId) !== null;

/**
 * Give this device the key to the private kinds, using the recovery key. Sets
 * one up when the account has none. The recovery key itself is not sent or
 * kept. The caller must already know it is this account's recovery key (see
 * /handle/check-recovery-key): locking with a mistyped one would shut every
 * other device out.
 */
export async function openVault(userId: string, recoveryKey: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const read = await readLockedKeyAction();
    if (!read.ok) return read;
    let wrapped = read.wrapped;
    if (!wrapped) {
      const mine = localVaultKey(userId) ?? newVaultKey();
      const made = await wrapVaultKey(mine, recoveryKey, userId);
      if (!made) return { ok: false, error: "That doesn't look like a recovery key." };
      const saved = await saveLockedKeyAction(made);
      if (!saved.ok) return saved;
      wrapped = saved.wrapped;
    }
    const vaultKey = await unwrapVaultKey(wrapped, recoveryKey, userId);
    if (!vaultKey) return { ok: false, error: "That recovery key doesn't open your locked records. They may have been locked with an earlier key." };
    keepVaultKey(userId, vaultKey);
    return { ok: true };
  } catch {
    return { ok: false, error: UNREACHABLE };
  }
}

/** After a recovery key is replaced: lock the same vault key with the new one. */
export async function relockVault(userId: string, oldKey: string, newKey: string): Promise<boolean> {
  try {
    const read = await readLockedKeyAction();
    if (!read.ok) return false;
    if (!read.wrapped) return true;
    const vaultKey = (await unwrapVaultKey(read.wrapped, oldKey, userId)) ?? localVaultKey(userId);
    if (!vaultKey) return false;
    keepVaultKey(userId, vaultKey);
    const again = await wrapVaultKey(vaultKey, newKey, userId);
    if (!again) return false;
    const saved = await saveLockedKeyAction(again, read.wrapped);
    return saved.ok && saved.wrapped === again;
  } catch {
    return false;
  }
}

/** The vault key on this device, locked with a new recovery key, to send along with a replacement. */
export async function lockForNewKey(userId: string, newKey: string): Promise<string | null> {
  const vaultKey = localVaultKey(userId);
  return vaultKey ? wrapVaultKey(vaultKey, newKey, userId) : null;
}
