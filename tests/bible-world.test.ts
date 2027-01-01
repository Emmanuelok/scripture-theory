import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as editions } from "@/app/api/bible/editions/route";
import { editionPath } from "@/lib/bible-catalogue";
import { availableTranslations, translations } from "@/lib/bible";
import { worldEdition, worldEditions } from "@/lib/server/bible/editions";
import { plainBooks, readEdition } from "@/lib/server/bible/world";
import { alignedBooks } from "@/lib/server/bible/aligned";
import codes from "@/data/bibles/language-codes.json";

afterEach(() => { vi.unstubAllGlobals(); });

describe("on-site Bible editions", () => {
  it("includes only internal destinations and counts languages, not scripts or spellings", async () => {
    const data = await editions().json();
    expect(data.editions).toHaveLength(data.totals.editions);
    expect(new Set(data.editions.map((t: { id: string }) => t.id)).size).toBe(data.totals.editions);
    for (const row of data.editions) expect(row.href).toMatch(/^\/bible\/(?:translations\?q=|editions\/)/);
    const standard = availableTranslations().map(id => translations[id]);
    const languages = standard.map(t => (codes as Record<string, string>)[t.iso.split("-")[0]]);
    expect(data.totals.languages).toBe(new Set([...languages, ...worldEditions.map(t => t.iso)]).size);
    expect(data.totals.english).toBe(languages.filter(l => l === "eng").length + worldEditions.filter(t => t.iso === "eng").length);
    expect(data.totals.bibles + data.totals.newTestaments + data.totals.oldTestaments + data.totals.collections).toBe(data.totals.editions);
    expect(data.totals.offline).toBe(standard.filter(t => t.bundled).length);
    expect(worldEdition("crossway-esv")).toBeUndefined();
    expect(worldEdition("../")).toBeUndefined();
  });

  it("records coverage and rights and never publishes a reading URL", () => {
    for (const t of worldEditions) {
      expect(t.id).toMatch(/^(?:(?:ao|gb|sm|pd|nl|sc|pack|eb)-[\w-]+|pdf-khm-ulb|pdf-kng-1905)$/);
      expect(t.iso).toMatch(/^[a-z]{3}$/);
      expect(t.name && t.language && t.publisher && t.license && t.abbrev, t.id).toBeTruthy();
      expect(t.books > 0 && t.chapters >= t.books, t.id).toBe(true);
      expect(JSON.stringify(t)).not.toMatch(/https?:\/\/|"url":/i);
      if (t.scope === "Complete Bible") expect(t.books >= 66 && t.chapters >= 1189, t.id).toBe(true);
    }
    expect(editionPath("ao-eng_gnv", "JHN", 3)).toBe("/bible/editions/ao-eng_gnv?book=JHN&chapter=3");
  });

  it("opens a specific chapter with its own script, notes and verse order", async () => {
    const edition = worldEdition("ao-eng_gnv")!;
    const translation = { id: "eng_gnv" };
    const book = { id: "JHN", name: "John", numberOfChapters: 2, firstChapterNumber: 2, lastChapterNumber: 3, totalNumberOfVerses: 2 };
    const chapter = { number: 3, content: [
      { type: "heading", content: ["Heading"] },
      { type: "verse", number: 16, content: ["A ", { text: "word" }, { noteId: 0 }] },
    ], footnotes: [{ noteId: 0, text: "A note" }] };
    const fetcher = vi.fn()
      .mockResolvedValueOnce(Response.json({ translation, books: [book] }))
      .mockResolvedValueOnce(Response.json({ translation, book, chapter }));
    vi.stubGlobal("fetch", fetcher);
    const page = await readEdition(edition, "JHN", "3");
    expect(page?.text).toEqual(chapter);
    expect(page?.books).toEqual([{ id: "JHN", name: "John", chapters: [2, 3] }]);
    expect(await readEdition(edition, "JHN", "1")).toBeNull();
    expect(await readEdition(edition, "../")).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher.mock.calls[1][0]).toBe("https://bible.helloao.org/api/eng_gnv/JHN/3.json");
  });

  it("loads the selected book in a chapter-based English edition", async () => {
    const edition = worldEdition("sc-murdock")!;
    const fetcher = vi.fn()
      .mockResolvedValueOnce(Response.json({ id: "murdock", books: [{ name: "John", slug: "john", chapters: 21 }] }))
      .mockResolvedValueOnce(Response.json({ translation: "murdock", book: "john", chapter: 3, verses: [{ verse: 16, text: "Verse" }] }));
    vi.stubGlobal("fetch", fetcher);
    const result = await readEdition(edition, "john", "3");
    expect(result?.text.content).toEqual([{ type: "verse", number: 16, content: ["Verse"] }]);
    expect(fetcher.mock.calls[1][0]).toMatch(/translations\/murdock\/john\/3.json$/);
  });

  it("rejects another edition and retries after an outage without substituting a text", async () => {
    const edition = worldEdition("ao-eng_msb")!;
    const fetcher = vi.fn().mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ translation: { id: "other" }, books: [] }));
    vi.stubGlobal("fetch", fetcher);
    await expect(readEdition(edition)).rejects.toThrow("Missing text");
    await expect(readEdition(edition)).rejects.toThrow("Wrong edition");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("omits empty chapters and keeps verse ranges in aligned translations", () => {
    const books = plainBooks([{ name: "Mark", chapters: [
      { chapter: 1, verses: [{ verse: 1, text: "" }] },
      { chapter: 4, verses: [{ verse: 1, text: "Text" }] },
    ] }]);
    expect(books[0].chapters).toEqual([4]);
    const aligned = alignedBooks("\nJoined\n<range>\n\nNext", ["GEN 1:1", "GEN 1:2", "GEN 1:3", "GEN 2:1", "GEN 3:1"]);
    expect(aligned[0].chapters).toEqual([1, 3]);
    expect(aligned[0].text.get(1)?.content[0]).toMatchObject({ number: 2, through: 3 });
  });
});


