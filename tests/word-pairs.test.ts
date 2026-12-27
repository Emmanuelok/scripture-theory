import { describe, expect, it } from "vitest";
import { pairsIn, PlacesBuilder, wordsOf } from "@/lib/word-pairs";
import { corpus } from "../scripts/bible/read.mjs";
import { translations, type BundledId } from "@/data/bible/translations";

const grid = corpus("BSB") as Record<string, string[][]>;
function places(id: BundledId) {
  const text = (id === "BSB" ? grid : corpus(id)) as Record<string, string[][]>;
  const b = new PlacesBuilder(translations[id].script);
  let at = 0;
  for (const book of Object.keys(grid)) grid[book].forEach((ch, c) => ch.forEach((_, v) => { b.add(at++, text[book]?.[c]?.[v] ?? ""); }));
  return { text, places: b.done(at) };
}

describe("words that keep company", () => {
  const E = places("BSB");
  const pairs = (id: BundledId, book: string, chapter: number, verse: number) => {
    const O = places(id);
    const la = O.text[book][chapter - 1][verse - 1], lb = grid[book][chapter - 1][verse - 1];
    const a = wordsOf(la, translations[id].script), b = wordsOf(lb, "Latin");
    for (const m of a) expect(la.slice(m.from, m.to).length).toBeGreaterThan(0);
    return Object.fromEntries(pairsIn(a, b, O.places, E.places).map((p) => [a[p.a[0]].w, b[p.b[0]].w]));
  };
  it("finds the partners a speaker would name", () => {
    expect(pairs("TWIAS", "john", 3, 16)).toMatchObject({ onyankopɔn: "god", ewiase: "world", nkwa: "life", ba: "son" });
    expect(pairs("RVR1909", "john", 3, 16)).toMatchObject({ dios: "god", mundo: "world", hijo: "son", vida: "life", eterna: "eternal" });
    expect(pairs("CUV", "psalms", 23, 4)).toMatchObject({ 杖: "staff", 安慰: "comfort" });
    expect(pairs("SVD", "psalms", 23, 4)).toMatchObject({ وادي: "valley", الموت: "death" });
  }, 60_000);
  it("gives no partner to the words that stand everywhere", () => {
    const got = pairs("TWIAS", "psalms", 23, 1);
    expect(got.ne).toBeUndefined();
    expect(Object.values(got)).not.toContain("the");
  }, 30_000);
});
