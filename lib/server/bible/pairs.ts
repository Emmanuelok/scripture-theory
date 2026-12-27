import "server-only";

import { translations, type BundledId } from "@/data/bible/translations";
import { chapterCount, chapterRows } from "@/lib/bible-text";
import { pairsIn, PlacesBuilder, wordsOf, type Mark, type Pair, type Places } from "@/lib/word-pairs";
import { bookFile, booksInOrder, placeOf } from "./store";

/* ──────────────────────────────────────────────────────────────────
   Word pairs between two of the Bibles we hold — server only.

   The places of every word of a Bible are gathered when it is first asked
   for (about half a second) and the few used last are kept.
────────────────────────────────────────────────────────────────── */

const LIMIT = Math.max(12, Number(process.env.BIBLE_PAIRS_MB) || 60) * 1024 * 1024;
const kept = new Map<BundledId, Places>();
const building = new Map<BundledId, Promise<Places>>();

export async function placesOf(id: BundledId): Promise<Places> {
  const hit = kept.get(id);
  if (hit) {
    kept.delete(id);
    kept.set(id, hit);
    return hit;
  }
  const busy = building.get(id);
  if (busy) return busy;
  const job = (async () => {
    const b = new PlacesBuilder(translations[id].script);
    let last = 0;
    for (const book of booksInOrder) {
      const file = await bookFile(id, book.id, { keep: false });
      for (let c = 1; c <= chapterCount(file); c++) for (const r of chapterRows(file, c)) {
        const at = placeOf(book.id, c, r.v);
        if (at === null) continue;
        last = at;
        b.add(at, r.t);
      }
    }
    const made = b.done(last + 1);
    kept.set(id, made);
    let all = [...kept.values()].reduce((n, x) => n + x.bytes, 0);
    for (const [k, x] of kept) {
      if (all <= LIMIT || k === id || kept.size <= 2) break;
      kept.delete(k);
      all -= x.bytes;
    }
    return made;
  })();
  building.set(id, job);
  try {
    return await job;
  } finally {
    building.delete(id);
  }
}

export type PairedVerse = { v: number; a: Mark[]; b: Mark[]; pairs: Pair[] };

/** For each verse of a chapter both Bibles print: where its words stand and which go together. */
export async function pairedChapter(book: string, chapter: number, one: BundledId, two: BundledId, from: number, to: number): Promise<PairedVerse[]> {
  const [A, B, fa, fb] = await Promise.all([placesOf(one), placesOf(two), bookFile(one, book), bookFile(two, book)]);
  const other = new Map(chapterRows(fb, chapter).map((r) => [r.v, r]));
  const out: PairedVerse[] = [];
  for (const r of chapterRows(fa, chapter)) {
    const s = other.get(r.v);
    if (r.v < from || r.v > to || !s) continue;
    const a = wordsOf(r.t, translations[one].script), b = wordsOf(s.t, translations[two].script);
    out.push({ v: r.v, a, b, pairs: pairsIn(a, b, A, B) });
  }
  return out;
}
