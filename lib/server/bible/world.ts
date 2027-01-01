import "server-only";
import { alignedBooks } from "./aligned";
import { packInfo, readPack } from "./reader-pack";
import { hasNativeEdition, readNativeEdition } from "./native-world";
import { kikongoID, readKikongo } from "./kikongo";
import { khmerID, readKhmer } from "./khmer";
import { canon } from "@/data/bible/canon";
import { type WorldEdition } from "@/lib/bible-catalogue";

export type Run = string | { text: string; wordsOfJesus?: boolean; poem?: number }
  | { heading: string } | { noteId: number } | { lineBreak: true };
export type Block = { type: "line_break" } |
  { type: "heading" | "hebrew_subtitle"; content: Run[] } |
  { type: "verse"; number: number; through?: number; content: Run[] };
export type TextChapter = {
  number: number;
  pages?: { first: number; last: number; parts?: { url: string; first: number; last: number }[] };
  content: Block[];
  footnotes?: { noteId: number; text: string }[];
};
export type BookChoice = { id: string; name: string; chapters: number[] };
type IndexedBook = BookChoice & { text?: Map<number, TextChapter> };
type AoBook = {
  id: string; name: string; commonName?: string; totalNumberOfVerses: number;
  firstChapterNumber: number; lastChapterNumber: number; numberOfChapters: number;
};
type PlainBook = {
  name: string;
  chapters: { chapter: number; verses: { verse: number; text: string }[] }[];
};

const ao = "https://bible.helloao.org/api";
const scroll = "https://raw.githubusercontent.com/scrollmapper/bible_databases/59b18c5af5845728c275d5b7178ad0d024172b1f/formats/json";
const english = "https://raw.githubusercontent.com/coreyhaines31/scholion-bible/7b6fc940a57aab796975ed8d177a9ddfa0f8cc6a/data/packs";
const historical = "https://raw.githubusercontent.com/public-domain-bibles/english/82720dcc1cde98dcd436767cc108b90b4c624beb";

// Only the server talks to the text distributors. No visitor details,
// upstream links, arbitrary URLs or HTML are passed through. Bound both the
// cache and in-flight downloads, including the larger single-file editions.
type CacheEntry = { value: unknown; expires: number; size: number };
const cache = new Map<string, CacheEntry>();
const pending = new Map<string, Promise<unknown>>();
let used = 0;
const MB = 1 << 20;
async function get<T>(url: string, parse: (raw: string) => T, max = 2 * MB): Promise<T> {
  const hit = cache.get(url);
  if (hit && hit.expires > Date.now()) {
    cache.delete(url);
    cache.set(url, hit);
    return hit.value as T;
  }
  if (pending.has(url)) return pending.get(url) as Promise<T>;
  if (pending.size >= 32 || (max > 2 * MB && [...pending.keys()].filter(k => k.endsWith("/complete.json") || !k.startsWith(ao)).length >= 4)) {
    throw Error("Reader busy");
  }
  const operation = async () => {
    const response = await fetch(url, {
      redirect: "error", signal: AbortSignal.timeout(max > 2 * MB ? 30000 : 9000), cache: "no-store",
    });
    if (!response.ok || !response.body || Number(response.headers.get("content-length")) > max) throw Error("Missing text");
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let raw = "", size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > max) {
        await reader.cancel();
        throw Error("Edition too large");
      }
      raw += decoder.decode(value, { stream: true });
    }
    const result = parse(raw + decoder.decode());
    const old = cache.get(url);
    if (old) { used -= old.size; cache.delete(url); }
    if (size > 32 * MB) return result;
    cache.set(url, { value: result, expires: Date.now() + 6 * 3600000, size });
    used += size;
    for (const [k, item] of cache) {
      if (used <= 32 * MB && cache.size <= 400) break;
      used -= item.size;
      cache.delete(k);
    }
    return result;
  };
  const task = operation();
  pending.set(url, task);
  try { return await task; } finally { pending.delete(url); }
}

function readable(ch: TextChapter) {
  return ch.content.some(b => b.type === "verse" && b.content.some(s =>
    typeof s === "string" ? s.trim() : "text" in s && s.text.trim()));
}

function indexed(id: string, name: string, chapters: TextChapter[]): IndexedBook {
  const text = new Map<number, TextChapter>();
  for (const ch of chapters) {
    if (!Number.isInteger(ch.number) || ch.number < 1 || !readable(ch)) continue;
    if (text.has(ch.number)) throw Error("Duplicate chapter");
    text.set(ch.number, ch);
  }
  return { id, name: name || id, chapters: [...text.keys()], text };
}

export function plainBooks(rows: PlainBook[]): IndexedBook[] {
  return Object.values(rows).map((book, i) => indexed(String(i + 1), book.name,
    Object.values(book.chapters).map(ch => ({
      number: Number(ch.chapter),
      content: Object.values(ch.verses).map(v => ({ type: "verse" as const, number: Number(v.verse), content: [v.text] })),
    })),
  )).filter(b => b.chapters.length);
}

// These two transcriptions separate books with a range and restart verse
// numbering at each chapter. Reject a malformed range rather than shift text.
export function historicBooks(raw: string): IndexedBook[] {
  const rows: PlainBook[] = [];
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim()) continue;
    if (/^\(\w+ \d+:\d+-/.test(line)) {
      rows.push({ name: canon[rows.length]?.name, chapters: [] });
      continue;
    }
    const m = /^(\d+)\s+(.+)$/.exec(line);
    const book = rows.at(-1);
    if (!m || !book) throw Error("Invalid transcription");
    if (m[1] === "1") book.chapters.push({ chapter: book.chapters.length + 1, verses: [] });
    const chapter = book.chapters.at(-1);
    if (!chapter || Number(m[1]) !== chapter.verses.length + 1) throw Error("Invalid sequence");
    chapter.verses.push({ verse: Number(m[1]), text: m[2] });
  }
  if (rows.length !== canon.length || rows.some((b, i) => b.chapters.length !== canon[i].chapters)) throw Error("Missing chapters");
  return plainBooks(rows);
}

