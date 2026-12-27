import { readFileSync } from "node:fs";
import { brotliDecompressSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { JOURNEYS } from "@/data/journeys";
import { canon } from "@/data/bible/canon";

type Place = { s: string; n: string; x?: [number, number]; v: number[] };
const places = JSON.parse(brotliDecompressSync(readFileSync("data/bibles/study/places-of.json.br")).toString()) as Place[];
const grid = JSON.parse(readFileSync("data/bibles/grid.json", "utf8")) as Record<string, number[]>;
const bySlug = new Map(places.map((p) => [p.s, p]));
const chapterRange = (ref: string): [number, number] => {
  const m = /^(.+) (\d+):(\d+)$/.exec(ref)!, book = canon.find((b) => b.name === m[1])!;
  let at = 0;
  for (const b of canon) { if (b.id === book.id) break; at += grid[b.id].reduce((a, n) => a + n, 0); }
  for (let c = 1; c < Number(m[2]); c++) at += grid[book.id][c - 1];
  return [at, at + grid[book.id][Number(m[2]) - 1]];
};
const versesOf = (p: Place) => { let at = 0; return p.v.map((n) => (at += n)); };

describe("the atlas", () => {
  it("gives every place its own address, the best known one the plain name", () => {
    expect(bySlug.size).toBe(places.length);
    for (const s of ["jerusalem", "egypt", "gilgal", "antioch", "bethlehem", "ramah"]) expect(versesOf(bySlug.get(s)!).length, s).toBeGreaterThanOrEqual(Math.max(...places.filter((p) => new RegExp(`^${s}-\\d$`).test(p.s)).map((p) => p.v.length), 1));
  });
  it("holds every stop of every journey to a place on the map", () => {
    for (const j of JOURNEYS) for (const stop of j.stops) if (stop.at) expect(bySlug.get(stop.at)?.x, `${j.id}: ${stop.at}`).toBeTruthy();
  });
  it("names each stop's place in the chapter it cites", () => {
    // told of, but called by another name in that chapter
    const OTHER = new Set(["jesus: gethsemane"]), wrong: string[] = [];
    for (const j of JOURNEYS) for (const stop of j.stops) {
      if (!stop.at || OTHER.has(`${j.id}: ${stop.at}`)) continue;
      const [a, z] = chapterRange(stop.ref);
      if (!versesOf(bySlug.get(stop.at)!).some((v) => v >= a && v < z)) wrong.push(`${j.id}: ${stop.at} ${stop.ref}`);
    }
    expect(wrong).toEqual([]);
  });
});
