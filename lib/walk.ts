import lengths from "@/data/bible/lengths.json";
import { getBook } from "@/data/bible/canon";
import type { Block } from "@/lib/bible-text";
import { formatReference } from "@/lib/reference";
import { spokenLines, type SpokenLine } from "@/lib/spoken-lines";

/* ──────────────────────────────────────────────────────────────────
   "How long have you?" — a time with God laid out to fit it.

   Rules in code, no AI: a stillness, a psalm, the next part of the reader's
   own plan, a verse to learn, the prayer, the people they carry, today's
   nation, quiet, and a blessing to go out with. A reading is cut only where
   its own Bible prints a break, and what is left waits for next time: nothing
   is ever owed.
────────────────────────────────────────────────────────────────── */

export const LENGTHS = [5, 15, 30, 60] as const;
export type Minutes = (typeof LENGTHS)[number];

/** Words read in a second, to oneself and by a voice. */
export const PACE = { quiet: 200 / 60, aloud: 140 / 60 };

export type Line = SpokenLine & { poetry: boolean; para: number };
/** As much as fits on a screen or two, under its own heading. */
export type Piece = { book: string; chapter: number; from: number; to: number; /** the chapter ends with it */ end?: true; heading?: string; words: number; lines: Line[] };
export type Reading = { kind: "psalm" | "word" | "gospel"; name: string; pieces: Piece[]; secs: number };
export type Step =
  | { kind: "still"; secs: number }
  | Reading
  | { kind: "learn"; secs: number }
  | { kind: "prayer"; secs: number }
  | { kind: "people"; names: { id: string; name: string; note?: string }[]; secs: number }
  | { kind: "nation"; points: number; secs: number }
  | { kind: "listen"; secs: number }
  | { kind: "sent"; secs: number };

type Shape = { still: number; psalm: number; word: number; gospel: number; learn: number; prayer: number; people: number; nation: number; points: number; listen: number; sent: number };
const SHAPE: Record<Minutes, Shape> = {
  5: { still: 20, psalm: 0, word: 170, gospel: 0, learn: 0, prayer: 35, people: 1, nation: 30, points: 1, listen: 0, sent: 15 },
  15: { still: 40, psalm: 130, word: 420, gospel: 0, learn: 50, prayer: 60, people: 3, nation: 60, points: 2, listen: 0, sent: 20 },
  30: { still: 60, psalm: 220, word: 880, gospel: 0, learn: 80, prayer: 90, people: 5, nation: 90, points: 3, listen: 150, sent: 20 },
  60: { still: 90, psalm: 360, word: 1380, gospel: 500, learn: 120, prayer: 120, people: 8, nation: 120, points: 5, listen: 480, sent: 20 },
};
export const shapeOf = (m: Minutes) => SHAPE[m];
export const PERSON_SECS = 25;

const count = (t: string) => t.split(/\s+/).filter(Boolean).length;
const HEADING = /^(s|s2|ms)$/;
const MOST_IN_PIECE = 190;

/** A chapter in pieces: cut at its headings, and where a part runs long, between two paragraphs or verses. */
export function piecesOf(book: string, chapter: number, blocks: Block[], from = 1, to = 200): Piece[] {
  const out: Piece[] = [];
  let heading: string | undefined, lines: Line[] = [], v = 0, para = 0;
  const close = () => {
    if (lines.length) out.push({ book, chapter, from: lines[0].v, to: lines[lines.length - 1].v, ...(heading ? { heading } : {}), words: lines.reduce((n, l) => n + count(l.t), 0), lines });
    if (lines.length) heading = undefined;
    lines = [];
  };
  for (const block of blocks) {
    const [kind, runs] = block;
    if (HEADING.test(kind)) {
      close();
      heading = runs.filter((r): r is string => typeof r === "string").join("").trim() || undefined;
      continue;
    }
    const mine = spokenLines([block], from, to, v);
    for (const r of runs) if (typeof r === "number") v = r;
    para++;
    const poetry = /^(q\d|qs|l\d?)$/.test(kind);
    for (const l of mine) {
      const last = lines[lines.length - 1];
      if (last && last.v !== l.v && lines.reduce((n, x) => n + count(x.t), 0) + count(l.t) > MOST_IN_PIECE) close();
      lines.push({ ...l, poetry, para });
    }
  }
  close();
  // a verse or two left alone at the end of a part goes back to the part it came from
  for (let i = out.length - 1; i > 0; i--) {
    const a = out[i - 1], z = out[i];
    if (z.heading || z.words >= 45 || a.words + z.words > 250) continue;
    out.splice(i - 1, 2, { ...a, to: z.to, words: a.words + z.words, lines: [...a.lines, ...z.lines] });
  }
  if (to >= 200 && out.length) out[out.length - 1].end = true;
  return out;
}

