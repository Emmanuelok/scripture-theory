"use client";

import { bibleForLanguage, bundledTranslations, isBundled, type BundledId } from "@/data/bible/translations";
import { chosenTranslation } from "@/lib/bible-reading";
import { slotKey } from "@/lib/slots";

/** Two Tongues, kept on this device: the two Bibles, who reads aloud, and the words you now share. */
export type SharedWord = { a: string; b: string; home: BundledId; other: BundledId; ref: string };
export type Table = { home: BundledId | null; other: BundledId; who: string; words: SharedWord[]; read: string[] };

const KEY = "scripture-theory-two-tongues";
const held = (x: unknown): x is BundledId => typeof x === "string" && isBundled(x as never);

export function loadTable(): Table {
  const mine = chosenTranslation(bundledTranslations);
  const first: Table = { home: null, other: "BSB", who: "", words: [], read: [] };
  // Someone whose phone speaks another language most likely grew up with it.
  const theirs = (navigator.languages ?? [navigator.language]).map((l) => bibleForLanguage(l)).find((id) => id !== "BSB");
  if (theirs) first.home = theirs;
  if (held(mine) && mine !== first.home) first.other = mine;
  try {
    const s = JSON.parse(localStorage.getItem(slotKey(KEY)) ?? "{}") as Partial<Table>;
    return {
      home: held(s.home) ? s.home : first.home,
      other: held(s.other) ? s.other : first.other,
      who: typeof s.who === "string" ? s.who.slice(0, 40) : "",
      words: Array.isArray(s.words) ? s.words.filter((w) => w && held(w.home) && held(w.other)).slice(0, 400) : [],
      read: Array.isArray(s.read) ? s.read.filter((x) => typeof x === "string").slice(0, 200) : [],
    };
  } catch {
    return first;
  }
}
export function saveTable(t: Table) {
  try {
    localStorage.setItem(slotKey(KEY), JSON.stringify(t));
  } catch {}
}
export const sameWord = (x: SharedWord, y: SharedWord) => x.a === y.a && x.b === y.b && x.home === y.home && x.other === y.other;
