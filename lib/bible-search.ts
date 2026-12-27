/* ──────────────────────────────────────────────────────────────────
   Whole-Bible search — pure functions over a verse corpus.

   No I/O and no framework imports, so this is unit-testable and can be
   pointed at any Bible (lib/server/bible/search.ts builds one index for
   each version, when somebody first searches it).

   Matching rules, in plain words:
     · every word you type must appear in the verse (AND),
     · a word matches the start of a word in the text, so "forgiv"
       finds forgive / forgiven / forgiveness,
     · "double quotes" demand an exact phrase,
     · accents, tones, vowel points and letter variants do not matter
       ("Kristo ayeyi" finds "ayɛyi", "محبة" finds "مَحَبَّةٌ"), but a
       verse that has them as you typed them ranks first,
     · Chinese is written without spaces, so there your words may stand
       anywhere in the verse,
     · verses containing your words as one unbroken phrase rank first,
       then whole-word matches, then everything else in canonical order.
────────────────────────────────────────────────────────────────── */

import { canon } from "@/data/bible/canon";

/** corpus[bookId][chapter - 1][verse - 1] = text ("" when the edition omits the verse) */
export type Corpus = Record<string, string[][]>;

export type VerseHit = {
  book: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  score: number;
};

export type BookCount = { book: string; bookName: string; testament: "OT" | "NT"; count: number };

export type BibleSearchResult = {
  query: string;
  /** Words that had to match (lower-cased, punctuation stripped). */
  terms: string[];
  /** Exact phrases that had to match. */
  phrases: string[];
  /** Matches after the book / testament filter. */
  total: number;
  /** Matches before any filter — the denominator for the facets. */
  totalAll: number;
  hits: VerseHit[];
  byBook: BookCount[];
  byTestament: { OT: number; NT: number };
};

export type BibleSearchOptions = {
  limit?: number;
  offset?: number;
  /** Restrict to one book id (e.g. "john"). */
  book?: string;
  testament?: "OT" | "NT";
  /** Only verses that pass, such as those where one person speaks. */
  only?: (book: string, chapter: number, verse: number) => boolean;
};

export const MAX_QUERY_LENGTH = 120;
const MAX_TERMS = 8;

/* ── one form for every spelling ───────────────────────────────────── */

const LETTERS: Record<string, string> = {
  // African and European letters people type without
  ɛ: "e", ɔ: "o", ŋ: "n", ɖ: "d", ƒ: "f", ɣ: "g", ʋ: "v", ɓ: "b", ɗ: "d", ƙ: "k", ƴ: "y", đ: "d", ø: "o", ł: "l", ı: "i", ə: "e",
  ß: "ss", æ: "ae", œ: "oe", ё: "е",
  // Arabic and Persian forms of one letter
  "\u0671": "\u0627", "\u0649": "\u064a", "\u06cc": "\u064a", "\u06a9": "\u0643", "\u0629": "\u0647", "\u06c0": "\u0647", "\u06c1": "\u0647",
};
const SPECIAL = new RegExp(`[${Object.keys(LETTERS).join("")}]`, "g");
// accents, tones, Hebrew and Arabic points, the Indian dot below; Indian vowel signs are letters in all but name and stay
const MARKS = /[\u0300-\u036f\u0483-\u0487\u0591-\u05c7\u064b-\u065f\u0670\u06d6-\u06ed\u093c\u09bc\u1ab0-\u1aff\u1dc0-\u1dff]/g;
const SILENT = /[\u00ad\u0640\u200b-\u200f\u202a-\u202e\u2060-\u2064\u061c\ufeff]/g;
const APOSTROPHES = /[‘’ʼʻ'`´]/g;
const HAN = /\p{Script=Han}/u;

/** Letters only, each in its plainest form. */
function foldLetters(s: string): string {
  // plain English needs none of this
  // eslint-disable-next-line no-control-regex
  if (/^[\x00-\x7f‘’“”—–…]*$/.test(s)) return s.toLowerCase();
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/и\u0306/g, "й")
    .replace(MARKS, "")
    .replace(SILENT, "")
    .replace(SPECIAL, (c) => LETTERS[c]);
}

/**
 * Lower-case, fold typographic quotes and accents, strip punctuation to
 * spaces. `split` treats an apostrophe as the end of a word, as it is in
 * French ("l’amour") and in many African languages.
 */