describe("pinned native editions", () => {
  const expected = [
    ["eb-nldow", 81, 1369],
    ["eb-zul", 66, 1189],
  ] as const;
  it("adds two distinct missing editions with internal destinations, preserving Latin and Nepali upstream", async () => {
    const data = await editions().json();
    for (const [id] of expected) {
      const rows = data.editions.filter((r: { id: string }) => r.id === id);
      expect(rows).toHaveLength(1);
      expect(rows[0].scope).toBe("Complete Bible");
      expect(rows[0].href).toBe("/bible/editions/" + id);
    }
    expect(worldEdition("eb-nldow")!.nameEn).toMatch(/human-reviewed, AI-assisted paraphrase/);
    expect(worldEdition("eb-zul")!.license).toBe("CC BY-ND 4.0");
    expect(worldEdition("eb-zul")!.nameEn).toMatch(/verbatim edition/);
    expect(data.totals.bibles).toBeGreaterThanOrEqual(329);
    expect(data.totals.bibleLanguages).toBeGreaterThanOrEqual(161);
  });
  it("serves native first/last chapters of every book, all local, without changing source identities", async () => {
    const fetcher = vi.fn(() => { throw new Error("Unexpected upstream fetch"); });
    vi.stubGlobal("fetch", fetcher);
    for (const [id, count, chapters] of expected) {
      const edition = worldEdition(id)!;
      const opened = (await readEdition(edition))!;
      expect(opened.books).toHaveLength(count);
      expect(opened.books.reduce((n,b) => n+b.chapters.length,0)).toBe(chapters);
      expect(opened.books[0].id).toBe("GEN");
      for (const b of opened.books) {
        for (const n of new Set([b.chapters[0], b.chapters.at(-1)!])) {
          const page = (await readEdition(edition,b.id,String(n)))!;
          expect(page.text.number, id + " " + b.id + " " + n).toBe(n);
          expect(page.text.content.some(c=>c.type==="verse"), id+" "+b.id+" "+n).toBeTruthy();
        }
      }
      expect(await readEdition(edition,"../")).toBeNull();
      expect(await readEdition(edition,"GEN","51")).toBeNull();
    }
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("retains the source Esther additions' native numbering in Dutch", async () => {
    const page = (await readEdition(worldEdition("eb-nldow")!,"ESG","10"))!;
    expect(page.text.number).toBe(10);
    expect(await readEdition(worldEdition("eb-nldow")!,"ESG","1")).toBeNull();
  });
});
