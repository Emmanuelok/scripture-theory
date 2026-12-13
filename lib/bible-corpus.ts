import "server-only";

import corpusJson from "@/data/bible/web-corpus.json";
import type { ChapterText } from "@/data/bible/seed";
import type { TranslationId } from "@/data/bible/translations";
import { ingested } from "@/data/bible/text";
import { getBook } from "@/data/bible/canon";
import { getChapter } from "@/lib/bible";
import { buildIndex, type Corpus, type SearchIndex } from "@/lib/bible-search";

/* ──────────────────────────────────────────────────────────────────
   The local WEB corpus — server only.

   The complete World English Bible ships with the app (4 MB of JSON,
   never sent to the browser). It gives us two things the platform
   lacked:

     1. the default translation renders from disk — no upstream call,
        no failure mode, no latency;
     2. the whole Bible is searchable (see /api/bible/search).

   Other translations still load on demand through lib/bible.ts.
────────────────────────────────────────────────────────────────── */

const corpus = corpusJson as unknown as Corpus;

export function webCorpus(): Corpus {
  return corpus;
}

let index: SearchIndex | null = null;

/** The normalised search index — built on first use, then kept warm. */
export function webIndex(): SearchIndex {
  if (!index) index = buildIndex(corpus);
  return index;
}

/** A chapter of the WEB straight from the corpus, or undefined if absent. */
export function webChapter(bookId: string, chapter: number): ChapterText | undefined {
  const rows = corpus[bookId]?.[chapter - 1];
  if (!rows) return undefined;
  const verses = rows.map((t, i) => ({ v: i + 1, t })).filter((v) => v.t);
  if (verses.length === 0) return undefined;
  return { book: bookId, chapter, translation: "WEB", verses };
}

export function webVerse(bookId: string, chapter: number, verse: number): string | undefined {
  const t = corpus[bookId]?.[chapter - 1]?.[verse - 1];
  return t || undefined;
}

/**
 * Chapter lookup for server code. The WEB comes from the local corpus
 * (a freshly ingested catalog still wins, if one has been generated);
 * every other translation falls through to the runtime loader.
 */
export async function getChapterServer(
  bookId: string,
  chapter: number,
  translation: TranslationId = "WEB",
): Promise<ChapterText | undefined> {
  if (translation === "WEB") {
    const fresh = ingested.WEB?.[bookId]?.[chapter];
    if (fresh) return fresh;
    const book = getBook(bookId);
    if (book && chapter >= 1 && chapter <= book.chapters) {
      const local = webChapter(bookId, chapter);
      if (local) return local;
    }
  }
  return getChapter(bookId, chapter, translation);
}
