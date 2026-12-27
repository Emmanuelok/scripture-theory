import "server-only";

import { getBook } from "@/data/bible/canon";
import { isBundled, translations, type BundledId } from "@/data/bible/translations";
import { chapterCount, chapterRows } from "@/lib/bible-text";
import { formatReference } from "@/lib/reference";
import { buildStore, remember, type Store } from "@/lib/remember";
import { atPlace, bookFile, booksInOrder, versesIn } from "./store";

/* The English Bibles as numbers, for a verse half remembered (lib/remember.ts). Built once, when first asked for: about 12 MB. */

const ENGLISH: BundledId[] = ["BSB", "WEB", "KJV", "ASV", "YLT", "DARBY", "DRA"];
let kept: Promise<Store> | null = null;

async function versesOf(id: BundledId): Promise<string[]> {
  const out: string[] = [];
  for (const b of booksInOrder) {
    const file = await bookFile(id, b.id, { keep: false }), held = chapterCount(file);
    for (let c = 1; c <= (getBook(b.id)?.chapters ?? held); c++) {
      const row: string[] = Array(versesIn(b.id, c)).fill("");
      if (c <= held) for (const r of chapterRows(file, c)) if (r.v >= 1 && r.v <= row.length) row[r.v - 1] = r.t;
      out.push(...row);
    }
  }
  return out;
}
export function warm() {
  return (kept ??= (async () => {
    const texts: { id: string; verses: string[] }[] = [];
    for (const id of ENGLISH) texts.push({ id, verses: await versesOf(id) });
    // the words as printed are read again from their files; only the numbers stay
    return buildStore(texts);
  })().catch((e) => { kept = null; throw e; }));
}

export type Remembered = { book: string; bookName: string; chapter: number; verse: number; reference: string; bible: string; bibleName: string; text: string; own: string | null; share: number };
/** The verses the words most likely come from, in the wording they were remembered from, and in the reader's own Bible beside it. */
export async function rememberVerse(typed: string, own: string | null, most = 5): Promise<Remembered[]> {
  const store = await warm(), { guesses } = remember(store, typed, most);
  const wordsAt = async (id: BundledId, book: string, c: number, v: number) => { const f = await bookFile(id, book); return c <= chapterCount(f) ? chapterRows(f, c).find((r) => r.v === v)?.t ?? null : null; };
  return Promise.all(guesses.map(async (g) => {
    const at = atPlace(g.verse), id = store.bibles[g.bible] as BundledId, name = getBook(at.book)?.name ?? at.book;
    return {
      book: at.book, bookName: name, chapter: at.chapter, verse: at.verse, reference: formatReference(name, { chapter: at.chapter, verse: at.verse }),
      bible: id, bibleName: translations[id].name, text: (await wordsAt(id, at.book, at.chapter, at.verse)) ?? "",
      own: own && own !== id && isBundled(own) ? await wordsAt(own, at.book, at.chapter, at.verse) : null, share: Math.round(g.share * 100) / 100,
    };
  }));
}