async function index(provider: string, key: string): Promise<IndexedBook[]> {
  if (provider === "sm" || provider === "gb") {
    const url = provider === "gb" ? `https://api.getbible.net/v2/${key}.json` : `${scroll}/${key}.json`;
    return get(url, raw => {
      const bible = JSON.parse(raw);
      if (provider === "gb" && bible.abbreviation !== key) throw Error("Wrong edition");
      return plainBooks(bible.books);
    }, provider === "gb" ? 48 * MB : 24 * MB);
  }
  if (provider === "pd" && ["Bishop", "Coverdale"].includes(key)) {
    return get(`${historical}/${key}.txt`, historicBooks, 10 * MB);
  }
  if (provider === "sc") {
    return get(`${english}/editions/${key}.json`, raw => {
      const file = JSON.parse(raw);
      if (file.id !== key) throw Error("Wrong edition");
      return file.books.map((book: { slug: string; name: string; chapters: number }) => {
        if (!/^[a-z0-9-]+$/.test(book.slug) || !(book.chapters > 0 && book.chapters <= 200)) throw Error("Invalid book");
        return { id: book.slug, name: book.name, chapters: Array.from({ length: book.chapters }, (_, i) => i + 1) };
      });
    });
  }
  if (provider === "nl") {
    const root = "https://raw.githubusercontent.com/BibleNLP/ebible/2bde52b4c2cfd7056cf4ed07c48969647df79744";
    const refs = await get(root + "/metadata/vref.txt", raw => raw.trim().split(/\r?\n/));
    return get(root + "/corpus/" + key + ".txt", raw => alignedBooks(raw, refs), 14 * MB);
  }
  if (provider !== "ao") throw Error("Unknown source");
  const list = await get(`${ao}/${key}/books.json`, raw => {
    const data = JSON.parse(raw);
    if (data.translation.id !== key) throw Error("Wrong edition");
    return (data.books as AoBook[]).filter(b => b.totalNumberOfVerses > 0);
  });
  // Some selections skip whole chapters. In that case build navigation
  // from actual chapter text instead of inventing the numbers in between.
  if (list.some(b => b.lastChapterNumber - b.firstChapterNumber + 1 !== b.numberOfChapters)) {
    return get(`${ao}/${key}/complete.json`, raw => {
      const data = JSON.parse(raw);
      if (data.translation.id !== key) throw Error("Wrong edition");
      return (data.books as (AoBook & { chapters: { chapter: TextChapter }[] })[])
        .map(b => indexed(b.id, b.name, b.chapters.map(c => c.chapter))).filter(b => b.chapters.length);
    }, 32 * MB);
  }
  return list.map(b => {
    if (!/^[A-Za-z0-9]+$/.test(b.id) || !(b.numberOfChapters > 0 && b.numberOfChapters <= 200)) throw Error("Invalid book");
    return {
      id: b.id, name: b.name || b.commonName || b.id,
      chapters: Array.from({ length: b.numberOfChapters }, (_, i) => b.firstChapterNumber + i),
    };
  });
}

export async function readEdition(edition: WorldEdition, book?: string, chapter?: string) {
  if (edition.id === kikongoID) return readKikongo(book, chapter);
  if (edition.id === khmerID) return readKhmer(book, chapter);
  // Preserve existing bookmarks when a complete local source replaces a partial text.
  if (packInfo(edition.id)) return readPack(edition.id, book, chapter);
  if (hasNativeEdition(edition.id)) return readNativeEdition(edition.id, book, chapter);
  const match = /^(ao|gb|sm|pd|nl|sc)-([\w-]+)$/.exec(edition.id);
  if (!match) return null;
  const [, provider, key] = match;
  const entries = await index(provider, key);
  if (!entries.length) throw Error("No books");
  const i = book === undefined ? 0 : entries.findIndex(b => b.id === book);
  if (i < 0) return null;
  const chosen = entries[i];
  const j = chapter === undefined ? 0 : chosen.chapters.findIndex(n => String(n) === chapter);
  if (j < 0) return null;
  const number = chosen.chapters[j];
  let text = chosen.text?.get(number);
  if (provider === "sc") {
    text = await get(`${english}/translations/${key}/${chosen.id}/${number}.json`, raw => {
      const data = JSON.parse(raw);
      if (data.translation !== key || data.book !== chosen.id || data.chapter !== number) throw Error("Wrong chapter");
      const result: TextChapter = {
        number,
        content: data.verses.map((v: { verse: number; text: string }) => ({
          type: "verse", number: v.verse, content: [v.text.replace(/\\pa\b/g, "\n")],
        })),
      };
      if (!readable(result)) throw Error("Missing chapter");
      return result;
    });
  }
  if (!chosen.text && provider === "ao") text = await get(`${ao}/${key}/${chosen.id}/${number}.json`, raw => {
    const data = JSON.parse(raw);
    if (data.translation.id !== key || data.book.id !== chosen.id || data.chapter.number !== number || !readable(data.chapter)) {
      throw Error("Invalid chapter");
    }
    return data.chapter as TextChapter;
  });
  if (!text) throw Error("Missing chapter");
  // Do not serialize an entire translation into a client component.
  const books = entries.map(({ id, name, chapters }) => ({ id, name, chapters }));
  return { books, i, j, text };
}
