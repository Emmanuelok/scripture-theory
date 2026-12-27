/**
 * The recovery key: the one way back into an account that has no email.
 *
 * It is made on the person's own device and never sent anywhere. From it the
 * device derives two separate values with HKDF, and neither reveals the
 * other or the key itself:
 *
 *   proof     sent to the server at sign-up and when the key is used. The
 *             server stores only a salted scrypt hash of it.
 *   lock key  never leaves the device. It wraps the key that encrypts the
 *             private kinds of record before they are synced (lib/vault.ts),
 *             which is why the people who run the site can't read those.
 *
 * Works in the browser and in Node 22 (both have WebCrypto).
 */

// No 0/O, 1/I/L, 2/Z, 5/S, 8/B or U/V pairs: each symbol is hard to mistake
// for another when written by hand. 27 symbols, 28 characters, 133 bits.
const ALPHABET = "23456789ACDEFGHJKMNPQRTVWXY";
const GROUPS = 7;
const GROUP_SIZE = 4;
const LENGTH = GROUPS * GROUP_SIZE;
const SALT = "scriptureid.recovery.v1";

// What people write instead of the digit that looks the same.
const MISREAD: Record<string, string> = { Z: "2", S: "5", B: "8" };

/** A new key, grouped for reading aloud: "7KQM-4XTA-…". */
export function newRecoveryKey(): string {
  const out: string[] = [];
  // Reject bytes past the largest multiple of 27, so every symbol is equally likely.
  const limit = 256 - (256 % ALPHABET.length);
  while (out.length < LENGTH) {
    for (const b of globalThis.crypto.getRandomValues(new Uint8Array(LENGTH * 2))) {
      if (b < limit && out.length < LENGTH) out.push(ALPHABET[b % ALPHABET.length]);
    }
  }
  return formatRecoveryKey(out.join(""));
}

export function formatRecoveryKey(key: string): string {
  return (key.match(new RegExp(`.{1,${GROUP_SIZE}}`, "g")) ?? []).join("-");
}

/** What someone typed, as the 28 characters of a key, or null if it can't be one. */
export function normalizeRecoveryKey(typed: unknown): string | null {
  if (typeof typed !== "string" || typed.length > 200) return null;
  const s = Array.from(typed.normalize("NFKC").toUpperCase().replace(/[^A-Z0-9]/g, ""))
    .map((c) => MISREAD[c] ?? c)
    .join("");
  if (s.length !== LENGTH) return null;
  return Array.from(s).every((c) => ALPHABET.includes(c)) ? s : null;
}

const utf8 = (s: string) => new TextEncoder().encode(s);

async function derive(key: string, info: string): Promise<Uint8Array> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error("This browser can't make a recovery key. Please update it, or use another browser.");
  const base = await subtle.importKey("raw", utf8(key), "HKDF", false, ["deriveBits"]);
  const bits = await subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: utf8(SALT), info: utf8(info) }, base, 256);
  return new Uint8Array(bits);
}

const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");

/** The value the server may see: 64 hex characters. Null for something that isn't a key. */
export async function recoveryProof(typed: string): Promise<string | null> {
  const key = normalizeRecoveryKey(typed);
  return key ? hex(await derive(key, "account-recovery-proof")) : null;
}

/** The raw bytes of the key that wraps the vault key. Never send this anywhere. */
export async function recoveryLockBytes(typed: string): Promise<Uint8Array | null> {
  const key = normalizeRecoveryKey(typed);
  return key ? derive(key, "sync-lock") : null;
}

export function isRecoveryProof(v: unknown): v is string {
  return typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
}
