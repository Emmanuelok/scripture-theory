/* ──────────────────────────────────────────────────────────────────
   The shape of the Bible files in data/bibles, and how to read them.

   Pure functions with no imports, so the server, the tests and the
   build scripts (node runs this file as it is) all read the text the
   same way.
────────────────────────────────────────────────────────────────── */

/** A piece of a line: words, a verse number, words of Jesus, a footnote or a cross-reference note. */
export type Run = string | number | ["j" | "f" | "x", string];

/**
 * A line or paragraph.
 *   p m        paragraph, paragraph that continues
 *   q1 q2 q3   poetry, by depth        qs  Selah
 *   l l2       list                    b   blank line
 *   s s2 ms    headings                r   passage named under a heading
 *   d          psalm title             sp  who speaks (Song of Songs)
 */
export type Block = [kind: string, runs: Run[]];

/** One book of one Bible, everything laid out in English verse numbering. */
export type BookFile = {
  /** chapters of verses; "" where this edition has no words at that number */
  v?: string[][];
  /** psalm titles by chapter */
  t?: Record<string, string>;
  /** verses printed as one: [first, last] */
  j?: Record<string, [number, number][]>;
  /** the verse's own number in this edition, where that differs: { 51: { 1: "51:3" } } */
  l?: Record<string, Record<string, string>>;
  /** a verse whose words this edition prints at another verse: { 16: { 25: "14:24" } } */
  p?: Record<string, Record<string, string>>;
  /** headings: [before this verse, words] */
  h?: Record<string, [number, string][]>;
  /** verses this edition has and English numbering has not: [own number, after this verse, words] */
  x?: Record<string, [string, number, string][]>;
  /** the full page of each chapter, in place of v, t and h */
  b?: Block[][];
};

export type VerseRow = {
  v: number;
  t: string;
  /** last verse, where this edition prints several verses as one */
  to?: number;
  /** this edition's own number for the verse */
  n?: string;
};

/** Kinds of block whose words are not part of a verse. */
const NOT_VERSE = new Set(["s", "s2", "ms", "r", "d", "sp"]);

/** The words of each verse on a page. */
export function blockVerses(blocks: Block[]): Record<number, string> {
  const out: Record<number, string> = {};
  let v = 0;
  for (const [kind, runs] of blocks) {
    let first = true;
    for (const r of runs) {
      if (typeof r === "number") {
        v = r;
        out[v] ??= "";
        continue;
      }
      if (NOT_VERSE.has(kind)) continue;
      const t = typeof r === "string" ? r : r[0] === "j" ? r[1] : "";
      if (!v || !t) continue;
      out[v] += (first && out[v] ? " " : "") + t;
      first = false;
    }
  }
  for (const k of Object.keys(out)) out[Number(k)] = out[Number(k)].replace(/\s+/g, " ").trim();
  return out;
}

export function chapterCount(book: BookFile): number {
  return (book.b ?? book.v ?? []).length;
}

/** The verses of a chapter that have words in this edition, in order. */
export function chapterRows(book: BookFile, chapter: number): VerseRow[] {
  const rows: VerseRow[] = [];
  if (book.b) {
    const page = book.b[chapter - 1];
    if (!page) return rows;
    for (const [v, t] of Object.entries(blockVerses(page))) if (t) rows.push({ v: Number(v), t });
  } else {
    (book.v?.[chapter - 1] ?? []).forEach((t, i) => { if (t) rows.push({ v: i + 1, t }); });
  }
  const joined = new Map(book.j?.[chapter] ?? []);
  const own = book.l?.[chapter];
  for (const r of rows) {
    const to = joined.get(r.v);
    if (to) r.to = to;
    if (own?.[r.v]) r.n = own[r.v];
  }
  return rows;
}

/** The title printed over a psalm. */
export function chapterTitle(book: BookFile, chapter: number): string | undefined {
  if (book.t?.[chapter]) return book.t[chapter];
  const page = book.b?.[chapter - 1];
  if (!page) return undefined;
  const words: string[] = [];
  for (const [kind, runs] of page) {
    if (kind === "d") words.push(runs.filter((r): r is string => typeof r === "string").join(""));
    if (runs.some((r) => typeof r === "number")) break; // the title may itself carry the number 1
  }
  return words.join(" ").replace(/\s+/g, " ").trim() || undefined;
}

/**
 * A chapter as a page. Editions that came to us as bare verses get one
 * paragraph for each verse, with any headings they have, so that a reader
 * draws every Bible the same way.
 */
export function chapterBlocks(book: BookFile, chapter: number): Block[] {
  if (book.b) return book.b[chapter - 1] ?? [];
  const out: Block[] = [];
  const title = book.t?.[chapter];
  if (title) out.push(["d", [title]]);
  const heads = book.h?.[chapter] ?? [];
  for (const row of chapterRows(book, chapter)) {
    for (const [before, words] of heads) if (before === row.v) out.push(["s", [words]]);
    out.push(["p", [row.v, row.t]]);
  }
  return out;
}

/** Where a verse's words stand in this edition when they are not at their own number: "14:24", or the joined verse. */
export function versePlace(book: BookFile, chapter: number, verse: number): { chapter: number; verse: number } | null {
  const at = book.p?.[chapter]?.[verse];
  if (at) {
    const [c, v] = at.split(":").map(Number);
    return { chapter: c, verse: v };
  }
  for (const [a, z] of book.j?.[chapter] ?? []) if (verse > a && verse <= z) return { chapter, verse: a };
  return null;
}

/** The number to print beside a verse: "5", "5–7" where verses are printed as one, "1 (51:3)" where the edition counts another way. */
export function verseLabel(r: { v: number; to?: number; n?: string }, own = false): string {
  return `${r.v}${r.to ? `–${r.to}` : ""}${own && r.n ? ` (${r.n})` : ""}`;
}
