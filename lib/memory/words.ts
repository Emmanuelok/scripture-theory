import { breaths } from "@/lib/spoken-lines";

/* ──────────────────────────────────────────────────────────────────
   A passage as words to learn: cut into words, covered a few at a time,
   shown by first letters, put in order, and compared with what was typed.
   No word is changed: joined again, the words are the passage.
────────────────────────────────────────────────────────────────── */

export type Word = {
  /** the word as printed, with its marks */
  t: string;
  /** the word alone, without quotation marks and stops */
  core: string;
  /** what stands between it and the next: a space, or nothing in Chinese */
  gap: string;
};

const EDGES = /^[^\p{L}\p{N}]*|[^\p{L}\p{M}\p{N}]*$/gu;
const HAN = /\p{Script=Han}/u;

type Seg = { segment: string; isWordLike?: boolean };
export function wordsOf(text: string, lang = "en"): Word[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (HAN.test(clean) && typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const Cut = (Intl as unknown as { Segmenter: new (l: string, o: { granularity: "word" }) => { segment(s: string): Iterable<Seg> } }).Segmenter;
    const out: Word[] = [];
    for (const { segment, isWordLike } of new Cut(lang, { granularity: "word" }).segment(clean)) {
      const last = out[out.length - 1];
      if (isWordLike) out.push({ t: segment, core: segment, gap: "" });
      else if (/^\s+$/.test(segment)) { if (last) last.gap = " "; }
      else if (last) last.t += segment;
      else out.push({ t: segment, core: "", gap: "" });
    }
    // an opening mark at the very start belongs to the first word
    if (out.length > 1 && !out[0].core) { out[1].t = out[0].t + out[1].t; out.shift(); }
    return out;
  }
  const out: Word[] = [];
  for (const t of clean.split(" ")) {
    const core = t.replace(EDGES, "");
    if (!core && out.length) out[out.length - 1].t += ` ${t}`;
    else out.push({ t, core, gap: " " });
  }
  if (out.length) out[out.length - 1].gap = "";
  return out;
}
export const joined = (words: Word[]) => words.map((w) => w.t + w.gap).join("");

/** The same order every time, but not the order of the page. */
const scatter = (i: number) => { let h = Math.imul(i + 11, 2654435761); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ (h >>> 13)) >>> 0; };

/** How much is covered: nothing, a quarter, half, three quarters, all. */
export const COVERS = [0, 0.25, 0.5, 0.75, 1] as const;
/** The words that are covered, each step keeping what the one before it covered. Long words go first. */
export function covered(words: Word[], share: number): Set<number> {
  const order = words.map((w, i) => ({ i, k: (w.core.length > 3 ? 0 : 1) * 2 ** 32 + scatter(i) })).filter(({ i }) => words[i].core).sort((a, b) => a.k - b.k);
  return new Set(order.slice(0, Math.round(order.length * share)).map((o) => o.i));
}

/** The first letter of a word, with the marks printed around it. */
export function firstLetter(w: Word): string {
  if (!w.core) return w.t;
  const at = w.t.indexOf(w.core), first = w.core.match(/^\P{M}\p{M}*/u)?.[0] ?? w.core[0];
  return w.t.slice(0, at) + first + w.t.slice(at + w.core.length);
}

/** Letters alike without accents, case or the marks of printing. */
export const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[ɔ]/g, "o").replace(/[ɛ]/g, "e").replace(/[^\p{L}\p{N}]/gu, "");

/** A passage cut into parts to learn one at a time: about this many words in each, ending where a sentence ends if it can. A short passage stays whole. */
export function partsOf(text: string, most = 28): string[] {
  const count = (x: string) => wordsOf(x).length, tie = (l: string[]) => l.join(joint(l[0] ?? ""));
  if (count(text) <= most * 1.5) return [text.replace(/\s+/g, " ").trim()];
  const out: string[][] = []; let now: string[] = [], n = 0;
  const cut = () => { if (now.length) out.push(now); now = []; n = 0; };
  for (const l of breaths(text)) {
    const c = count(l);
    if (n && n + c > most) cut();
    now.push(l); n += c;
    if (n >= most * 0.55 && /[.!?;。！？；।؛][”’"'»)\]]*$/.test(l)) cut();
  }
  cut();
  // a last crumb leans on the part before it
  if (out.length > 1 && count(tie(out[out.length - 1])) < 8) { const last = out.pop()!; out[out.length - 1].push(...last); }
  return out.map(tie);
}
const joint = (s: string) => (HAN.test(s) ? "" : " ");

/** Phrases to put back in order: six at most, none empty. */
export function phrasesOf(text: string, most = 6): string[] {
  let lines = breaths(text, 34);
  if (lines.length < 3) { const w = wordsOf(text), k = Math.max(3, Math.min(5, Math.ceil(w.length / 4))), size = Math.ceil(w.length / k); lines = Array.from({ length: Math.ceil(w.length / size) }, (_, i) => joined(w.slice(i * size, (i + 1) * size)).trim()); }
  while (lines.length > most) {
    // join the two shortest neighbours
    let at = 0; for (let i = 1; i < lines.length - 1; i++) if (lines[i].length + lines[i + 1].length < lines[at].length + lines[at + 1].length) at = i;
    lines.splice(at, 2, lines[at] + joint(lines[at]) + lines[at + 1]);
  }
  return lines;
}
/** The phrases mixed: never already in order. */
export function mixed(n: number, turn = 0): number[] {
  const l = Array.from({ length: n }, (_, i) => i).sort((a, b) => scatter(a * 7 + turn) - scatter(b * 7 + turn));
  return n > 1 && l.every((x, i) => x === i) ? [...l.slice(1), l[0]] : l;
}

export type Check = { /** each word of the passage: right, or missed */ right: boolean[]; /** words typed that are not in the passage, by the place they stand before */ extra: { before: number; t: string }[]; share: number };
/** Compares typed words with the passage: the longest run of words they share, in order. */
export function check(words: Word[], typed: string, lang = "en"): Check {
  const a = words.map((w) => plain(w.core)), mine = wordsOf(typed, lang), b = mine.map((w) => plain(w.core));
  const best = Array.from({ length: a.length + 1 }, () => new Int32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) best[i][j] = a[i] === b[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const right = a.map((w) => !w), extra: Check["extra"] = [];
  for (let i = 0, j = 0; i < a.length || j < b.length;) {
    if (i < a.length && j < b.length && a[i] === b[j]) { right[i] = true; i++; j++; }
    else if (j < b.length && (i >= a.length || best[i][j + 1] >= best[i + 1][j])) { if (mine[j].core) extra.push({ before: i, t: mine[j].t }); j++; }
    else i++;
  }
  const real = a.filter(Boolean).length;
  return { right, extra, share: real ? right.filter((r, i) => r && a[i]).length / real : 0 };
}
