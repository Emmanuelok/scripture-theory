import { readFileSync } from "node:fs";
import { brotliDecompressSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { memoryVerses } from "@/data/memory";
import { blockVerses, type BookFile } from "@/lib/bible-text";
import { check, covered, COVERS, firstLetter, joined, mixed, partsOf, phrasesOf, wordsOf } from "@/lib/memory/words";

const tight = (s: string) => s.replace(/\s+/g, "");
const read = (bible: string, book: string, c: number, v: number) => {
  const f = JSON.parse(brotliDecompressSync(readFileSync(`data/bibles/${bible}/${book}.json.br`)).toString()) as BookFile;
  return f.v?.[c - 1]?.[v - 1] ?? (f.b ? blockVerses(f.b[c - 1])[v] : "") ?? "";
};
const texts = [...memoryVerses.map((v) => v.text), ...["CUV", "SVD", "TWIAS", "HCV", "SYNODAL"].map((b) => read(b, "john", 3, 16)).filter(Boolean)];

describe("a passage as words", () => {
  it("adds, drops and moves nothing", () => {
    for (const t of texts) {
      expect(joined(wordsOf(t))).toBe(t.replace(/\s+/g, " ").trim());
      expect(tight(partsOf(t).join(""))).toBe(tight(t)); expect(tight(phrasesOf(t).join(""))).toBe(tight(t));
    }
  });
  it("covers more at each step, and everything at the last", () => {
    for (const t of texts) {
      const w = wordsOf(t); let was = new Set<number>();
      for (const c of COVERS) { const now = covered(w, c); for (const i of was) expect(now.has(i)).toBe(true); was = now; }
      expect(was.size).toBe(w.filter((x) => x.core).length);
    }
  });
  it("shows first letters with the marks around them", () => {
    expect(wordsOf("“Come to Me, all").map(firstLetter)).toEqual(["“C", "t", "M,", "a"]);
  });
  it("mixes phrases so that they are never in order already", () => {
    for (let n = 2; n < 8; n++) for (let t = 0; t < 9; t++) { const m = mixed(n, t); expect([...m].sort()).toEqual(Array.from({ length: n }, (_, i) => i)); expect(m.every((x, i) => x === i)).toBe(false); }
  });
  it("keeps the parts of a long passage short enough to learn", () => {
    const psalm = Array.from({ length: 6 }, (_, i) => read("WEB", "psalms", 23, i + 1)).join(" ");
    const parts = partsOf(psalm); expect(parts.length).toBeGreaterThan(3); for (const p of parts) expect(wordsOf(p).length).toBeLessThan(40);
  });
});
describe("checking what was typed", () => {
  const w = wordsOf("I can do all things through Christ, who strengthens me.");
  it("forgives capitals, stops and accents", () => { expect(check(w, "i can do all things through christ who strengthens me").share).toBe(1); expect(check(wordsOf("Ɔno na ɔyɛ"), "ono na oye").share).toBe(1); });
  it("marks a missed word and an added one, and carries on after them", () => {
    const c = check(w, "I can do things through Jesus Christ who strengthens me");
    expect(c.right.map((r, i) => (r ? "" : w[i].core)).filter(Boolean)).toEqual(["all"]);
    expect(c.extra.map((e) => e.t)).toEqual(["Jesus"]);
  });
  it("says so when nothing was typed", () => { expect(check(w, "").share).toBe(0); });
});
