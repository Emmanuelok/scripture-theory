import { afterEach, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { BOOKS } from "../scripts/bible/canon.mjs";
import { unpack } from "../scripts/bible/packs.mjs";
import index from "@/data/bibles/reader-packs/index.json";
import { worldEdition, worldEditions } from "@/lib/server/bible/editions";
import { readEdition } from "@/lib/server/bible/world";
import { readPack } from "@/lib/server/bible/reader-pack";

afterEach(() => vi.unstubAllGlobals());

it("resolves only registered local editions and valid references", async () => {
  for (const entry of worldEditions.filter(t => t.id.startsWith("pack-"))) {
    expect(Object.hasOwn(index, entry.id)).toBe(true);
  }
  const nepali = worldEdition("ao-npi_ulb")!;
  expect((await readEdition(nepali, "PSA", "120"))?.text.content.some(b =>
    b.type === "verse" && b.number === 7)).toBe(true);
  expect(await readEdition(nepali, "PSA", "151")).toBeNull();
  expect(await readPack("pack-latbse", "REV", "0")).toBeNull();
  expect(await readPack("pack-latbse", "../GEN")).toBeNull();
  expect(await readPack("../pack-latbse")).toBeNull();
});

for (const [id, info] of Object.entries(index)) {
  it("serves every published chapter locally with preserved verse ranges and notes in " + id, async () => {
    const network = vi.fn().mockRejectedValue(Error("Unexpected network request"));
    vi.stubGlobal("fetch", network);
    const edition = worldEdition(id)!;
    const longForm = info.source === "Emendatio" || id === "pack-eus-duvoisin";
    const expectedCount = longForm ? 1197 : 1189;
    expect(edition).toMatchObject({ scope: "Complete Bible", books: 66, chapters: expectedCount });
    expect(info.sourceHash).toMatch(/^[0-9a-f]{64}$/);
    expect(info.credit.trim()).toBeTruthy();
    expect(info.reference).toMatch(/^https:\/\//);
    const bytes = readFileSync("data/bibles/reader-packs/" + id + ".pack");
    const files = unpack(bytes, info.digest);
    const start = await readEdition(edition);
    expect(start?.books.map(b => b.id)).toEqual(BOOKS.map(b => b.code));
    expect(start?.i).toBe(0);
    expect(start?.j).toBe(0);
    let chapters = 0, verses = 0;
    for (const [i, book] of BOOKS.entries()) {
      const entry = info.books[i];
      expect(createHash("sha256").update(files[i]).digest("hex")).toBe(entry.hash);
      const expected = longForm && book.code === "EST" ? 16 : longForm && book.code === "DAN" ? 14 : book.chapters;
      expect(start!.books[i].chapters).toHaveLength(expected);
      for (let n = 1; n <= expected; n++) {
        const page = await readEdition(edition, book.code, String(n));
        const ref = id + " " + book.code + " " + n;
        if (page?.i !== i || page.j !== n - 1 || page.text.number !== n) throw Error("Misrouted " + ref);
        let last = 0, words = false;
        const notes = page.text.footnotes ?? [];
        const found = new Set<number>();
        for (const block of page.text.content) {
          if (block.type === "line_break") continue;
          for (const piece of block.content) {
            if (typeof piece !== "string" && "noteId" in piece) {
              if (!notes[piece.noteId]?.text.trim()) throw Error("Broken note " + ref);
              found.add(piece.noteId);
            }
          }
          if (block.type !== "verse") continue;
          if (!block.content.length || block.number <= last || (block.through ?? block.number) < block.number) {
            throw Error("Empty or overlapping verse " + ref);
          }
          if (block.content.some(t => typeof t === "string" && /\p{L}/u.test(t))) words = true;
          last = block.through ?? block.number;
          verses++;
        }
        if (!words || notes.length !== found.size) throw Error("Missing text or notes " + ref);
        chapters++;
      }
    }
    expect(chapters).toBe(expectedCount);
    expect(verses).toBe(info.verses);
    expect(network).not.toHaveBeenCalled();
  }, 30000);
}
