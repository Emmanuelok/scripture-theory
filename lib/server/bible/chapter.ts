import "server-only";

import { getBook } from "@/data/bible/canon";
import type { ChapterText, Verse } from "@/data/bible/seed";
import {
  isBundled, translations, translationOrder, type BundledId, type TranslationId,
} from "@/data/bible/translations";
import { chapterBlocks, chapterRows, chapterTitle, versePlace, type Block, type BookFile, type VerseRow } from "@/lib/bible-text";
import { fetchChapterFromApi, isRuntimeFetchable } from "@/lib/bible-fetch";
import { booksInOrder, bookFile, bookFileSync, bookName, manifest, readData, versesIn } from "./store";

/* ── a chapter as verses ───────────────────────────────────────────── */

const asVerse = (r: VerseRow): Verse => ({ v: r.v, t: r.t, ...(r.to ? { to: r.to } : {}), ...(r.n ? { n: r.n } : {}) });

const real = (bookId: string, chapter: number) => {
  const b = getBook(bookId);
  return Boolean(b && Number.isInteger(chapter) && chapter >= 1 && chapter <= b.chapters);
};

/** A chapter of any Bible a reader can choose. Undefined when it cannot be had just now. */
export async function readChapter(bookId: string, chapter: number, translation: TranslationId): Promise<ChapterText | undefined> {
  if (!real(bookId, chapter)) return undefined;
  if (isBundled(translation)) {
    const verses = chapterRows(await bookFile(translation, bookId), chapter).map(asVerse);
    return verses.length ? { book: bookId, chapter, translation, verses } : undefined;
  }
  if (!isRuntimeFetchable(translation)) return undefined;
  return (await fetchChapterFromApi(translation, bookId, chapter)) ?? undefined;
}

/** A held chapter without waiting. */
export function readChapterSync(bookId: string, chapter: number, id: BundledId): ChapterText | undefined {
  if (!real(bookId, chapter)) return undefined;
  const verses = chapterRows(bookFileSync(id, bookId), chapter).map(asVerse);
  return verses.length ? { book: bookId, chapter, translation: id, verses } : undefined;
}

/* ── why a number has no words ─────────────────────────────────────── */

export type Gap =
  /** printed together with an earlier verse */
  | { kind: "joined"; with: number }
  /** printed at another place in this edition */
  | { kind: "elsewhere"; chapter: number; verse: number }
  /** this edition leaves the verse out (most often because the oldest copies do not have it) */
  | { kind: "absent" };

function gapAt(file: BookFile, chapter: number, verse: number): Gap {
  const at = versePlace(file, chapter, verse);
  if (!at) return { kind: "absent" };
  return at.chapter === chapter && file.j?.[chapter]?.some(([a]) => a === at.verse)
    ? { kind: "joined", with: at.verse }
    : { kind: "elsewhere", chapter: at.chapter, verse: at.verse };
}

/* ── who is speaking ───────────────────────────────────────────────── */

type Speakers = { names: string[]; books: Record<string, Record<string, Record<string, number[]>>> };

/** Verse → the voices heard in it. From Glyssen (SIL and Faith Comes By Hearing). */
export async function speakersIn(bookId: string, chapter: number): Promise<Record<number, string[]>> {
  const all = await readData<Speakers>("study/speakers");
  const rows = all.books[bookId]?.[chapter] ?? {};
  return Object.fromEntries(Object.entries(rows).map(([v, ids]) => [v, ids.map((i) => all.names[i])]));
}

/* ── a chapter as a page ───────────────────────────────────────────── */

export type RichChapter = {
  book: string;
  /** the book's name as this Bible prints it */
  bookName: string;
  chapter: number;
  translation: TranslationId;
  title?: string;
  blocks: Block[];
  verses: Verse[];
  /** verses of the English numbering that have no words here, and why */
  gaps: Record<number, Gap>;
  /** verses this edition has and the English numbering has not */
  extras: { own: string; after: number; text: string }[];
  speakers: Record<number, string[]>;
  features: { paragraphs: boolean; headings: boolean; footnotes: boolean; wordsOfJesus: boolean; poetry: boolean };
  previous: { book: string; chapter: number } | null;
  next: { book: string; chapter: number } | null;
};

export function neighbours(bookId: string, chapter: number): Pick<RichChapter, "previous" | "next"> {
  const i = booksInOrder.findIndex((b) => b.id === bookId);
  const b = booksInOrder[i];
  return {
    previous: chapter > 1 ? { book: bookId, chapter: chapter - 1 } : i > 0 ? { book: booksInOrder[i - 1].id, chapter: booksInOrder[i - 1].chapters } : null,
    next: chapter < b.chapters ? { book: bookId, chapter: chapter + 1 } : i < booksInOrder.length - 1 ? { book: booksInOrder[i + 1].id, chapter: 1 } : null,
  };
}

const PLAIN = { paragraphs: false, headings: false, footnotes: false, wordsOfJesus: false, poetry: false };

