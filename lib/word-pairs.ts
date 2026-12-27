/* ──────────────────────────────────────────────────────────────────
   Which word of one language goes with which word of another.

   Nobody told this file what any word means. It counts: two words that keep
   turning up in the same verses, across the whole Bible in both languages,
   most likely stand for one another. "Nkwa" stands in 765 verses of the Twi
   Bible, and in 304 of them the English says "life".

   That is evidence, not a dictionary, and the page says so. Pure functions,
   so the tests can run them on any two Bibles.
────────────────────────────────────────────────────────────────── */

/** Word → the verses it stands in, as rising numbers. */
export type Places = { at: Map<string, Uint16Array>; verses: number; bytes: number };
/** A word where it stands in the printed line. */
export type Mark = { w: string; from: number; to: number };
export type Pair = {
  /** which marks of the first line, and of the second */
  a: number[];
  b: number[];
  /** verses that hold both, and verses that hold the first */
  both: number;
  of: number;
};

const WORD = /[\p{L}\p{M}]+(?:['’ʼ-][\p{L}\p{M}]+)*/gu;
const POINTS = /[\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g;
let han: Intl.Segmenter | null = null;

/** The words of a line, each in one plain form, and where they stand. */
export function wordsOf(line: string, script: string): Mark[] {
  const out: Mark[] = [];
  if (script.startsWith("Han")) {
    han ??= new Intl.Segmenter("zh", { granularity: "word" });
    for (const s of han.segment(line)) if (s.isWordLike) out.push({ w: s.segment, from: s.index, to: s.index + s.segment.length });
    return out;
  }
  for (const m of line.matchAll(WORD)) {
    let w = m[0].toLowerCase().normalize("NFC").replace(/[’ʼ]/g, "'");
    if (script.startsWith("Arabic")) w = w.replace(POINTS, "").replace(/ٱ/g, "ا");
    out.push({ w, from: m.index, to: m.index + m[0].length });
  }
  return out;
}

export class PlacesBuilder {
  private at = new Map<string, number[]>();
  constructor(private script: string) {}
  add(verse: number, line: string) {
    for (const w of new Set(wordsOf(line, this.script).map((m) => m.w))) {
      const p = this.at.get(w);
      if (p) p.push(verse);
      else this.at.set(w, [verse]);
    }
  }
  done(verses: number): Places {
    const at = new Map<string, Uint16Array>();
    let bytes = 0;
    for (const [w, p] of this.at) {
      at.set(w, Uint16Array.from(p));
      bytes += p.length * 2 + w.length * 2 + 120;
    }
    this.at.clear();
    return { at, verses, bytes };
  }
}

function shared(a: Uint16Array, b: Uint16Array): number {
  let i = 0, j = 0, n = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { n++; i++; j++; }
    else if (a[i] < b[j]) i++;
    else j++;
  }
  return n;
}

/** Words such as "the" and "and" stand in so many verses that they keep company with everything. */
const EVERYWHERE = 0.24;

/** The pairs in one verse, surest first. A word is given one partner; a word nobody can place is left alone. */
export function pairsIn(a: Mark[], b: Mark[], A: Places, B: Places): Pair[] {
  const group = (marks: Mark[]) => {
    const g = new Map<string, number[]>();
    marks.forEach((m, i) => { const l = g.get(m.w); if (l) l.push(i); else g.set(m.w, [i]); });
    return g;
  };
  const ga = group(a), gb = group(b);
  const found: { a: string; b: string; close: number; both: number; of: number }[] = [];
  for (const wa of ga.keys()) {
    const pa = A.at.get(wa);
    if (!pa || pa.length > A.verses * EVERYWHERE) continue;
    for (const wb of gb.keys()) {
      const pb = B.at.get(wb);
      if (!pb || pb.length > B.verses * EVERYWHERE) continue;
      const both = shared(pa, pb);
      if (both < 2) continue;
      // twice as often as chance would have it, at the least
      if (both * A.verses < 2 * pa.length * pb.length) continue;
      const close = (2 * both) / (pa.length + pb.length);
      if (close < 0.15 && !(both >= 3 && both / pa.length >= 0.6)) continue;
      found.push({ a: wa, b: wb, close, both, of: pa.length });
    }
  }
  found.sort((x, y) => y.close - x.close || y.both - x.both);
  const usedA = new Set<string>(), usedB = new Set<string>(), out: Pair[] = [];
  for (const f of found) {
    if (usedA.has(f.a) || usedB.has(f.b)) continue;
    usedA.add(f.a);
    usedB.add(f.b);
    out.push({ a: ga.get(f.a)!, b: gb.get(f.b)!, both: f.both, of: f.of });
  }
  return out;
}
