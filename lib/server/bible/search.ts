import "server-only";

import {
  bundledTranslations, translations, DEFAULT_TRANSLATION, isBundled, type BundledId,
} from "@/data/bible/translations";
import { chapterCount, chapterRows } from "@/lib/bible-text";
import { IndexBuilder, searchBible, type BibleSearchOptions, type BibleSearchResult, type SearchIndex } from "@/lib/bible-search";
import { bookFile, bookName, booksInOrder } from "./store";

/* ──────────────────────────────────────────────────────────────────
   Search over every Bible held — server only.

   An index is built the first time a version is searched (a third of a
   second) and kept while there is room. Four or five versions fit in the
   default 48 MB; the least used goes first.
────────────────────────────────────────────────────────────────── */

const LIMIT = Math.max(12, Number(process.env.BIBLE_SEARCH_MB) || 48) * 1024 * 1024;
const kept = new Map<BundledId, SearchIndex>();
const building = new Map<BundledId, Promise<SearchIndex>>();

/** In English "doesn't" is one word; in French and many African languages the mark ends one. */
const splits = (id: BundledId) => translations[id].language !== "English";

export async function indexFor(id: BundledId): Promise<SearchIndex> {
  const hit = kept.get(id);
  if (hit) {
    kept.delete(id);
    kept.set(id, hit);
    return hit;
  }
  const busy = building.get(id);
  if (busy) return busy;
  const job = (async () => {
    const b = new IndexBuilder(splits(id));
    for (const book of booksInOrder) {
      const file = await bookFile(id, book.id, { keep: false });
      b.book(book.id, bookName(id, book.id), book.testament);
      for (let c = 1; c <= chapterCount(file); c++) for (const r of chapterRows(file, c)) b.add(c, r.v, r.t);
    }
    const index = b.done();
    kept.set(id, index);
    let all = [...kept.values()].reduce((n, x) => n + x.bytes, 0);
    for (const [k, x] of kept) {
      if (all <= LIMIT || k === id) break;
      kept.delete(k);
      all -= x.bytes;
    }
    return index;
  })();
  building.set(id, job);
  try {
    return await job;
  } finally {
    building.delete(id);
  }
}
export const searchStats = () => ({ versions: [...kept.keys()], bytes: [...kept.values()].reduce((n, x) => n + x.bytes, 0), limit: LIMIT });

/** The Bible to search when none is named: one in the script the words are typed in. */
export function versionForQuery(q: string): BundledId {
  if (/[پچژگ]/.test(q)) return "PCB";
  const of: [RegExp, BundledId][] = [
    [/\p{Script=Arabic}/u, "SVD"], [/\p{Script=Han}/u, "CUV"], [/\p{Script=Cyrillic}/u, "SYNODAL"],
    [/\p{Script=Devanagari}/u, "HCV"], [/\p{Script=Bengali}/u, "BENGALI"], [/\p{Script=Tamil}/u, "TAMIL"],
    [/\p{Script=Greek}/u, "VAMVAS"], [/\p{Script=Gurmukhi}/u, "IRVPAN"],
    [/\p{Script=Telugu}/u, "IRVTEL"], [/\p{Script=Oriya}/u, "IRVORI"],
  ];
  return of.find(([re]) => re.test(q))?.[1] ?? (DEFAULT_TRANSLATION as BundledId);
}

export function searchable(id: string | null | undefined): id is BundledId {
  return Boolean(id && isBundled(id) && bundledTranslations.includes(id));
}

export type VersionSearch = BibleSearchResult & { translation: BundledId };

export async function searchVersion(id: BundledId, q: string, opts: BibleSearchOptions = {}): Promise<VersionSearch> {
  const r = searchBible(await indexFor(id), q, opts);
  // 神愛世人 typed in traditional characters finds nothing in the simplified text: look in the other
  if (id === "CUV" && r.totalAll === 0 && /\p{Script=Han}/u.test(q)) {
    const t = searchBible(await indexFor("CUVT"), q, opts);
    if (t.totalAll) return { translation: "CUVT", ...t };
  }
  return { translation: id, ...r };
}
