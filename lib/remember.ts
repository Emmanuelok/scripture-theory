import { normalizeText } from "@/lib/bible-search";

/* ──────────────────────────────────────────────────────────────────
   Finding a verse from words half remembered.

   People remember a verse in the words of whichever Bible they first heard
   it in, with a word changed and another left out. So the words are looked
   for in every English Bible we hold at once. Old and new forms of a word
   count as one ("loveth", "loved"; "thee", "you"), a slip of one letter is
   forgiven, rare words count for more than common ones, and a verse that has
   them in the same order comes before one that does not.

   Pure functions, no I/O: lib/server/bible/remember.ts feeds them.
────────────────────────────────────────────────────────────────── */

const SAME: Record<string, string> = {
  thou: "you", thee: "you", ye: "you", yourself: "you", thyself: "you", thy: "your", thine: "your", yours: "your", hath: "have", has: "have", had: "have", hast: "have", doth: "do", does: "do", did: "do", doeth: "do", dost: "do", art: "are", is: "are", was: "are", were: "are", be: "are", am: "are", been: "are", wast: "are",
  shalt: "shall", will: "shall", wilt: "shall", would: "should", unto: "to", upon: "on", saith: "say", said: "say", says: "say", spake: "speak", spoke: "speak", spoken: "speak", yea: "yes", nay: "no", mine: "my", whosoever: "whoever", whatsoever: "whatever", wheresoever: "wherever",
  everlasting: "eternal", heavens: "heaven", brethren: "brother", children: "child", men: "man", women: "woman", feet: "foot", knew: "know", known: "know", came: "come", cometh: "come", gave: "give", given: "give", took: "take", taken: "take", made: "make", went: "go", gone: "go", goeth: "go", saw: "see", seen: "see", wrought: "work", begotten: "beget", rose: "rise", risen: "rise", fell: "fall", fallen: "fall", stood: "stand", found: "find", brought: "bring", thought: "think", held: "hold", kept: "keep", left: "leave", lost: "lose", heard: "hear", taught: "teach", chose: "choose", chosen: "choose", broke: "break", broken: "break", bore: "bear", borne: "bear", ate: "eat", eaten: "eat", drank: "drink", sent: "send", slew: "kill", slain: "kill", slay: "kill", cast: "throw", ghost: "spirit", charity: "love", trespasses: "debt", trespass: "debt", saviour: "savior", neighbour: "neighbor", honour: "honor", labour: "labor", favour: "favor",
  cannot: "not", dont: "not", doesnt: "not", wont: "not", cant: "not", shant: "not", isnt: "not", never: "not",
};
/** One form for a word's many: old endings and new ones fall away. */
export function stem(w: string): string {
  const same = SAME[w]; if (same) return same;
  if (w.length < 4) return w;
  let s = w.replace(/(?:ness|less|ful|ly)$/, "");
  s = s.replace(/ies$/, "y").replace(/ied$/, "y");
  const cut = s.replace(/(?:eth|est|ing|ed|es|s|e)$/, "");
  if (cut.length >= 3) s = cut;
  s = s.replace(/([bdglmnprt])\1$/, "$1");
  return SAME[s] ?? s;
}
export const stemsOf = (t: string) => normalizeText(t).split(" ").filter(Boolean).map(stem);

/** Several Bibles as numbers: every word of every verse, in order. */
export type Store = {
  bibles: string[];
  words: Map<string, number>;
  /** in how many verses each word stands, over all the Bibles */
  df: Uint32Array;
  /** one row of tokens for each Bible, and where each verse begins in it */
  rows: { tokens: Uint16Array; at: Uint32Array }[];
  verses: number;
};
/** `read(bible)` gives every verse in one shared order, "" where the Bible has none. */
export function buildStore(texts: { id: string; verses: string[] }[]): Store {
  const words = new Map<string, number>([["", 0]]), df: number[] = [0], last: number[] = [-1];
  let mark = 0;
  const rows = texts.map(({ verses }) => {
    const at = new Uint32Array(verses.length + 1), all: number[] = [];
    verses.forEach((t, i) => {
      at[i] = all.length; mark++;
      for (const s of t ? stemsOf(t) : []) {
        let n = words.get(s); if (n === undefined) { n = words.size; words.set(s, n); df.push(0); last.push(-1); }
        if (last[n] !== mark) { last[n] = mark; df[n]++; }
        all.push(n);
      }
    });
    at[verses.length] = all.length;
    return { tokens: Uint16Array.from(all), at };
  });
  return { bibles: texts.map((t) => t.id), words, df: Uint32Array.from(df), rows, verses: texts[0]?.verses.length ?? 0 };
}