export async function richChapter(bookId: string, chapter: number, translation: TranslationId): Promise<RichChapter | undefined> {
  if (!real(bookId, chapter)) return undefined;
  const speakers = await speakersIn(bookId, chapter);
  if (!isBundled(translation)) {
    const text = await readChapter(bookId, chapter, translation);
    if (!text) return undefined;
    return {
      book: bookId, bookName: bookName(translation, bookId), chapter, translation,
      blocks: text.verses.map((r): Block => ["p", [r.v, r.t]]), verses: text.verses,
      gaps: {}, extras: [], speakers, features: PLAIN, ...neighbours(bookId, chapter),
    };
  }
  const file = await bookFile(translation, bookId);
  const rows = chapterRows(file, chapter);
  if (!rows.length) return undefined;
  const has = new Set(rows.map((r) => r.v));
  const gaps: Record<number, Gap> = {};
  for (let v = 1; v <= versesIn(bookId, chapter); v++) if (!has.has(v)) gaps[v] = gapAt(file, chapter, v);
  return {
    book: bookId,
    bookName: bookName(translation, bookId),
    chapter,
    translation,
    title: chapterTitle(file, chapter),
    blocks: chapterBlocks(file, chapter),
    verses: rows.map(asVerse),
    gaps,
    extras: (file.x?.[chapter] ?? []).map(([own, after, text]) => ({ own, after, text })),
    speakers,
    features: manifest[translation].features,
    ...neighbours(bookId, chapter),
  };
}

/* ── Bibles side by side ───────────────────────────────────────────── */

export type Cell = { t: string; to?: number; n?: string } | { gap: Gap };
export type ParallelRow = { v: number; cells: (Cell | null)[] };
export type Parallel = {
  book: string;
  chapter: number;
  versions: TranslationId[];
  titles: (string | undefined)[];
  rows: ParallelRow[];
  /** versions that could not be read just now */
  unavailable: TranslationId[];
};

export const MAX_PARALLEL = 6;

/**
 * The same verses of several Bibles, one row for each verse. A Bible that has
 * no words at a number says why in that cell; it is never moved up or down to
 * fill the space.
 */
export async function parallelChapter(
  bookId: string, chapter: number, versions: TranslationId[], range?: { from: number; to: number },
): Promise<Parallel | undefined> {
  if (!real(bookId, chapter)) return undefined;
  const ids = [...new Set(versions)].slice(0, MAX_PARALLEL);
  const texts = await Promise.all(ids.map((id) => readChapter(bookId, chapter, id)));
  const files = await Promise.all(ids.map((id) => (isBundled(id) ? bookFile(id, bookId) : null)));
  const maps = texts.map((t) => new Map(t?.verses.map((r) => [r.v, r]) ?? []));
  const last = Math.max(versesIn(bookId, chapter), ...maps.flatMap((m) => [...m.keys()]));
  const rows: ParallelRow[] = [];
  for (let v = Math.max(1, range?.from ?? 1); v <= Math.min(last, range?.to ?? last); v++) {
    const cells = ids.map((_, i): Cell | null => {
      const r = maps[i].get(v);
      if (r) return { t: r.t, ...(r.to ? { to: r.to } : {}), ...(r.n ? { n: r.n } : {}) };
      const file = files[i];
      return file ? { gap: gapAt(file, chapter, v) } : texts[i] ? { gap: { kind: "absent" } } : null;
    });
    if (cells.some((c) => c && "t" in c)) rows.push({ v, cells });
  }
  return {
    book: bookId, chapter, versions: ids,
    titles: files.map((f) => (f ? chapterTitle(f, chapter) : undefined)),
    rows,
    unavailable: ids.filter((_, i) => !texts[i]),
  };
}

/* ── one verse in every Bible held ─────────────────────────────────── */

export type VerseIn = {
  id: BundledId;
  t: string;
  n?: string;
  to?: number;
  /** the verse these words stand under, when a gap sent us there */
  from?: { chapter: number; verse: number };
  gap?: Gap;
};

export async function verseInEveryBible(bookId: string, chapter: number, verse: number, only?: BundledId[]): Promise<VerseIn[]> {
  const ids = only ?? translationOrder.filter(isBundled);
  const out: VerseIn[] = [];
  // a few at a time, and not kept: forty copies of one book would push everything else out of memory
  for (let i = 0; i < ids.length; i += 6) {
    out.push(...(await Promise.all(ids.slice(i, i + 6).map(async (id): Promise<VerseIn> => {
      const file = await bookFile(id, bookId, { keep: false });
      const find = (c: number, v: number) => chapterRows(file, c).find((r) => r.v === v);
      const hit = find(chapter, verse);
      if (hit) return { id, t: hit.t, ...(hit.n ? { n: hit.n } : {}), ...(hit.to ? { to: hit.to } : {}) };
      const gap = gapAt(file, chapter, verse);
      const at = gap.kind === "joined" ? { chapter, verse: gap.with } : gap.kind === "elsewhere" ? { chapter: gap.chapter, verse: gap.verse } : null;
      const there = at && find(at.chapter, at.verse);
      return { id, t: there?.t ?? "", gap, ...(at && there ? { from: at } : {}), ...(there?.n ? { n: there.n } : {}) };
    }))));
  }
  return out;
}

/** What a page needs to name a Bible and thank its makers. */
export function versionLine(id: TranslationId) {
  const t = translations[id];
  return {
    id, name: t.name, nameEn: t.nameEn, abbrev: t.abbrev, language: t.language, languageNative: t.languageNative,
    lang: t.iso, dir: t.dir, year: t.year, publisher: t.publisher, licence: t.licence, attribution: t.attribution, mayKeep: t.mayKeep,
  };
}