/** As many pieces as fit, never fewer than one. `rest` is where the reading goes on another day. */
export function fit(pieces: Piece[], most: number): { pieces: Piece[]; rest: Piece | null } {
  const out: Piece[] = [];
  let words = 0;
  for (const p of pieces) {
    if (out.length && words + p.words > most) return { pieces: out, rest: p };
    out.push(p);
    words += p.words;
  }
  return { pieces: out, rest: null };
}

export const wordsIn = (pieces: Piece[]) => pieces.reduce((n, p) => n + p.words, 0);
export const chapterWords = (book: string, chapter: number): number => (lengths as Record<string, number[]>)[book]?.[chapter - 1] ?? 0;

/** "Mark 4:1–20", "Genesis 50 to Exodus 2" */
export function nameOf(pieces: Piece[]): string {
  const a = pieces[0], z = pieces[pieces.length - 1];
  if (!a) return "";
  const book = (id: string) => getBook(id)?.name ?? id;
  if (a.book === z.book) return formatReference(book(a.book), { chapter: a.chapter, verse: a.from }, { chapter: z.chapter, verse: z.to }, a.from === 1 && Boolean(z.end));
  return `${formatReference(book(a.book), { chapter: a.chapter, verse: a.from })} to ${formatReference(book(z.book), { chapter: z.chapter, verse: z.to })}`;
}

/** The psalm for a day: the old round of five to a day of the month (on the 7th: 7, 37, 67, 97, 127), one of them each month. In five months all 150 are read. */
export function psalmFor(day: number, month: number): number {
  const five = [0, 30, 60, 90, 120].map((n) => day + n).filter((n) => n <= 150);
  return five[month % five.length];
}

const GOSPELS = ["matthew", "mark", "luke", "john"];
/** The gospels from end to end, begun a chapter further each day, four times a year. A chapter the plan reads today is passed over. */
export function gospelsFrom(dayOfYear: number, words: number, not: { book: string; chapter: number }[] = []): { book: string; chapter: number }[] {
  const all = GOSPELS.flatMap((book) => Array.from({ length: getBook(book)?.chapters ?? 0 }, (_, i) => ({ book, chapter: i + 1 })));
  const out: typeof all = [];
  for (let i = 0, n = 0; i < all.length && n < words; i++) {
    const c = all[(dayOfYear - 1 + i + all.length) % all.length];
    if (not.some((x) => x.book === c.book && x.chapter === c.chapter)) continue;
    out.push(c);
    n += chapterWords(c.book, c.chapter);
  }
  return out;
}

export type Given = {
  minutes: Minutes;
  aloud: boolean;
  psalm: Piece[];
  /** What is left of today's reading, from where the reader stopped. */
  word: Piece[];
  gospel: Piece[];
  verse: boolean;
  people: { id: string; name: string; note?: string }[];
};
export type Walk = { steps: Step[]; secs: number; rest: Piece | null };

const reading = (kind: Reading["kind"], pieces: Piece[], pace: number): Reading => ({ kind, name: nameOf(pieces), pieces, secs: Math.round(wordsIn(pieces) / pace) });

export function lay({ minutes, aloud, psalm, word, gospel, verse, people }: Given): Walk {
  const s = SHAPE[minutes], pace = aloud ? PACE.aloud : PACE.quiet;
  const names = people.slice(0, s.people);
  const steps: Step[] = [{ kind: "still", secs: s.still }];
  // what one reading doesn't use, the next may
  let left = 0;
  const read = (kind: Reading["kind"], pieces: Piece[], secs: number) => {
    const got = fit(pieces, (secs + left) * pace);
    const step = reading(kind, got.pieces, pace);
    left = Math.max(0, secs + left - step.secs);
    steps.push(step);
    return got.rest;
  };
  if (s.psalm && psalm.length) read("psalm", psalm, s.psalm);
  else left += s.psalm;
  let rest: Piece | null = null;
  if (word.length) rest = read("word", word, s.word);
  else left += s.word;
  if (minutes >= 30 && gospel.length && (s.gospel + left) * pace >= gospel[0].words) read("gospel", gospel, s.gospel);
  if (s.learn && verse) steps.push({ kind: "learn", secs: s.learn });
  steps.push({ kind: "prayer", secs: s.prayer });
  if (names.length) steps.push({ kind: "people", names, secs: names.length * PERSON_SECS });
  steps.push({ kind: "nation", points: s.points, secs: s.nation });
  // what a short reading leaves over is given to quiet, up to a quarter of the time
  const used = steps.reduce((n, x) => n + x.secs, 0) + s.sent;
  const quiet = Math.min(Math.max(s.listen, minutes * 60 - used), minutes * 15);
  if (quiet >= 45) steps.push({ kind: "listen", secs: Math.round(quiet / 15) * 15 });
  steps.push({ kind: "sent", secs: s.sent });
  return { steps, secs: steps.reduce((n, x) => n + x.secs, 0), rest };
}
