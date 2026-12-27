import "server-only";

import { getBook } from "@/data/bible/canon";
import { chapterRows, chapterTitle } from "@/lib/bible-text";
import { inEnglish } from "@/lib/word-gloss";
import { atPlace, bookFile, readData } from "./store";

/* ──────────────────────────────────────────────────────────────────
   The Hebrew, Aramaic and Greek behind the Berean Standard Bible.

   Every word of the English that stands for an original word carries its
   Strong's number; each number has the word itself, how it sounds, a
   short meaning, and every verse where it occurs. Sources and the credit
   each asks for: data/bibles/study/NOTICE.txt.
────────────────────────────────────────────────────────────────── */

export const WORDS_CREDIT = {
  text: "Word meanings from STEPBible.org (Tyndale House, Cambridge), CC BY 4.0, and from James Strong’s dictionaries (1890, 1894), Open Scriptures, CC BY-SA.",
  links: ["https://github.com/STEPBible/STEPBible-Data", "https://github.com/openscriptures/strongs"],
};

type Entry = {
  /** the word */ w: string;
  /** how it sounds */ s: string;
  /** short meaning */ g: string;
  /** Strong's entry */ d?: string;
  /** part of speech */ p?: string;
  /** Aramaic */ a?: 1;
  /** times it is translated in the Berean Bible */ n: number;
  /** its commonest renderings */ r: [string, number][];
};
type Language = "H" | "G";
const lexicon = (l: Language) => readData<Record<string, Entry>>(`study/lexicon-${l}`);

export type WordEntry = {
  strongs: string;
  word: string;
  sound: string;
  meaning: string;
  entry?: string;
  part?: string;
  language: "Hebrew" | "Aramaic" | "Greek";
  lang: "he" | "arc" | "grc";
  dir: "rtl" | "ltr";
  count: number;
  renderings: { text: string; count: number }[];
};
function shape(l: Language, n: string | number, e: Entry): WordEntry {
  return {
    strongs: `${l}${n}`, word: e.w, sound: l === "H" && /^306[89]$/.test(String(n)) ? "YHWH" : e.s, meaning: e.g, entry: e.d, part: e.p,
    language: l === "G" ? "Greek" : e.a ? "Aramaic" : "Hebrew", lang: l === "G" ? "grc" : e.a ? "arc" : "he", dir: l === "G" ? "ltr" : "rtl",
    count: e.n, renderings: e.r.map(([text, count]) => ({ text, count })),
  };
}

const languageOf = (bookId: string): Language => (getBook(bookId)?.testament === "NT" ? "G" : "H");
/** "H07225", "g26" → ["H", "7225"] */
export function parseStrongs(s: string): [Language, string] | null {
  const m = /^([hg])0*([1-9]\d{0,4})$/i.exec(s.trim());
  return m ? [m[1].toUpperCase() as Language, m[2]] : null;
}

/** A tapped word: letters `at` to `at + length` of the verse. */
export type Tap = { at: number; length: number; strongs: string };

type ChapterWords = Record<string, number[]>;
const wordsOf = async (bookId: string, chapter: number) => (await readData<ChapterWords[]>(`study/words/${bookId}`))[chapter - 1] ?? {};
function taps(flat: number[] | undefined, l: Language): Tap[] {
  const out: Tap[] = [];
  let p = 0;
  for (let i = 0; i < (flat?.length ?? 0); i += 3) {
    p += flat![i];
    out.push({ at: p, length: flat![i + 1], strongs: `${l}${flat![i + 2]}` });
    p += flat![i + 1];
  }
  return out;
}

/**
 * The words of a chapter of the Berean Bible, verse by verse (0 is a psalm's
 * title), with a short entry for each number that occurs.
 */
export async function wordsInChapter(bookId: string, chapter: number) {
  const l = languageOf(bookId);
  const [rec, lex] = await Promise.all([wordsOf(bookId, chapter), lexicon(l)]);
  const verses: Record<number, Tap[]> = {};
  const words: Record<string, Pick<WordEntry, "word" | "sound" | "meaning" | "count">> = {};
  for (const [v, flat] of Object.entries(rec)) {
    verses[Number(v)] = taps(flat, l);
    for (const t of verses[Number(v)]) {
      const e = lex[t.strongs.slice(1)];
      if (e && !words[t.strongs]) words[t.strongs] = { word: e.w, sound: e.s, meaning: e.g, count: e.n };
    }
  }
  return { translation: "BSB" as const, language: l === "G" ? ("Greek" as const) : ("Hebrew" as const), dir: l === "G" ? ("ltr" as const) : ("rtl" as const), verses, words };
}

export async function wordEntry(strongs: string): Promise<WordEntry | null> {
  const k = parseStrongs(strongs);
  const e = k && (await lexicon(k[0]))[k[1]];
  return k && e ? shape(k[0], k[1], e) : null;
}

export type Occurrence = { book: string; bookName: string; chapter: number; verse: number; text: string; marks: [number, number][] };