export function normalizeText(s: string, opts: { split?: boolean } = {}): string {
  const n = foldLetters(s)
    .replace(APOSTROPHES, opts.split ? " " : "")
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim();
  // Chinese: no spaces between words, so none are kept where the punctuation stood
  return HAN.test(n) ? n.replace(/(?<=\p{Script=Han}) (?=\p{Script=Han})/gu, "") : n;
}

export function parseQuery(raw: string, opts: { split?: boolean } = {}): { terms: string[]; phrases: string[] } {
  const q = raw.slice(0, MAX_QUERY_LENGTH);
  const phrases: string[] = [];
  const rest = q.replace(/["“”„«»「」『』]([^"“”„«»「」『』]+)["“”«»「」『』]/g, (_m, p: string) => {
    const n = normalizeText(p, opts);
    if (n) phrases.push(n);
    return " ";
  });
  const seen = new Set<string>();
  const terms: string[] = [];
  const words = rest.split(/\s+/).flatMap((w) => normalizeText(w, opts).split(" "));
  for (const w of words) {
    if (!w || seen.has(w)) continue;
    // A lone letter matches almost every verse; ignore it unless it's all we have.
    if (w.length < 2 && !/\d/.test(w) && !HAN.test(w)) continue;
    seen.add(w);
    terms.push(w);
    if (terms.length >= MAX_TERMS) break;
  }
  return { terms, phrases: phrases.slice(0, 3) };
}

/* ── the index ─────────────────────────────────────────────────────── */

/**
 * A Bible made ready to search. All the folded text is one long string, every
 * verse written " like this \n", so finding a word is one fast scan and a word
 * edge is a space. The words as printed wait beside it as bytes.
 */
export type SearchIndex = {
  /** Parallel arrays, canonical order. */
  book: Uint8Array; // index into `books`
  chapter: Uint8Array;
  verse: Uint8Array;
  norm: string;
  /** where each verse begins in `norm` */
  at: Uint32Array;
  text: Uint8Array;
  /** where each verse begins in `text` */
  textAt: Uint32Array;
  books: { id: string; name: string; testament: "OT" | "NT" }[];
  /** an apostrophe ends a word in this language */
  split: boolean;
  /** what it costs to keep, in bytes */
  bytes: number;
};

export class IndexBuilder {
  private rows: { b: number; c: number; v: number }[] = [];
  private norm: string[] = [];
  private text: string[] = [];
  private books: SearchIndex["books"] = [];
  constructor(private split = false) {}

  book(id: string, name: string, testament: "OT" | "NT") {
    this.books.push({ id, name, testament });
  }
  add(chapter: number, verse: number, words: string) {
    this.rows.push({ b: this.books.length - 1, c: chapter, v: verse });
    this.norm.push(` ${normalizeText(words, { split: this.split })} \n`);
    this.text.push(words);
  }
  done(): SearchIndex {
    const n = this.rows.length;
    const book = new Uint8Array(n), chapter = new Uint8Array(n), verse = new Uint8Array(n);
    const at = new Uint32Array(n + 1), textAt = new Uint32Array(n + 1);
    const encoder = new TextEncoder();
    const joined = encoder.encode(this.text.join(""));
    let p = 0, q = 0;
    this.rows.forEach((r, i) => {
      book[i] = r.b;
      chapter[i] = r.c;
      verse[i] = r.v;
      at[i] = p;
      textAt[i] = q;
      p += this.norm[i].length;
      q += utf8Length(this.text[i]);
    });
    at[n] = p;
    textAt[n] = q;
    const norm = this.norm.join("");
    // letters outside Latin-1 make the engine keep two bytes for each
    const wide = /[^\x00-\xff]/.test(norm); // eslint-disable-line no-control-regex
    const out: SearchIndex = {
      book, chapter, verse, norm, at, text: joined, textAt, books: this.books, split: this.split,
      bytes: norm.length * (wide ? 2 : 1) + joined.length + n * 11,
    };
    this.rows = [];
    this.norm = [];
    this.text = [];
    return out;
  }
}

function utf8Length(s: string): number {
  let n = s.length;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c > 0x7f) n++;
    if (c > 0x7ff) n++;
    if (c >= 0xd800 && c <= 0xdbff) i++; // a pair is four bytes: two for its length, two just added
  }
  return n;
}

