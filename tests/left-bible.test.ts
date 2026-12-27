import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/bible/whole/[translation]/route";
import { bundledTranslations, translations } from "@/data/bible/translations";
import { chapterRows } from "@/lib/bible-text";
import { coverIn, lock, pageOf, type Cover } from "@/lib/left-bible";
import { bookFile } from "@/lib/server/bible/store";

const viewer = readFileSync(join(process.cwd(), "public/leave/viewer.js"), "utf8");
type Whole = { books: [string, string, string[][]][]; lang: string; dir: string; attribution: string };
const whole = async (id: string) => GET(new Request(`http://localhost/api/bible/whole/${id}`, { headers: { "x-forwarded-for": `10.1.${id.length}.${id.charCodeAt(0)}` } }), { params: Promise.resolve({ translation: id }) });

/** The viewer as a browser would run it, with no page open. */
function openViewer() {
  const window: Record<string, unknown> = { crypto: globalThis.crypto };
  vm.runInNewContext(viewer, { window, document: { getElementById: () => null, createElement: () => ({}) }, TextEncoder, DecompressionStream, Response, Blob, Promise, atob, Uint8Array, Error, setTimeout });
  return (window.LeftBible as { unlock: (box: Cover["box"], words: string) => Promise<unknown> }).unlock;
}

describe("the Bible somebody leaves", () => {
  it("holds every verse exactly as the Bible file has it", async () => {
    for (const id of ["BSB", "KJV", "SVD"].filter((x) => (bundledTranslations as string[]).includes(x))) {
      const json = (await (await whole(id)).json()) as Whole;
      expect(json.books).toHaveLength(66);
      for (const book of ["genesis", "psalms", "john", "revelation"]) {
        const kept = json.books.find(([b]) => b === book)![2];
        const file = await bookFile(id as "BSB", book);
        kept.forEach((verses, i) => {
          for (const r of chapterRows(file, i + 1)) expect(verses[r.v - 1], `${id} ${book} ${i + 1}:${r.v}`).toBe(r.t);
        });
      }
    }
  }, 30_000);

  it("is only made from Bibles a reader may keep a copy of", async () => {
    for (const id of bundledTranslations.filter((x) => !translations[x].mayKeep)) expect((await whole(id)).status, id).toBe(404);
    expect((await whole("nothing")).status).toBe(404);
  });

  it("opens with the words, and only with the words", async () => {
    const inside = { books: [["john", "John", [["In the beginning"]]]], letter: "Dear Ama, </script> & “всё”", sign: "M10 20L11 20L40 60", notes: [{ b: "john", c: 1, v: 1, k: "amber", t: "Fɛ sɛ" }] };
    const box = await lock(inside, " the river Pra ", 20_000);
    const cover: Cover = { to: "Ama </script><b>", from: "Nana", day: "December 27, 2026", hint: "Where we fished", picture: "", box };
    const page = pageOf(cover, viewer, ".lv{}", "https://example.test");
    // nothing private can be read without the words, and a name cannot break out of the page
    expect(page).not.toContain("Dear Ama");
    expect(page).not.toContain("</script><b>");
    expect(page.match(/<\/script>/g)).toHaveLength(2);
    const read = coverIn(page)!;
    expect(read).toEqual(cover);
    const unlock = openViewer();
    expect(JSON.parse(JSON.stringify(await unlock(read.box, "the river Pra")))).toEqual(inside);
    await expect(unlock(read.box, "the river Volta")).rejects.toBeTruthy();
    // the same words never make the same lock twice
    expect((await lock(inside, "the river Pra", 1000)).salt).not.toBe(box.salt);
  });

  it("turns away a file that is not one of ours", () => {
    expect(coverIn("<html><body>hello</body></html>")).toBeNull();
    expect(coverIn('<script id="left-bible" type="application/json">{"box":{}}</script>')).toBeNull();
  });
});
