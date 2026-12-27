"use client";

/* ──────────────────────────────────────────────────────────────────
   Slots — multiple believers on one device.

   Each slot has its own profile, reading-plan progress, Bible marks,
   and new-believer pathway. Theme, locale, accessibility, and the
   sign-in session stay global to the device.

   The "default" slot uses the original storage keys, so existing
   data is preserved with zero migration.
────────────────────────────────────────────────────────────────── */

export type Slot = {
  id: string;            // "default" or a generated id
  name: string;          // displayed name
  emoji?: string;        // single-character avatar
  createdAt: string;
};

export const DEFAULT_SLOT_ID = "default";
const SLOTS_KEY = "scripture-theory-slots";
const ACTIVE_SLOT_KEY = "scripture-theory-active-slot";

/** Event fired when slot changes — components reload state on this. */
export const SLOT_CHANGE_EVENT = "scripture-theory:slot-change";

const EMOJI_PALETTE = ["🕊", "✨", "🌿", "🔥", "🌅", "📖", "🪔", "🌙", "🌾", "💧"];

function newId() {
  return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

const DEFAULT_SLOT: Slot = {
  id: DEFAULT_SLOT_ID,
  name: "Me",
  emoji: "🕊",
  createdAt: "1970-01-01T00:00:00Z",
};

/** Read the list of slots (always contains at least the default). */
export function loadSlots(): Slot[] {
  if (typeof window === "undefined") return [DEFAULT_SLOT];
  try {
    const raw = window.localStorage.getItem(SLOTS_KEY);
    if (!raw) return [DEFAULT_SLOT];
    const parsed = JSON.parse(raw) as Slot[];
    if (!Array.isArray(parsed) || parsed.length === 0) return [DEFAULT_SLOT];
    // Ensure default is always present
    if (!parsed.some((s) => s.id === DEFAULT_SLOT_ID)) {
      parsed.unshift(DEFAULT_SLOT);
    }
    return parsed;
  } catch {
    return [DEFAULT_SLOT];
  }
}

function saveSlots(slots: Slot[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SLOTS_KEY, JSON.stringify(slots));
  } catch {}
}

/** ID of the currently active slot. */
export function activeSlotId(): string {
  if (typeof window === "undefined") return DEFAULT_SLOT_ID;
  try {
    return window.localStorage.getItem(ACTIVE_SLOT_KEY) || DEFAULT_SLOT_ID;
  } catch {
    return DEFAULT_SLOT_ID;
  }
}

/** Switch active slot and broadcast the change. */
export function setActiveSlot(id: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVE_SLOT_KEY, id);
  } catch {}
  window.dispatchEvent(new CustomEvent(SLOT_CHANGE_EVENT, { detail: { id } }));
}

/**
 * Namespace a base storage key for the active slot.
 * The default slot keeps the legacy key (no migration).
 */
export function slotKey(base: string, slotId: string = activeSlotId()): string {
  if (slotId === DEFAULT_SLOT_ID) return base;
  return `${base}:${slotId}`;
}

/** Add a new slot and switch to it. Returns the created slot. */
export function addSlot(name: string, emoji?: string): Slot {
  const slots = loadSlots();
  const slot: Slot = {
    id: newId(),
    name: name.trim() || "Another walk",
    emoji: emoji || EMOJI_PALETTE[slots.length % EMOJI_PALETTE.length],
    createdAt: new Date().toISOString(),
  };
  slots.push(slot);
  saveSlots(slots);
  setActiveSlot(slot.id);
  return slot;
}

/** Rename a slot (or its emoji). */
export function renameSlot(id: string, patch: { name?: string; emoji?: string }) {
  const slots = loadSlots().map((s) =>
    s.id === id
      ? {
          ...s,
          name: patch.name?.trim() || s.name,
          emoji: patch.emoji ?? s.emoji,
        }
      : s
  );
  saveSlots(slots);
}

/**
 * Everything on this device that belongs to one person. Each of their keys
 * ends with their id (see slotKey), so this finds every one of them, with no
 * list to fall out of date: profile, reading place, chapters read, plans,
 * marks, searches, sync choices and whatever is added next.
 */
export function slotStorageKeys(id: string): string[] {
  if (id === DEFAULT_SLOT_ID || !id || typeof window === "undefined") return [];
  const out: string[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.endsWith(`:${id}`)) out.push(k);
    }
  } catch {}
  return out;
}

const SYNC_PREFS_BASE = "scripture-theory-sync-prefs";
const VAULT_KEY_BASE = "scripture-theory-sync-vault";

/** The account a person on this device syncs with, or null. */
function syncAccount(id: string): string | null {
  try {
    const p = JSON.parse(window.localStorage.getItem(slotKey(SYNC_PREFS_BASE, id)) ?? "{}") as { userId?: unknown };
    return typeof p.userId === "string" ? p.userId : null;
  } catch {
    return null;
  }
}

/**
 * Remove a slot and (optionally) wipe its data.
 * The default slot can never be removed.
 *
 * Returns the account that only this person synced with, if there was one,
 * so the caller can sign it out of this device too.
 */
export function removeSlot(id: string, { wipe = true }: { wipe?: boolean } = {}): string | null {
  if (id === DEFAULT_SLOT_ID || typeof window === "undefined") return null;
  const account = syncAccount(id);
  const wasActive = activeSlotId() === id;
  const slots = loadSlots().filter((s) => s.id !== id);
  saveSlots(slots);

  // Leave this person first. Anything still on the page saves under whoever
  // is active, and must not write their records back after they are cleared.
  if (wasActive) setActiveSlot(DEFAULT_SLOT_ID);

  if (wipe) {
    for (const key of slotStorageKeys(id)) {
      try {
        window.localStorage.removeItem(key);
      } catch {}
    }
    // The key to their locked records is kept by account, not by person.
    if (account && !slots.some((s) => syncAccount(s.id) === account)) {
      try {
        window.localStorage.removeItem(`${VAULT_KEY_BASE}:${account}`);
      } catch {}
      return account;
    }
  }
  return null;
}

export function emojiPalette(): readonly string[] {
  return EMOJI_PALETTE;
}
