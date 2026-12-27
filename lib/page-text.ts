import type { Block, Run } from "@/lib/bible-text";

/* ──────────────────────────────────────────────────────────────────
   From a chapter's blocks to lines a page can draw.

   A verse may run over several lines of poetry, and a paragraph holds
   several verses; the reader has to be able to mark a verse wherever its
   words fall. So each line is cut into the parts of verses standing in
   it. Pure functions, tested in tests/page-text.test.ts.
────────────────────────────────────────────────────────────────── */

export type Piece =
  | {
      kind: "text" | "jesus";
      text: string;
      /** how far into the words of the verse this piece begins, counted as the word data counts */
      at: number;
      /** whether the character before it was a space (or it opens the verse) */
      open: boolean;
    }
  | { kind: "note"; text: string; letter: string };

/** The words of one verse standing in one line. */
export type Part = { verse: number; first: boolean; last: boolean; pieces: Piece[] };

export type Line =
  | { kind: "heading"; level: 2 | 3; text: string; before: number }
  | { kind: "passages"; refs: string[]; before: number }
  /** a psalm's title. `verse` is set where the edition counts it as part of verse 1 */
  | { kind: "title"; pieces: Piece[]; numbered: boolean }
  | { kind: "speaker"; text: string; before: number }
  | { kind: "gap" }
  | { kind: "verse"; style: LineStyle; parts: Part[] };

export type LineStyle = "p" | "m" | "q1" | "q2" | "q3" | "l" | "l2" | "qs" | "row";

const STYLE: Record<string, LineStyle> = { p: "p", m: "m", q1: "q1", q2: "q2", q3: "q3", l: "l", l2: "l2", qs: "qs" };

/** a, b … z, aa, ab … */
export function noteLetter(i: number): string {
  return i < 26 ? String.fromCharCode(97 + i) : noteLetter(Math.floor(i / 26) - 1) + noteLetter(i % 26);
}

const plain = (runs: Run[]) => runs.map((r) => (typeof r === "string" ? r : typeof r === "number" ? "" : r[0] === "j" ? r[1] : "")).join("").replace(/\s+/g, " ").trim();

/** Where each verse has got to: characters so far, once runs of spaces are made one. */
type Count = { n: number; space: boolean };

/** The place of every character of a piece in the words of its verse; -1 for a space that is not counted. */
export function places(piece: { text: string; at: number; open: boolean }): number[] {
  const out: number[] = [];
  let n = piece.at;
  let space = piece.open;
  for (const ch of piece.text) {
    const isSpace = /\s/.test(ch);
    if (isSpace && space) out.push(-1);
    else out.push(n++);
    for (let k = 1; k < ch.length; k++) out.push(n++); // letters outside the first plane count twice, as in the data
    space = isSpace;
  }
  return out;
}
function advance(c: Count, text: string) {
  for (const ch of text) {
    const isSpace = /\s/.test(ch);
    if (!(isSpace && c.space)) c.n += ch.length;
    c.space = isSpace;
  }
}

/**
 * @param opts.paragraphs false where the edition came to us as bare verses; they are then run together
 * @param opts.byVerse    every verse on a line of its own
 */
export function pageLines(blocks: Block[], opts: { paragraphs?: boolean; byVerse?: boolean } = {}): Line[] {
  const lines: Line[] = [];
  const counts = new Map<number, Count>();
  const lastPart = new Map<number, Part>();
  let verse = 0;
  let notes = 0;
  const run = !opts.byVerse && opts.paragraphs === false;

  const piecesOf = (runs: Run[], key: number, into: Piece[]) => {
    for (const r of runs) {
      if (typeof r === "number") continue;
      if (typeof r === "string" || r[0] === "j") {
        const text = typeof r === "string" ? r : r[1];
        if (!text) continue;
        const c = counts.get(key) ?? { n: 0, space: true };
        counts.set(key, c);
        into.push({ kind: typeof r === "string" ? "text" : "jesus", text, at: c.n, open: c.space });
        advance(c, text);
      } else into.push({ kind: "note", text: r[1], letter: noteLetter(notes++) });
    }
  };
  /** the verse that the next words belong to, for a heading */
  const nextVerse = (from: number) => {
    for (let i = from; i < blocks.length; i++) for (const r of blocks[i][1]) if (typeof r === "number") return r;
    return verse;
  };

  blocks.forEach(([kind, runs], i) => {
    if (kind === "b") {
      if (!opts.byVerse && lines.length && lines[lines.length - 1].kind !== "gap") lines.push({ kind: "gap" });
      return;
    }
    if (kind === "s" || kind === "s2" || kind === "ms") {
      const text = plain(runs);
      if (text) lines.push({ kind: "heading", level: kind === "s2" ? 3 : 2, text, before: nextVerse(i + 1) });
      return;
    }
    if (kind === "r") {
      const refs = plain(runs).replace(/^\(|\)$/g, "").split(/;\s*/).filter(Boolean);
      if (refs.length) lines.push({ kind: "passages", refs, before: nextVerse(i + 1) });
      return;
    }
    if (kind === "sp") {
      const text = plain(runs);
      if (text) lines.push({ kind: "speaker", text, before: nextVerse(i) });
      return;
    }
    if (kind === "d") {
      const pieces: Piece[] = [];
      piecesOf(runs, 0, pieces);
      const n = runs.find((r): r is number => typeof r === "number");
      if (n) verse = n;
      lines.push({ kind: "title", pieces, numbered: n !== undefined });
      return;
    }

    const style = STYLE[kind] ?? "p";
    const parts: Part[] = [];
    let part: Part | null = null;
    const begin = (v: number) => {
      const before = lastPart.get(v);
      if (before) before.last = false;
      part = { verse: v, first: !before, last: true, pieces: [] };
      lastPart.set(v, part);
      parts.push(part);
    };
    // Lines of one verse are joined by a space in the word data.
    const c = counts.get(verse);
    if (c && c.n && !c.space) advance(c, " ");
    for (const r of runs) {
      if (typeof r === "number") {
        verse = r;
        begin(r);
        continue;
      }
      if (!part) begin(verse || 1);
      piecesOf([r], verse || 1, part!.pieces);
    }
    if (!parts.length) return;

    const prev = lines[lines.length - 1];
    if (opts.byVerse) {
      for (const p of parts) {
        const at = lines[lines.length - 1];
        if (!p.first && at?.kind === "verse" && at.parts[0].verse === p.verse) {
          at.parts[0].pieces.push({ kind: "text", text: " ", at: -1, open: true }, ...p.pieces);
          at.parts[0].last = p.last;
          lastPart.set(p.verse, at.parts[0]);
        } else lines.push({ kind: "verse", style: "row", parts: [p] });
      }
    } else if (run && prev?.kind === "verse") prev.parts.push(...parts);
    else lines.push({ kind: "verse", style, parts });
  });
  while (lines.length && lines[lines.length - 1].kind === "gap") lines.pop();
  return lines;
}
