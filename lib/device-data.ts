/**
 * Everything this site keeps on the device, for the backup and for "Erase
 * everything". Found by prefix, so nothing new can be left behind.
 */

const PREFIXES = ["scripture-theory", "st-"];
// Tied to this device, or opens locked sync records. Erased, but never put in a backup.
const NOT_IN_BACKUP = [
  "scripture-theory-auth",
  "scripture-theory-installed",
  "scripture-theory-install-dismissed",
  "scripture-theory-install-visits",
  "scripture-theory-sending-device",
  "scripture-theory-testimony-device",
];
const NOT_IN_BACKUP_PREFIX = ["scripture-theory-sync-vault"];

export const isOurKey = (key: string) => PREFIXES.some((p) => key.startsWith(p));
export const isBackupKey = (key: string) =>
  isOurKey(key) && !NOT_IN_BACKUP.includes(key) && !NOT_IN_BACKUP_PREFIX.some((p) => key.startsWith(p));

function keysOf(storage: Storage, test: (k: string) => boolean): string[] {
  const out: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (k && test(k)) out.push(k);
  }
  return out;
}

export function collectDeviceData(): Record<string, string> {
  const out: Record<string, string> = {};
  if (typeof window === "undefined") return out;
  for (const k of keysOf(window.localStorage, isBackupKey)) {
    const v = window.localStorage.getItem(k);
    if (v !== null) out[k] = v;
  }
  return out;
}

export function restoreDeviceData(payload: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  for (const [key, value] of Object.entries(payload)) {
    if (isBackupKey(key) && typeof value === "string") window.localStorage.setItem(key, value);
  }
}

/** Remove everything, for every person on this device, and the pages kept for reading offline. */
export async function eraseDeviceData() {
  if (typeof window === "undefined") return;
  for (const storage of [window.localStorage, window.sessionStorage]) {
    try {
      for (const k of keysOf(storage, isOurKey)) storage.removeItem(k);
    } catch {}
  }
  try {
    for (const name of await window.caches.keys()) await window.caches.delete(name);
  } catch {}
  // The voices people recorded here (lib/voice-box.ts).
  try {
    window.indexedDB?.deleteDatabase("scripture-theory-voices");
  } catch {}
}
