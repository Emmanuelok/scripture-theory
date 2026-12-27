/**
 * Locking the private kinds of record before they are synced, so that the
 * people who run the site can't read them.
 *
 * - The vault key is 32 random bytes made on the device. It encrypts each
 *   private kind with AES-256-GCM.
 * - So that another of the person's devices can open them, the vault key is
 *   itself encrypted ("wrapped") with a key derived from their recovery key,
 *   and only that wrapped copy goes to the server.
 * - The server never sees the recovery key or the key derived from it. It
 *   sees a different value, the recovery proof, which says nothing about
 *   either (lib/recovery-key.ts).
 * - The passphrase is not used for this. It is sent to the server at sign-in,
 *   so a key made from it wouldn't keep anything from the server.
 *
 * What this does not do: hide which kinds are synced, roughly how large they
 * are or when they change; protect a device someone else is holding (the
 * records are there in plain text already); or protect against the site
 * itself being changed to send the key elsewhere, which no code running in a
 * web page can.
 */

import { recoveryLockBytes } from "@/lib/recovery-key";

export type Sealed = { iv: string; ct: string };

const SEALED_IV = /^[A-Za-z0-9_-]{16}$/;
const SEALED_CT = /^[A-Za-z0-9_-]{22,}$/;

export function isSealed(v: unknown): v is Sealed {
  const s = v as Sealed | null;
  return Boolean(s && typeof s === "object" && typeof s.iv === "string" && typeof s.ct === "string" && SEALED_IV.test(s.iv) && SEALED_CT.test(s.ct));
}

function toB64(b: Uint8Array): string {
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64(s: string): Uint8Array {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

const utf8 = (s: string) => new TextEncoder().encode(s);

async function encrypt(keyBytes: Uint8Array, plain: Uint8Array, bound: string): Promise<Sealed> {
  const key = await crypto.subtle.importKey("raw", keyBytes, "AES-GCM", false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: utf8(bound) }, key, plain);
  return { iv: toB64(iv), ct: toB64(new Uint8Array(ct)) };
}

async function decrypt(keyBytes: Uint8Array, sealed: Sealed, bound: string): Promise<Uint8Array | null> {
  try {
    const key = await crypto.subtle.importKey("raw", keyBytes, "AES-GCM", false, ["decrypt"]);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(sealed.iv), additionalData: utf8(bound) }, key, fromB64(sealed.ct));
    return new Uint8Array(plain);
  } catch {
    return null;
  }
}

// Each ciphertext is bound to its account and its kind, so the server can't
// hand back one kind, or one person's records, in place of another.
const forKey = (userId: string) => `scriptureid.vault-key.v1|${userId}`;
const forKind = (userId: string, kind: string) => `scriptureid.records.v1|${userId}|${kind}`;

export function newVaultKey(): string {
  return toB64(crypto.getRandomValues(new Uint8Array(32)));
}

/** The vault key locked with the recovery key, in the form the server stores. Null when that isn't a recovery key. */
export async function wrapVaultKey(vaultKey: string, recoveryKey: string, userId: string): Promise<string | null> {
  const lock = await recoveryLockBytes(recoveryKey);
  if (!lock) return null;
  const s = await encrypt(lock, fromB64(vaultKey), forKey(userId));
  return `v1.${s.iv}.${s.ct}`;
}

/** The vault key, or null when this recovery key doesn't open it. */
export async function unwrapVaultKey(wrapped: string, recoveryKey: string, userId: string): Promise<string | null> {
  const [v, iv, ct] = wrapped.split(".");
  const lock = await recoveryLockBytes(recoveryKey);
  if (v !== "v1" || !iv || !ct || !lock) return null;
  const raw = await decrypt(lock, { iv, ct }, forKey(userId));
  return raw && raw.length === 32 ? toB64(raw) : null;
}

export async function seal(vaultKey: string, userId: string, kind: string, value: unknown): Promise<Sealed> {
  return encrypt(fromB64(vaultKey), utf8(JSON.stringify(value)), forKind(userId, kind));
}

/** The records, or null when the key is wrong or the ciphertext was changed. */
export async function open<T>(vaultKey: string, userId: string, kind: string, sealed: Sealed): Promise<T | null> {
  const plain = await decrypt(fromB64(vaultKey), sealed, forKind(userId, kind));
  if (!plain) return null;
  try {
    return JSON.parse(new TextDecoder().decode(plain)) as T;
  } catch {
    return null;
  }
}

// ── The vault key on this device ──────────────────────────────────
// Kept next to the records it locks, which are on the device in plain text
// anyway. One per account. Never put in a backup or sent to another device.

export const VAULT_KEY_BASE = "scripture-theory-sync-vault";
const storageKey = (userId: string) => `${VAULT_KEY_BASE}:${userId}`;

export function localVaultKey(userId: string): string | null {
  try {
    return window.localStorage.getItem(storageKey(userId));
  } catch {
    return null;
  }
}
export function keepVaultKey(userId: string, vaultKey: string) {
  try {
    window.localStorage.setItem(storageKey(userId), vaultKey);
  } catch {}
}
export function forgetVaultKey(userId: string) {
  try {
    window.localStorage.removeItem(storageKey(userId));
  } catch {}
}
