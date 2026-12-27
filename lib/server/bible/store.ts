import "server-only";

import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { brotliDecompress, brotliDecompressSync } from "node:zlib";
import manifestJson from "@/data/bibles/manifest.json";
import gridJson from "@/data/bibles/grid.json";
import namesJson from "@/data/bibles/book-names.json";
import { canon, getBook } from "@/data/bible/canon";
import type { BundledId } from "@/data/bible/translations";
import type { BookFile } from "@/lib/bible-text";

/* ──────────────────────────────────────────────────────────────────
   The Bible files on disk — server only.

   One small compressed file per book per Bible (data/bibles). A file is
   read when somebody asks for it and the last few megabytes stay in
   memory, so 40 whole Bibles cost no more to hold than one.
────────────────────────────────────────────────────────────────── */

const inflate = promisify(brotliDecompress);
// BIBLE_DATA_DIR lets a host keep the files somewhere else.
const ROOT = () => process.env.BIBLE_DATA_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "bibles");

type Entry = { value: unknown; bytes: number };
const LIMIT = Math.max(4, Number(process.env.BIBLE_CACHE_MB) || 24) * 1024 * 1024;
const kept = new Map<string, Entry>();
let held = 0;

function keep(key: string, value: unknown, bytes: number) {
  const old = kept.get(key);
  if (old) held -= old.bytes;
  kept.delete(key);
  kept.set(key, { value, bytes });
  held += bytes;
  for (const [k, e] of kept) {
    if (held <= LIMIT || k === key) break;
    kept.delete(k);
    held -= e.bytes;
  }
}
function look(key: string): unknown {
  const e = kept.get(key);
  if (!e) return undefined;
  kept.delete(key); // most recently used goes last
  kept.set(key, e);
  return e.value;
}
/** For tests and the health page. */
export const storeStats = () => ({ files: kept.size, bytes: held, limit: LIMIT });

const loading = new Map<string, Promise<unknown>>();
/** Parsed text takes about two and a half times the room of its JSON. */
const weigh = (json: string) => json.length * 2.5;

/** A file under data/bibles, by its name without the ending. */
export async function readData<T>(name: string, opts: { keep?: boolean } = {}): Promise<T> {
  const hit = look(name);
  if (hit) return hit as T;
  const busy = loading.get(name);
  if (busy) return busy as Promise<T>;
  const job = (async () => {
    const json = (await inflate(await readFile(path.join(ROOT(), `${name}.json.br`)))).toString("utf8");
    const value = JSON.parse(json) as T;
    if (opts.keep !== false) keep(name, value, weigh(json));
    return value;
  })();
  loading.set(name, job);
  try {
    return await job;
  } finally {
    loading.delete(name);
  }
}

/** One book of one Bible. */
export function bookFile(id: BundledId, bookId: string, opts?: { keep?: boolean }): Promise<BookFile> {
  return readData<BookFile>(`${id}/${bookId}`, opts);
}

/** The same, for the few places that cannot wait (a page's metadata, a card drawn while rendering). */
export function bookFileSync(id: BundledId, bookId: string): BookFile {
  const name = `${id}/${bookId}`;
  const hit = look(name);
  if (hit) return hit as BookFile;
  const json = brotliDecompressSync(readFileSync(path.join(ROOT(), `${name}.json.br`))).toString("utf8");
  const value = JSON.parse(json) as BookFile;
  keep(name, value, weigh(json));
  return value;
}

export type ManifestEntry = {
  books: number;
  chapters: number;
  verses: number;
  joined: string[];
  absent: string[];
  extras: number;
  outsideThe66: number;
  mended: string[];
  features: { paragraphs: boolean; headings: boolean; footnotes: boolean; wordsOfJesus: boolean; poetry: boolean };
  source: { repo: string; commit: string; path: string; sha256: string; second?: { repo: string; commit: string; path: string } };
  sha256: string;
  bytes: number;
};
export const manifest = manifestJson as unknown as Record<BundledId, ManifestEntry>;

/** Changes when the words of a Bible change. */
export const bibleHash = (id: BundledId) => manifest[id].sha256.slice(0, 12);

/** Verses in each chapter, in English numbering. */
export const grid = gridJson as Record<string, number[]>;
export const versesIn = (bookId: string, chapter: number) => grid[bookId]?.[chapter - 1] ?? 0;

/* ── a verse as one number: Genesis 1:1 is 0 ───────────────────────── */
const ordered = canon.slice().sort((a, b) => a.order - b.order);
const starts: { book: string; chapter: number; at: number }[] = [];
const startOf = new Map<string, number>();
{
  let at = 0;
  for (const b of ordered) {
    grid[b.id].forEach((n, i) => {
      starts.push({ book: b.id, chapter: i + 1, at });
      startOf.set(`${b.id}:${i + 1}`, at);
      at += n;
    });
  }
}
export function placeOf(book: string, chapter: number, verse: number): number | null {
  const s = startOf.get(`${book}:${chapter}`);
  return s === undefined || verse < 1 || verse > versesIn(book, chapter) ? null : s + verse - 1;
}
export function atPlace(n: number): { book: string; chapter: number; verse: number } {
  let lo = 0, hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid].at <= n) lo = mid;
    else hi = mid - 1;
  }
  return { book: starts[lo].book, chapter: starts[lo].chapter, verse: n - starts[lo].at + 1 };
}

/* ── book names ────────────────────────────────────────────────────── */
export const localNames = namesJson as Partial<Record<BundledId, string[]>>;
/** A book's name as this Bible prints it; English where we hold no other. */
export function bookName(id: string, bookId: string): string {
  const b = getBook(bookId);
  return localNames[id as BundledId]?.[(b?.order ?? 0) - 1] ?? b?.name ?? bookId;
}
export { ordered as booksInOrder };