export function buildIndex(corpus: Corpus, opts: { split?: boolean } = {}): SearchIndex {
  const b = new IndexBuilder(opts.split);
  for (const meta of canon.slice().sort((x, y) => x.order - y.order)) {
    if (!corpus[meta.id]) continue;
    b.book(meta.id, meta.name, meta.testament);
    corpus[meta.id].forEach((ch, ci) => ch.forEach((t, vi) => { if (t) b.add(ci + 1, vi + 1, t); }));
  }
  return b.done();
}

const decoder = new TextDecoder();
/** The words of a verse as printed. */
const printed = (x: SearchIndex, i: number) => decoder.decode(x.text.subarray(x.textAt[i], x.textAt[i + 1]));

/* ── searching ─────────────────────────────────────────────────────── */

export function searchBible(
  index: SearchIndex,
  rawQuery: string,
  opts: BibleSearchOptions = {},
): BibleSearchResult {
  const query = rawQuery.trim().slice(0, MAX_QUERY_LENGTH);
  const { terms, phrases } = parseQuery(query, { split: index.split });
  const limit = Math.min(Math.max(opts.limit ?? 20, 1), 100);
  const offset = Math.max(opts.offset ?? 0, 0);

  const empty: BibleSearchResult = {
    query,
    terms,
    phrases,
    total: 0,
    totalAll: 0,
    hits: [],
    byBook: [],
    byTestament: { OT: 0, NT: 0 },
  };
  if (terms.length === 0 && phrases.length === 0) return empty;
  const bookFilter = opts.book ? index.books.findIndex((b) => b.id === opts.book) : -1;
  if (opts.book && bookFilter === -1) return empty;

  // Chinese words have no edges to stand at
  const edge = (w: string) => (HAN.test(w) ? "" : " ");
  const needles = [
    ...phrases.map((p) => ({ find: edge(p) + p + edge(p), whole: "", phrase: true })),
    ...terms.map((t) => ({ find: edge(t) + t, whole: edge(t) + t + edge(t), phrase: false })),
  ];
  // The typed words as one unbroken run — the strongest signal there is.
  const run = terms.length > 1 ? edge(terms[0]) + terms.join(terms.every((t) => HAN.test(t)) ? "" : " ") : null;
  const alone = terms.length === 1 && !phrases.length && !HAN.test(terms[0]) ? ` ${terms[0]} ` : null;
  // Accents typed by hand are a wish: "bɔ" before "bo".
  const typed = query.normalize("NFC").toLowerCase().split(/[\s"“”«»]+/).filter((w) => w && foldLetters(w) !== w);
  // Scan for the needle that is likely rarest; check the others verse by verse.
  const [lead, ...others] = needles.slice().sort((a, b) => b.find.length - a.find.length);

  const { norm, at } = index;
  const perBook = new Uint32Array(index.books.length);
  const matched: { i: number; score: number }[] = [];
  let i = 0;
  let pos = norm.indexOf(lead.find);
  scan: while (pos !== -1) {
    // the verse this place is in: step on from the last one, by leaps
    let hi = 1;
    while (i + hi < at.length - 1 && at[i + hi] <= pos) { i += hi; hi *= 2; }
    let lo = i;
    let top = Math.min(i + hi, at.length - 1);
    while (lo + 1 < top) { const mid = (lo + top) >> 1; if (at[mid] <= pos) lo = mid; else top = mid; }
    i = lo;
    const end = at[i + 1];
    const hay = norm.slice(at[i], end - 1);
    pos = norm.indexOf(lead.find, end - 1);
    for (const n of others) if (!hay.includes(n.find)) continue scan;
    let score = 0;
    for (const n of needles) score += n.phrase ? 6 : hay.includes(n.whole) ? 3 : 1;
    if (run && hay.includes(run)) score += hay.includes(`${run} `) ? 9 : 8;
    // One word: the verses that dwell on it come first ("love" → 1 John 4).
    if (alone) {
      let more = -1;
      for (let p = hay.indexOf(alone); p !== -1 && more < 3; p = hay.indexOf(alone, p + alone.length - 1)) more++;
      if (more > 0) score += more;
    }
    // Shorter verses that match are denser matches.
    if (hay.length < 120) score += 1;

    const bi = index.book[i];
    if (opts.only && !opts.only(index.books[bi].id, index.chapter[i], index.verse[i])) continue;
    perBook[bi]++;
    if (bookFilter !== -1 && bi !== bookFilter) continue;
    if (opts.testament && index.books[bi].testament !== opts.testament) continue;
    matched.push({ i, score });
  }
  if (typed.length && matched.length <= 4000)
    for (const m of matched) {
      const words = printed(index, m.i).normalize("NFC").toLowerCase();
      for (const w of typed) if (words.includes(w)) m.score += 2;
    }

  // Stable sort: best score first, canonical order within a score.
  matched.sort((a, b) => b.score - a.score || a.i - b.i);

  const byBook: BookCount[] = [];
  const byTestament = { OT: 0, NT: 0 };
  let totalAll = 0;
  index.books.forEach((b, bi) => {
    const c = perBook[bi];
    if (!c) return;
    totalAll += c;
    byTestament[b.testament] += c;
    byBook.push({ book: b.id, bookName: b.name, testament: b.testament, count: c });
  });

  const hits: VerseHit[] = matched.slice(offset, offset + limit).map(({ i: n, score }) => {
    const b = index.books[index.book[n]];
    return {
      book: b.id,
      bookName: b.name,
      chapter: index.chapter[n],
      verse: index.verse[n],
      text: printed(index, n),
      score,
    };
  });

  return { query, terms, phrases, total: matched.length, totalAll, hits, byBook, byTestament };
}

/* ── showing what matched ──────────────────────────────────────────── */

/**
 * Split a verse into plain / matched runs for highlighting, using the same
 * rule the search matched on.
 */
export function highlightRuns(
  text: string,
  terms: string[],
  phrases: string[] = [],
): { text: string; hit: boolean }[] {
  const needles = [...phrases.flatMap((p) => p.split(" ")), ...terms].filter(Boolean);
  if (needles.length === 0) return [{ text, hit: false }];
  const marked: [number, number][] = [];
  const han = needles.filter((n) => HAN.test(n));
  if (han.length) {
    // letter by letter, stepping over the punctuation the search did not see
    const chars = [...text.matchAll(/[\p{L}\p{N}]/gu)];
    const run = chars.map((c) => foldLetters(c[0])[0] ?? "").join("");
    for (const n of han)
      for (let p = run.indexOf(n); p !== -1; p = run.indexOf(n, p + n.length)) {
        const last = chars[p + n.length - 1];
        marked.push([chars[p].index, last.index + last[0].length]);
      }
  }
  const words = needles.filter((n) => !HAN.test(n));
  if (words.length)
    for (const m of text.matchAll(/[\p{L}\p{N}\p{M}\u200c\u200d‘’ʼʻ']+/gu)) {
      const whole = normalizeText(m[0]);
      if (whole && words.some((n) => whole.startsWith(n))) { marked.push([m.index, m.index + m[0].length]); continue; }
      // "l’amour" is found by "amour"
      const cut = m[0].search(/[‘’ʼʻ']/);
      if (cut < 0) continue;
      let from = m.index;
      for (const part of m[0].split(/([‘’ʼʻ'])/)) {
        const w = normalizeText(part);
        if (w && words.some((n) => w.startsWith(n))) marked.push([from, from + part.length]);
        from += part.length;
      }
    }
  marked.sort((a, b) => a[0] - b[0]);
  const out: { text: string; hit: boolean }[] = [];
  let last = 0;
  for (const [a, z] of marked) {
    if (a < last) continue;
    if (a > last) out.push({ text: text.slice(last, a), hit: false });
    out.push({ text: text.slice(a, z), hit: true });
    last = z;
  }
  if (last < text.length) out.push({ text: text.slice(last), hit: false });
  return out;
}

/** Are these words typed in the script this Bible is written in? If not, the server picks a Bible that is. */
export function sameScript(q: string, version: string): boolean {
  const scripts: [RegExp, string[]][] = [
    [/\p{Script=Arabic}/u, ["SVD", "PCB"]], [HAN, ["CUV", "CUVT"]], [/\p{Script=Cyrillic}/u, ["SYNODAL"]],
    [/\p{Script=Devanagari}/u, ["HCV"]], [/\p{Script=Bengali}/u, ["BENGALI"]], [/\p{Script=Tamil}/u, ["TAMIL"]],
  ];
  const typed = scripts.find(([re]) => re.test(q))?.[1];
  return typed ? typed.includes(version) : !scripts.some(([, ids]) => ids.includes(version));
}
