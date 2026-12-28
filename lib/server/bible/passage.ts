import "server-only";

import { getBook } from "@/data/bible/canon";
import { isBundled, translations, type TranslationId } from "@/data/bible/translations";
import type { Verse } from "@/data/bible/seed";
import { chapterCount, chapterRows } from "@/lib/bible-text";
import { formatReference } from "@/lib/reference";
import { biblesNaming, findBook } from "./names";
import { bookFile, bookName, versesIn } from "./store";
import { readChapter } from "./chapter";

/* ──────────────────────────────────────────────────────────────────
   Passages by reference: "John 3:16-18", "Ps 23", "1 Cor 13:4-7, 13",
   "Rom 8:28; Jude 24", "Yohana 3:16", "约翰福音3章16节".

   A reference is read in English numbering. When it is written with the
   book name of a Bible that counts another way ("Псалом 22" in the Synodal
   Bible), it is read in that Bible's own numbering, and the answer says so.
────────────────────────────────────────────────────────────────── */

export type Point = { chapter: number; verse: number };
export type Span = {
  book: string;
  from: Point;
  /** the last verse asked for */
  to: Point;
  /** whole chapters were asked for */
  whole: boolean;
  /** the numbers are the edition's own, not the English ones */
  own: boolean;
};

const DIGITS = [0x660, 0x6f0, 0x966, 0x9e6, 0xa66, 0xb66, 0xbe6, 0xc66, 0xff10];
/** Digits, colons and dashes of other scripts as plain ones. */
function plain(s: string): string {
  return s
    .replace(/\p{Nd}/gu, (d) => {
      const c = d.codePointAt(0)!;
      const zero = DIGITS.find((z) => c >= z && c <= z + 9);
      return zero === undefined ? d : String(c - zero);
    })
    .replace(/[：﹕∶]/g, ":")
    .replace(/[‐-―−～〜]/g, "-")
    .replace(/[，、]/g, ",")
    .replace(/[；]/g, ";")
    .replace(/(\d)\s*[章篇編]\s*(?=\d)/g, "$1:")
    .replace(/(\d)\s*[章篇編]/g, "$1")
    .replace(/(\d)\s*[節节]/g, "$1")
    .replace(/第\s*(?=\d)/g, " ")
    .replace(/[\u200e\u200f\u061c]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const NUMBERS = /^(.*?[\p{L}\p{M}.)])\s*(\d[\d\s:.,\-a-dff]*)?$/iu;

export type Parsed = { spans: Span[]; /** what could not be read */ unread: string[]; /** Bibles whose book name was used */ named: TranslationId[] };

/** Every passage named in a line, in order. */
export function parsePassages(input: string, version: TranslationId = "BSB", numbering?: "english" | "own"): Parsed {
  const spans: Span[] = [], unread: string[] = [], named: TranslationId[] = [];
  let book: { id: string; own: boolean } | null = null;
  for (const part of plain(input.slice(0, 400)).split(/\s*;\s*/)) {
    if (!part) continue;
    let nums = part;
    if (!/^\d+(?:[:.]\d|\s*$|-|,)/.test(part) || /^\d\s*\p{L}/u.test(part)) {
      const m = NUMBERS.exec(part);
      if (!m) { unread.push(part); continue; }
      const hit = findBook(m[1], isBundled(version) ? version : undefined);
      if (!hit) { unread.push(part); book = null; continue; }
      if (hit.how !== "english") for (const id of biblesNaming(m[1])) if (!named.includes(id)) named.push(id);
      const counts = translations[version].numbering !== "english";
      book = { id: hit.book, own: counts && (numbering === "own" || (numbering !== "english" && hit.how === "own")) };
      nums = m[2] ?? "";
    } else if (!book) { unread.push(part); continue; }
    const got = readNumbers(nums, book.id, book.own);
    if (!got.length) unread.push(part);
    spans.push(...got);
  }
  return { spans: spans.slice(0, 20), unread, named };
}

function readNumbers(raw: string, book: string, own: boolean): Span[] {
  const b = getBook(book)!;
  let s = raw.replace(/\s+/g, "").replace(/(\d)[a-d](?=$|[^a-z])/gi, "$1").replace(/ff?\.?$/i, "-999").replace(/(\d)\.(\d)/g, "$1:$2").replace(/[.,:-]+$/, "");
  // "3,16" is how chapter and verse are written in German, French and much of Europe
  if (/^\d+,\d+(-\d+)?$/.test(s) && b.chapters > 1) s = s.replace(",", ":");
  const lastOf = (c: number) => (own ? 200 : versesIn(book, c));
  const max = own ? b.chapters + 5 : b.chapters;
  const whole = (a: number, z: number): Span[] =>
    a >= 1 && a <= max && z >= a ? [{ book, from: { chapter: a, verse: 1 }, to: { chapter: Math.min(z, max), verse: lastOf(Math.min(z, max)) }, whole: true, own }] : [];
  if (!s) return b.chapters === 1 ? whole(1, 1) : [];
  const out: Span[] = [];
  let chapter = 0;
  for (const piece of s.split(",")) {
    let m: RegExpExecArray | null;
    let from: Point | null = null, to: Point | null = null;
    if ((m = /^(\d+):(\d+)-(\d+):(\d+)$/.exec(piece))) { from = { chapter: +m[1], verse: +m[2] }; to = { chapter: +m[3], verse: +m[4] }; }
    else if ((m = /^(\d+):(\d+)(?:-(\d+))?$/.exec(piece))) { from = { chapter: +m[1], verse: +m[2] }; to = { chapter: +m[1], verse: +(m[3] ?? m[2]) }; }
    else if ((m = /^(\d+)(?:-(\d+))?$/.exec(piece))) {
      // a bare number is a verse once a chapter has been named, and in a book of one chapter; else a chapter
      if (chapter || (b.chapters === 1 && (+m[1] > 1 || m[2]))) { from = { chapter: chapter || 1, verse: +m[1] }; to = { chapter: chapter || 1, verse: +(m[2] ?? m[1]) }; }
      else { out.push(...whole(+m[1], +(m[2] ?? m[1]))); continue; }
    } else continue;
    chapter = to.chapter;
    if (from.chapter < 1 || from.chapter > max || to.chapter > max || from.verse < 1 || from.verse > lastOf(from.chapter)) continue;
    to.verse = Math.min(to.verse, lastOf(to.chapter));
    if (to.chapter < from.chapter || (to.chapter === from.chapter && to.verse < from.verse)) continue;
    out.push({ book, from, to, whole: false, own });
  }
  return out;
}

export type PassageVerse = Verse & { c: number };
export type Passage = {
  /** the reference in English: "John 3:16–18" */
  reference: string;
  /** the same with this Bible's own book name and numbers */
  localReference: string;
  book: string;
  verses: PassageVerse[];
  /** verses asked for that this edition does not have */
  without: string[];
  /** verses this edition prints at another place: { "16:25": "14:24" } */
  moved?: Record<string, string>;
  /** the passage was longer than one answer holds */
  cut?: true;
};

export const MAX_VERSES = 400;

const ownPoints = (n: string | undefined, c: number, v: number): [Point, Point] => {
  if (!n) return [{ chapter: c, verse: v }, { chapter: c, verse: v }];
  const [a, z] = n.split("–");
  const [ac, av] = a.split(":").map(Number);
  const last = z ? (z.includes(":") ? z.split(":").map(Number) : [ac, Number(z)]) : [ac, av];
  return [{ chapter: ac, verse: av }, { chapter: last[0], verse: last[1] }];
};
const before = (a: Point, b: Point) => a.chapter < b.chapter || (a.chapter === b.chapter && a.verse < b.verse);

export async function readSpan(span: Span, version: TranslationId, room = MAX_VERSES): Promise<Passage | null> {
  const verses: PassageVerse[] = [];
  const moved: Record<string, string> = {};
  let cut = false;
  if (span.own && isBundled(version)) {
    const file = await bookFile(version, span.book);
    for (let c = 1; c <= chapterCount(file); c++) for (const r of chapterRows(file, c)) {
      const [a, z] = ownPoints(r.n, c, r.v);
      if (before(z, span.from) || before(span.to, a)) continue;
      if (verses.length < room) verses.push({ c, ...r });
      else cut = true;
    }
  } else {
    for (let c = span.from.chapter; c <= span.to.chapter; c++) {
      if (verses.length >= room) { cut = true; break; }
      const text = await readChapter(span.book, c, version);
      for (const r of text?.verses ?? []) {
        if (c === span.from.chapter && (r.to ?? r.v) < span.from.verse) continue;
        if (c === span.to.chapter && r.v > span.to.verse) continue;
        if (verses.length < room) verses.push({ c, ...r });
        else cut = true;
      }
      const file = isBundled(version) ? await bookFile(version, span.book) : null;
      for (const [v, at] of Object.entries(file?.p?.[c] ?? {})) {
        if ((c === span.from.chapter && +v < span.from.verse) || (c === span.to.chapter && +v > span.to.verse)) continue;
        const [ac, av] = at.split(":").map(Number);
        const r = chapterRows(file!, ac).find((x) => x.v === av);
        if (!r || verses.some((x) => x.c === ac && x.v === av)) continue;
        verses.push({ c: ac, ...r });
        moved[`${c}:${v}`] = at;
      }
    }
  }
  if (!verses.length) return null;
  const first = verses[0], end = verses[verses.length - 1];
  const whole = span.whole && !cut;
  const name = getBook(span.book)!.name;
  const asked: [Point, Point] = span.own
    ? [{ chapter: first.c, verse: first.v }, { chapter: end.c, verse: end.to ?? end.v }]
    : [span.from, span.to];
  const [ownFrom] = ownPoints(first.n, first.c, first.v);
  const [, ownTo] = ownPoints(end.n, end.c, end.to ?? end.v);
  const without: string[] = [];
  if (!span.own && !cut) {
    const has = new Set(verses.flatMap((r) => Array.from({ length: (r.to ?? r.v) - r.v + 1 }, (_, i) => `${r.c}:${r.v + i}`)));
    for (let c = span.from.chapter; c <= span.to.chapter; c++)
      for (let v = c === span.from.chapter ? span.from.verse : 1; v <= (c === span.to.chapter ? span.to.verse : versesIn(span.book, c)); v++)
        if (!has.has(`${c}:${v}`) && !moved[`${c}:${v}`]) without.push(`${c}:${v}`);
  }
  return {
    reference: formatReference(name, asked[0], asked[1], whole && !span.own),
    localReference: formatReference(bookName(version, span.book), ownFrom, ownTo, whole && ownFrom.verse <= 3),
    book: span.book,
    verses,
    without,
    ...(Object.keys(moved).length ? { moved } : {}),
    ...(cut ? { cut: true as const } : {}),
  };
}

/** Every passage named in a line, in one Bible. */
export async function readPassages(input: string, version: TranslationId, numbering?: "english" | "own") {
  const parsed = parsePassages(input, version, numbering);
  const passages: Passage[] = [];
  const missing: string[] = [...parsed.unread];
  let room = MAX_VERSES;
  for (const span of parsed.spans) {
    if (room <= 0) break;
    const p = await readSpan(span, version, room);
    if (!p) { missing.push(`${getBook(span.book)!.name} ${span.from.chapter}:${span.from.verse}`); continue; }
    room -= p.verses.length;
    passages.push(p);
  }
  return { passages, missing, named: parsed.named, numbering: parsed.spans.some((s) => s.own) ? ("own" as const) : ("english" as const) };
}
