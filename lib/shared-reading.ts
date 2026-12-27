import { getBook } from "@/data/bible/canon";

/* ──────────────────────────────────────────────────────────────────
   Every tongue at once: one person leads a passage, and every phone in the
   room follows in its own language. This file is what both ends agree on.
────────────────────────────────────────────────────────────────── */

/** gather: before it starts · read: the leader reads · all: everyone aloud, each in their own tongue · still: silence */
export type Mode = "gather" | "read" | "all" | "still";
/** b book, c chapter, f first verse, t last verse, v the verse now, m mode */
export type Place = { b: string; c: number; f: number; t: number; v: number; m: Mode };
export type Seen = { place: Place; turn: number };
/** How many phones follow in each Bible. Counted from open connections, never kept. */
export type People = { phones: number; bibles: { id: string; n: number }[] };

/** Easy to read out across a room: no O or 0, no I, L or 1, no S or 5, no Z, no B. */
export const CODE_LETTERS = "2346789ACDEFGHJKMNPQRTVWXY";
const MISREAD: Record<string, string> = { Z: "2", B: "8" };

export function readCode(typed: unknown): string | null {
  if (typeof typed !== "string" || typed.length > 40) return null;
  const s = [...typed.normalize("NFKC").toUpperCase().replace(/[^A-Z0-9]/g, "")].map((c) => MISREAD[c] ?? c).join("");
  return s.length === 5 && [...s].every((c) => CODE_LETTERS.includes(c)) ? s : null;
}

const whole = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x) && x >= 1 && x <= 200;

export function readPlace(x: unknown): Place | null {
  if (!x || typeof x !== "object") return null;
  const { b, c, f, t, v, m } = x as Record<string, unknown>;
  const book = typeof b === "string" ? getBook(b) : undefined;
  if (!book || !whole(c) || c > book.chapters || !whole(f) || !whole(t) || !whole(v) || f > v || v > t) return null;
  if (m !== "gather" && m !== "read" && m !== "all" && m !== "still") return null;
  return { b: book.id, c, f, t, v, m };
}