/** Every verse where a word occurs: counts for all of them, and one page of them with the English marked. */
export async function occurrences(strongs: string, opts: { limit?: number; offset?: number; book?: string } = {}) {
  const entry = await wordEntry(strongs);
  if (!entry) return null;
  const [l, n] = parseStrongs(strongs)!;
  const steps = (await readData<Record<string, number[]>>(`study/places-${l}`))[n] ?? [];
  const all: { book: string; chapter: number; verse: number }[] = [];
  const by = new Map<string, number>();
  let p = 0;
  for (const s of steps) {
    p += s;
    const at = atPlace(p);
    by.set(at.book, (by.get(at.book) ?? 0) + 1);
    if (!opts.book || at.book === opts.book) all.push(at);
  }
  const limit = Math.min(Math.max(opts.limit ?? 20, 1), 100), offset = Math.max(opts.offset ?? 0, 0);
  const hits: Occurrence[] = [];
  for (const at of all.slice(offset, offset + limit)) {
    const [file, rec] = await Promise.all([bookFile("BSB", at.book), wordsOf(at.book, at.chapter)]);
    let text = chapterRows(file, at.chapter).find((r) => r.v === at.verse)?.t ?? "";
    const find = (v: number) => taps(rec[v], l).filter((t) => t.strongs === entry.strongs).map((t): [number, number] => [t.at, t.at + t.length]);
    let marks = find(at.verse);
    if (!marks.length && at.verse === 1) {
      // the word is in the psalm's title
      text = chapterTitle(file, at.chapter) ?? text;
      marks = find(0);
    }
    hits.push({ ...at, bookName: getBook(at.book)!.name, text, marks });
  }
  return {
    entry,
    verses: steps.length,
    total: all.length,
    byBook: [...by].map(([book, count]) => ({ book, bookName: getBook(book)!.name, count })),
    hits,
  };
}

/* ── words as pages of their own ───────────────────────────────────── */
export type WordCard = { strongs: string; word: string; sound: string; says: string; count: number; lang: WordEntry["lang"]; dir: WordEntry["dir"]; language: WordEntry["language"] };
const card = (l: Language, n: string, e: Entry): WordCard => { const w = shape(l, n, e); return { strongs: w.strongs, word: w.word, sound: w.sound, says: inEnglish(e.g, e.r), count: e.n, lang: w.lang, dir: w.dir, language: w.language }; };
export async function wordCards(ids: string[]): Promise<WordCard[]> {
  const lex = { H: await lexicon("H"), G: await lexicon("G") };
  return ids.flatMap((id) => { const k = parseStrongs(id), e = k && lex[k[0]][k[1]]; return k && e ? [card(k[0], k[1], e)] : []; });
}
/** The words a word grew from, and the words that grew from it, by Strong's own notes. */
export async function wordKin(strongs: string): Promise<{ from: WordCard[]; to: WordCard[] }> {
  const k = parseStrongs(strongs);
  if (!k) return { from: [], to: [] };
  const lex = await lexicon(k[0]), refs = (d?: string) => [...(d ?? "").matchAll(/([GH])0*(\d+)/g)].filter((m) => m[1] === k[0]).map((m) => m[2]);
  const mine = new Set(refs(lex[k[1]]?.d).filter((n) => n !== k[1]));
  const to = Object.entries(lex).filter(([n, e]) => n !== k[1] && !mine.has(n) && e.n > 0 && refs(e.d).includes(k[1]));
  return {
    from: [...mine].flatMap((n) => (lex[n]?.n ? [card(k[0], n, lex[n])] : [])).slice(0, 6),
    to: to.sort((a, b) => b[1].n - a[1].n).slice(0, 12).map(([n, e]) => card(k[0], n, e)),
  };
}
const bare = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u0591-\u05c7’'ʼʻ-]/g, "");
/** Words by their English, their sound, their own letters or their number. */
export async function findWords(asked: string, most = 24): Promise<WordCard[]> {
  const q = bare(asked.trim());
  if (!q) return [];
  const id = parseStrongs(asked);
  if (id) return wordCards([id.join("")]);
  const hits: [number, WordCard][] = [];
  for (const l of ["H", "G"] as const) for (const [n, e] of Object.entries(await lexicon(l))) {
    if (!e.n) continue;
    const c = card(l, n, e), says = bare(c.says), said = e.r.find(([t]) => bare(t).split(" ").includes(q));
    const score = bare(e.w) === q || bare(e.s) === q ? 5 : says === q ? 4 : said && said[1] / e.n > 0.2 ? 3 : bare(e.g).split(/[^\p{L}]+/u).includes(q) ? 2.5 : bare(e.s).startsWith(q) ? 2 : said ? 1 : 0;
    if (score) hits.push([score + Math.log10(e.n) * 0.35, c]);
  }
  return hits.sort((a, b) => b[0] - a[0]).slice(0, most).map(([, c]) => c);
}
