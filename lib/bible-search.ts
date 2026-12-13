/* ──────────────────────────────────────────────────────────────────
   Whole-Bible search — pure functions over a verse corpus.

   No I/O and no framework imports, so this is unit-testable and can be
   pointed at any translation shaped like the WEB corpus
   (data/bible/web-corpus.json — see scripts/build-web-corpus.mjs).

   Matching rules, in plain words:
     · every word you type must appear in the verse (AND),
     · a word matches the start of a word in the text, so "forgiv"
       finds forgive / forgiven / forgiveness,
     · "double quotes" demand an exact phrase,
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
};

export const MAX_QUERY_LENGTH = 120;
const MAX_TERMS = 8;

/** Lower-case, fold typographic quotes, strip punctuation to spaces. */
export function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .replace(/[‘’ʼ']/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function parseQuery(raw: string): { terms: string[]; phrases: string[] } {
  const q = raw.slice(0, MAX_QUERY_LENGTH);
  const phrases: string[] = [];
  const rest = q.replace(/["“”]([^"“”]+)["“”]/g, (_m, p: string) => {
    const n = normalizeText(p);
    if (n) phrases.push(n);
    return " ";
  });
  const seen = new Set<string>();
  const terms: string[] = [];
  for (const w of normalizeText(rest).split(" ")) {
    if (!w || seen.has(w)) continue;
    // A lone letter matches almost every verse; ignore it unless it's all we have.
    if (w.length < 2 && !/\d/.test(w)) continue;
    seen.add(w);
    terms.push(w);
    if (terms.length >= MAX_TERMS) break;
  }
  return { terms, phrases: phrases.slice(0, 3) };
}

/** A pre-normalised index — build once, reuse for every query. */
export type SearchIndex = {
  /** Parallel arrays, canonical order. */
  book: Uint8Array; // index into `books`
  chapter: Uint16Array;
  verse: Uint16Array;
  text: string[];
  /** " normalised text " — padded so word-boundary checks are plain substring tests. */
  norm: string[];
  books: { id: string; name: string; testament: "OT" | "NT" }[];
};

export function buildIndex(corpus: Corpus): SearchIndex {
  const books = canon
    .slice()
    .sort((a, b) => a.order - b.order)
    .filter((b) => corpus[b.id])
    .map((b) => ({ id: b.id, name: b.name, testament: b.testament }));

  let count = 0;
  for (const b of books) for (const ch of corpus[b.id]) for (const v of ch) if (v) count++;

  const idx: SearchIndex = {
    book: new Uint8Array(count),
    chapter: new Uint16Array(count),
    verse: new Uint16Array(count),
    text: new Array<string>(count),
    norm: new Array<string>(count),
    books,
  };
  let i = 0;
  books.forEach((b, bi) => {
    corpus[b.id].forEach((ch, ci) => {
      ch.forEach((t, vi) => {
        if (!t) return;
        idx.book[i] = bi;
        idx.chapter[i] = ci + 1;
        idx.verse[i] = vi + 1;
        idx.text[i] = t;
        idx.norm[i] = ` ${normalizeText(t)} `;
        i++;
      });
    });
  });
  return idx;
}

export function searchBible(
  index: SearchIndex,
  rawQuery: string,
  opts: BibleSearchOptions = {},
): BibleSearchResult {
  const query = rawQuery.trim().slice(0, MAX_QUERY_LENGTH);
  const { terms, phrases } = parseQuery(query);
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

  const prefixNeedles = terms.map((t) => ` ${t}`);
  const wholeNeedles = terms.map((t) => ` ${t} `);
  const phraseNeedles = phrases.map((p) => ` ${p} `);
  // The typed words as one unbroken run — the strongest signal there is.
  const runNeedle = terms.length > 1 ? ` ${terms.join(" ")}` : null;

  const perBook = new Uint32Array(index.books.length);
  const matched: { i: number; score: number }[] = [];
  const bookFilter = opts.book ? index.books.findIndex((b) => b.id === opts.book) : -1;
  if (opts.book && bookFilter === -1) return empty;

  const n = index.norm.length;
  outer: for (let i = 0; i < n; i++) {
    const hay = index.norm[i];
    for (const p of phraseNeedles) if (!hay.includes(p)) continue outer;
    let score = phraseNeedles.length * 6;
    for (let k = 0; k < prefixNeedles.length; k++) {
      if (!hay.includes(prefixNeedles[k])) continue outer;
      score += hay.includes(wholeNeedles[k]) ? 3 : 1;
    }
    if (runNeedle && hay.includes(runNeedle)) score += 8;
    // Shorter verses that match are denser matches.
    if (hay.length < 120) score += 1;

    const bi = index.book[i];
    perBook[bi]++;
    if (bookFilter !== -1 && bi !== bookFilter) continue;
    if (opts.testament && index.books[bi].testament !== opts.testament) continue;
    matched.push({ i, score });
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

  const hits: VerseHit[] = matched.slice(offset, offset + limit).map(({ i, score }) => {
    const b = index.books[index.book[i]];
    return {
      book: b.id,
      bookName: b.name,
      chapter: index.chapter[i],
      verse: index.verse[i],
      text: index.text[i],
      score,
    };
  });

  return { query, terms, phrases, total: matched.length, totalAll, hits, byBook, byTestament };
}

/**
 * Split a verse into plain / matched runs for highlighting, using the same
 * word-prefix rule the search matched on.
 */
export function highlightRuns(
  text: string,
  terms: string[],
  phrases: string[] = [],
): { text: string; hit: boolean }[] {
  const needles = [...phrases.flatMap((p) => p.split(" ")), ...terms].filter(Boolean);
  if (needles.length === 0) return [{ text, hit: false }];
  const out: { text: string; hit: boolean }[] = [];
  // Walk word by word, keeping the original punctuation and spacing.
  const re = /[\p{L}\p{N}‘’ʼ']+/gu;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const word = normalizeText(m[0]);
    const hit = word.length > 0 && needles.some((n) => word.startsWith(n));
    if (!hit) continue;
    if (m.index > last) out.push({ text: text.slice(last, m.index), hit: false });
    out.push({ text: m[0], hit: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), hit: false });
  return out;
}
