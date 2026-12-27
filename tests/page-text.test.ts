import { readFileSync } from "node:fs";
import { brotliDecompressSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { noteLetter, pageLines, places, type Line } from "@/lib/page-text";
import { chapterBlocks, chapterRows, type BookFile } from "@/lib/bible-text";
import { canon } from "@/data/bible/canon";

const file = (id: string, book: string) => JSON.parse(brotliDecompressSync(readFileSync(`data/bibles/${id}/${book}.json.br`)).toString()) as BookFile;

/** The words of each verse, read back off the lines by the places the pieces say they stand at. */
function readBack(lines: Line[]) {
  const out: Record<number, string[]> = {};
  for (const line of lines) {
    if (line.kind !== "verse") continue;
    for (const part of line.parts) {
      const letters = (out[part.verse] ??= []);
      for (const p of part.pieces) {
        if (p.kind === "note" || p.at < 0) continue;
        const at = places(p);
        for (let i = 0; i < p.text.length; i++) if (at[i] >= 0) letters[at[i]] = /\s/.test(p.text[i]) ? " " : p.text[i];
      }
    }
  }
  return Object.fromEntries(Object.entries(out).map(([v, l]) => [v, Array.from(l, (x) => x ?? " ").join("").trim()]));
}

describe("a chapter as lines", () => {
  it("letters its notes a to z, then aa", () => {
    expect([0, 25, 26, 27, 52].map(noteLetter)).toEqual(["a", "z", "aa", "ab", "ba"]);
  });

  it("puts every word of every verse at the place the word data counts it, in the whole BSB", () => {
    for (const b of canon) {
      const f = file("BSB", b.id);
      for (let c = 1; c <= b.chapters; c++) {
        const want = Object.fromEntries(chapterRows(f, c).map((r) => [r.v, r.t]));
        for (const byVerse of [false, true]) {
          const got = readBack(pageLines(chapterBlocks(f, c), { byVerse }));
          for (const v of Object.keys(got)) if (!got[Number(v)]) delete got[Number(v)];
          expect(got, `${b.id} ${c} ${byVerse}`).toEqual(want);
        }
      }
    }
  });

  it("marks the first and last part of a verse that runs over several lines", () => {
    const lines = pageLines(chapterBlocks(file("BSB", "psalms"), 23));
    const parts = lines.flatMap((l) => (l.kind === "verse" ? l.parts : [])).filter((p) => p.verse === 3);
    expect(parts.length).toBe(3);
    expect(parts.map((p) => [p.first, p.last])).toEqual([[true, false], [false, false], [false, true]]);
    expect(lines[0]).toMatchObject({ kind: "heading", text: "The LORD Is My Shepherd" });
  });

  it("gives one line for each verse when asked", () => {
    const lines = pageLines(chapterBlocks(file("BSB", "psalms"), 23), { byVerse: true }).filter((l) => l.kind === "verse");
    expect(lines.length).toBe(6);
  });

  it("runs the verses of an edition without paragraphs together", () => {
    const lines = pageLines([["p", [1, "One."]], ["p", [2, "Two."]], ["s", ["A heading"]], ["p", [3, "Three."]]], { paragraphs: false });
    expect(lines.map((l) => l.kind)).toEqual(["verse", "heading", "verse"]);
  });
});