/** One letter wrong, missing, added or changed places. */
export function near(a: string, b: string): boolean {
  if (a === b) return true;
  const [s, l] = a.length <= b.length ? [a, b] : [b, a]; if (l.length - s.length > 1) return false;
  let i = 0; while (i < s.length && s[i] === l[i]) i++;
  if (s.length === l.length) return s.slice(i + 1) === l.slice(i + 1) || (s[i] === l[i + 1] && s[i + 1] === l[i] && s.slice(i + 2) === l.slice(i + 2));
  return s.slice(i) === l.slice(i + 1);
}

export type Guess = { verse: number; bible: number; /** 0 to 1: how much of what was typed stands there, in order */ share: number };
const MOST = 28;
/** The verses the typed words most likely come from, one line for each verse, best first. */
export function remember(store: Store, typed: string, most = 8): { guesses: Guess[]; words: number } {
  const stems = stemsOf(typed).slice(0, MOST), n = stems.length;
  if (!n) return { guesses: [], words: 0 };
  const size = store.df.length, all = store.verses * store.bibles.length;
  /* which typed words each word of the Bible may stand for */
  const bits = new Int32Array(size), weight = new Float64Array(n), ids: number[][] = [];
  stems.forEach((s, q) => {
    const exact = store.words.get(s), l = exact !== undefined ? [exact] : [];
    if (exact === undefined && s.length > 3) for (const [w, i] of store.words) if (w.length > 2 && near(s, w)) l.push(i);
    ids.push(l);
    const seen = l.reduce((x, i) => Math.max(x, store.df[i]), 0);
    // a word no Bible has counts a little against every verse alike
    weight[q] = seen ? Math.log((all + 1) / (seen + 1)) * (exact === undefined ? 0.8 : 1) : 3;
    for (const i of l) bits[i] |= 1 << q;
  });
  // the same word typed twice is asked for once
  const first = stems.map((s, q) => stems.indexOf(s) === q), total = weight.reduce((x, w, q) => x + (first[q] ? w : 0), 0);
  const sums = new Map<number, number>(), sumOf = (mask: number) => { let v = sums.get(mask); if (v === undefined) { v = 0; for (let q = 0; q < n; q++) if (first[q] && mask & (1 << q)) v += weight[q]; sums.set(mask, v); } return v; };
  const found: { b: number; v: number; sum: number }[] = [];
  store.rows.forEach(({ tokens, at }, b) => {
    const top: { b: number; v: number; sum: number }[] = []; let floor = total * 0.3;
    for (let v = 0; v < store.verses; v++) {
      let mask = 0; for (let i = at[v]; i < at[v + 1]; i++) mask |= bits[tokens[i]];
      if (!mask) continue; const sum = sumOf(mask); if (sum <= floor) continue;
      top.push({ b, v, sum });
      if (top.length >= 90) { top.sort((x, y) => y.sum - x.sum); top.length = 45; floor = top[44].sum; }
    }
    found.push(...top.sort((x, y) => y.sum - x.sum).slice(0, 45));
  });
  const best = new Map<number, Guess>(), whole = weight.reduce((x, w) => x + w, 0);
  for (const { b, v, sum } of found) {
    const { tokens, at } = store.rows[b], row = tokens.subarray(at[v], at[v + 1]), m = row.length;
    /* the heaviest run of typed words that stand here in the same order, and the longest unbroken one */
    let was = new Float64Array(m + 1), run = new Int16Array(m + 1), long = 0;
    for (let q = 0; q < n; q++) {
      const now = new Float64Array(m + 1), here = new Int16Array(m + 1), bit = 1 << q;
      for (let j = 1; j <= m; j++) {
        if (bits[row[j - 1]] & bit) { now[j] = Math.max(was[j - 1] + weight[q], was[j], now[j - 1]); here[j] = run[j - 1] + 1; if (here[j] > long) long = here[j]; }
        else now[j] = Math.max(was[j], now[j - 1]);
      }
      was = now; run = here;
    }
    const share = 0.45 * (sum / total) + 0.45 * (was[m] / whole) + 0.1 * (long / n) - 0.05 * Math.min(1, Math.max(0, m - n) / 40), old = best.get(v);
    if (!old || share > old.share + 1e-9) best.set(v, { verse: v, bible: b, share });
  }
  const guesses = [...best.values()].sort((x, y) => y.share - x.share || x.verse - y.verse).slice(0, most);
  return { guesses, words: n };
}
