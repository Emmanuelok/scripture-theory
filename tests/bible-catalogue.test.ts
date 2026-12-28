import { describe, expect, it } from "vitest";
import links from "@/data/bibles/reading-links.json";
import sources from "../scripts/bible/project-sources.json";
import names from "@/data/bibles/book-names.json";
import { bibleForLanguage, isTranslationId, translations, type BundledId } from "@/data/bible/translations";
import { matchesEdition } from "@/lib/bible-catalogue";
import { GET as chapter } from "@/app/api/bible/[translation]/[book]/[chapter]/route";
import { GET as versions } from "@/app/api/bible/versions/route";
import { parsePassages } from "@/lib/server/bible/passage";
import { parallelChapter, richChapter } from "@/lib/server/bible/chapter";
import { searchVersion, versionForQuery } from "@/lib/server/bible/search";
import { manifest } from "@/lib/server/bible/store";

describe("Bible directory", () => {
  it("searches by translation, language, local name and common aliases", () => {
    expect(matchesEdition(translations.IRVHIN, "Hindi IRV")).toBe(true);
    expect(matchesEdition(translations.IRVHIN, "हिन्दी")).toBe(true);
    expect(matchesEdition(translations.IRVHIN, "Bengali IRV")).toBe(false);
    expect(matchesEdition(translations.BES, "espanol")).toBe(true);
    expect(matchesEdition(translations.TWIAS, "Akan")).toBe(true);
    expect(matchesEdition(translations.ADB1905, "Filipino")).toBe(true);
    expect(links.some((item) => matchesEdition(item, "CSB Holman"))).toBe(true);
    expect(links.some((item) => matchesEdition(item, "Zulu 1883"))).toBe(true);
    expect(links.some((item) => matchesEdition(item, "1820 Assamese"))).toBe(true);
  });

  it("keeps outside resources out of the chapter API and offline selection", async () => {
    const list = (await versions().json()).versions.map((v: { id: string }) => v.id);
    expect(new Set(links.map((v) => v.id)).size).toBe(links.length);
    expect(new Set(links.map((v) => v.url)).size).toBe(links.length);
    for (const entry of links) {
      expect(new URL(entry.url).protocol).toBe("https:");
      expect(entry.name && entry.language && entry.publisher && entry.scope, entry.id).toBeTruthy();
      expect(isTranslationId(entry.id.toUpperCase())).toBe(false);
      expect(list).not.toContain(entry.id);
    }
    const params = Promise.resolve({ translation: "CSB", book: "john", chapter: "3" });
    expect((await chapter(new Request("https://example.org/"), { params })).status).toBe(400);
  });

  it("serves the new verified Bibles in the standard reader with credit and offline support", async () => {
    const list = (await versions().json()).versions.map((v: { id: string }) => v.id);
    for (const id of Object.keys(sources) as (keyof typeof sources)[]) {
      expect(list).toContain(id);
      expect(translations[id].attribution, id).toBeTruthy();
      expect(translations[id].mayKeep, id).toBe(true);
      expect(manifest[id].source.commit).toBe(sources[id].commit);
      const params = Promise.resolve({ translation: id.toLowerCase(), book: "john", chapter: "3" });
      const response = await chapter(new Request("https://example.org/"), { params });
      expect(response.status, id).toBe(200);
      expect(response.headers.get("X-May-Keep")).toBe("1");
      expect((await response.json()).verses.find((r: { v: number }) => r.v === 16)?.t, id).toBeTruthy();
    }
  });

  it("handles local book names and digits without changing existing defaults", () => {
    for (const [id, ref] of [["IRVTEL", "౩:౧౬"], ["IRVORI", "୩:୧୬"], ["IRVPAN", "੩:੧੬"], ["VAMVAS", "3:16"]] as const) {
      const book = names[id][42];
      const first = parsePassages(book + " " + ref, id).spans[0];
      expect(first, id).toMatchObject({ book: "john", from: { chapter: 3, verse: 16 } });
      expect(versionForQuery(book), id).toBe(id);
    }
    expect(parsePassages(names.IRVORI[46] + " ୧୩:୧୪", "IRVORI").spans[0].book).toBe("2corinthians");
    expect(bibleForLanguage("hi")).toBe("HCV");
    expect(bibleForLanguage("es")).toBe("RVR1909");
    expect(bibleForLanguage("te-IN")).toBe("IRVTEL");
  });

  it("respects printed verse joins and alternate locations", async () => {
    const ids: BundledId[] = ["BSB", "FJND", "IRVHIN", "IRVASM", "RV1865"];
    const rows = await parallelChapter("2corinthians", 13, ids, { from: 14, to: 14 });
    expect(rows?.unavailable).toEqual([]);
    expect(rows?.rows[0].cells.every((cell) => cell && "t" in cell && cell.t)).toBe(true);
    expect((await richChapter("2chronicles", 33, "RV1865"))?.gaps[11]).toEqual({ kind: "joined", with: 10 });
    for (const id of ["WEBBE", "BPM"] as const) {
      expect((await richChapter("romans", 16, id))?.gaps[25]).toEqual({ kind: "elsewhere", chapter: 14, verse: 24 });
    }
  });

  it("indexes a hosted edition in its own script", async () => {
    const results = await searchVersion("IRVHIN", "परमेश्वर");
    expect(results.translation).toBe("IRVHIN");
    expect(results.totalAll).toBeGreaterThan(50);
  }, 15000);
});
