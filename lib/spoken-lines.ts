import type { Block } from "@/lib/bible-text";

/* ──────────────────────────────────────────────────────────────────
   A passage cut into lines short enough to say in one breath. Poetry keeps
   the lines its Bible prints; prose is cut only where its own punctuation
   pauses. No word is added, dropped or moved: joined with spaces, the lines
   are the verse again (tests/spoken-lines.test.ts).
────────────────────────────────────────────────────────────────── */

export type SpokenLine = { v: number; t: string };
const BREATH = 64;
const SHORT = 22;
const PAUSE = /(?<=[,;:.!?…—。，；：！？、،؛؟।]["'”’»)\]]*)\s+|(?<=[。，；：！？、])/u;

/** One run of words, in breaths. */
export function breaths(words: string, most = BREATH): string[] {
  const out: string[] = [];
  for (const piece of words.trim().split(PAUSE).filter(Boolean)) {
    const last = out[out.length - 1];
    const joined = last ? (/[。，；：！？、]$/.test(last) ? last + piece : `${last} ${piece}`) : "";
    // a stop ends the breath; a few words alone lean on what came before
    if (last && joined.length <= most && (!/[.!?。！？।]["'”’»)\]]*$/.test(last) || piece.length < SHORT)) out[out.length - 1] = joined;
    else out.push(piece);
  }
  return out;
}

const NOT_SAID = new Set(["s", "s2", "ms", "r", "d", "sp", "b"]);

/** The verses from one number to another, as lines. `v` is the verse the first block goes on with, if it begins in the middle of one. */
export function spokenLines(blocks: Block[], from: number, to: number, v = 0): SpokenLine[] {
  const out: SpokenLine[] = [];
  for (const [kind, runs] of blocks) {
    if (NOT_SAID.has(kind)) {
      // a psalm's title carries the number of its first verse
      for (const r of runs) if (typeof r === "number") v = r;
      continue;
    }
    const poetry = /^(q\d|qs|l\d?)$/.test(kind);
    let line = "";
    const flush = () => {
      const t = line.replace(/\s+/g, " ").trim();
      line = "";
      if (!t || v < from || v > to) return;
      if (poetry && t.length <= 90) out.push({ v, t });
      else for (const b of breaths(t)) out.push({ v, t: b });
    };
    for (const r of runs) {
      if (typeof r === "number") { flush(); v = r; }
      else if (typeof r === "string") line += r;
      else if (r[0] === "j") line += r[1];
    }
    flush();
  }
  return out;
}

/** A prayer from its first word: what stands before the colon of the first verse is the telling, not the praying. */
export function withoutLeadIn(lines: SpokenLine[]): SpokenLine[] {
  const v = lines[0]?.v;
  const i = lines.findIndex((l) => l.v === v && /[:：]/.test(l.t));
  if (i < 0) return lines;
  const rest = lines[i].t.replace(/^[^:：]*[:：]\s*/, "");
  return [...(rest ? [{ v, t: rest }] : []), ...lines.slice(i + 1)];
}

/** Where to stop so that somebody else can finish the line. */
export function begin(line: string): [string, string] {
  const words = line.split(" ");
  if (words.length < 4) return [line, ""];
  const pause = line.search(/[,;:]\s/);
  if (pause > 8 && pause < line.length - 8) return [line.slice(0, pause + 1), line.slice(pause + 2)];
  const half = Math.ceil(words.length / 2);
  return [words.slice(0, half).join(" "), words.slice(half).join(" ")];
}
