/** Invitation codes: ten characters, easy to read aloud and to type on a phone. */

export const INVITE_ALPHABET = "23456789ACDEFGHJKMNPQRTVWXY";
const MISREAD: Record<string, string> = { Z: "2", S: "5", B: "8" };

export function normalizeInviteCode(typed: unknown): string | null {
  if (typeof typed !== "string" || typed.length > 60) return null;
  const s = Array.from(typed.normalize("NFKC").toUpperCase().replace(/[^A-Z0-9]/g, ""))
    .map((c) => MISREAD[c] ?? c)
    .join("");
  return s.length === 10 && Array.from(s).every((c) => INVITE_ALPHABET.includes(c)) ? s : null;
}

/** "7KQM4-XTAPR" */
export function formatInviteCode(code: string): string {
  return `${code.slice(0, 5)}-${code.slice(5)}`;
}
