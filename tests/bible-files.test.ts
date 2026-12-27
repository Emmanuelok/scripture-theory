import { describe, expect, it } from "vitest";
import versionList from "@/data/bibles/versions.json";
import manifestJson from "@/data/bibles/manifest.json";
import checkJson from "@/data/bibles/check.json";
import namesJson from "@/data/bibles/book-names.json";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { canon } from "@/data/bible/canon";
import { seed } from "@/data/bible/seed";
import { BUNDLED_IDS, translationOrder, translations, bibleForLanguage } from "@/data/bible/translations";
import { BOOKS } from "../scripts/bible/canon.mjs";
import { inspect } from "../scripts/bible/inspect.mjs";
import { DATA, readBible, readBook, rows, verse } from "../scripts/bible/read.mjs";

/* Every Bible we hold, read whole. The proof against the source files is made by
   `npm run check-bibles -- --sources=DIR`, which writes data/bibles/check.json;
   here we make sure nothing has changed since, and that the files are sound. */

type Entry = { books: number; chapters: number; verses: number; absent: string[]; sha256: string; source: { repo: string; commit: string; sha256: string } };
const manifest = manifestJson as unknown as Record<string, Entry>;
const check = checkJson as unknown as Record<string, { sha256: string; problems: string[]; ourVerses: number; inStepWithBSB: number }>;

describe("the list of Bibles", () => {
  it("names the same Bibles everywhere", () => {
    const listed = versionList.map((v) => v.id);
    expect([...BUNDLED_IDS].sort()).toEqual([...listed].sort());
    expect(Object.keys(manifest)).toEqual(listed);
    expect(Object.keys(check).sort()).toEqual([...listed].sort());
  });
  it("shows whose work each one is, and the licence we found in its source", () => {
    const OPEN = ["PD", "CC-BY-SA-4.0", "CC-BY-4.0", "CC0-1.0"];
    for (const v of versionList) {
      expect(OPEN, v.id).toContain(v.licence.id);
      for (const k of ["name", "nameEn", "language", "languageNative", "iso", "script", "maker", "attribution", "source"] as const) expect(v[k], `${v.id} ${k}`).toBeTruthy();
      if (v.licence.id.startsWith("CC-BY")) expect(v.attribution, v.id).toMatch(/Creative Commons/);
      expect(existsSync(path.join(DATA, "licences", `${v.id}.txt`)), `licence evidence for ${v.id}`).toBe(true);
      expect(manifest[v.id].source.commit, v.id).toBeTruthy();
    }
  });
  it("never offers to keep a text we only read live", () => {
    for (const id of translationOrder) expect(translations[id].mayKeep, id).toBe(translations[id].bundled);
    expect(translations.ESV.mayKeep).toBe(false);
    expect(translationOrder).not.toContain("ESV");
  });
  it("answers a language with a Bible in it", () => {
    for (const [iso, id] of [["en", "BSB"], ["es", "RVR1909"], ["sw", "NENO"], ["zh", "CUV"], ["ar", "SVD"], ["fr", "LSG"], ["pt", "NBV"], ["hi", "HCV"], ["xx", "BSB"]] as const) expect(bibleForLanguage(iso)).toBe(id);
  });
  it("has 66 book names for every Bible not in English", () => {
    const names = namesJson as Record<string, string[]>;
    for (const v of versionList) {
      if (v.language === "English") continue;
      expect(names[v.id], v.id).toHaveLength(66);
      expect(new Set(names[v.id]).size, v.id).toBe(66);
    }
  });
});

describe("the books", () => {
  it("are the same 66 in the site and in the build scripts", () => {
    expect(BOOKS.map((b: { id: string; chapters: number }) => [b.id, b.chapters])).toEqual(canon.map((b) => [b.id, b.chapters]));
  });
});

describe.each(versionList.map((v) => [v.id, v] as const))("%s", (id, meta) => {
  const { books, sha256 } = readBible(id);
  it("is the text that was proved against its source", () => {
    expect(sha256).toBe(manifest[id].sha256);
    expect(sha256, "run scripts/bible/check.mjs after changing a Bible").toBe(check[id].sha256);
    expect(check[id].problems).toEqual([]);
    if (id !== "BSB") expect(check[id].inStepWithBSB).toBeGreaterThan(0.75);
  });
  it("is whole and clean", () => {
    const r = inspect(meta, books, manifest[id], BOOKS);
    expect(r.problems).toEqual([]);
    expect(r.verses).toBe(manifest[id].verses);
  });
});

describe("verses that Bibles number in different places", () => {
  // the same words must stand at the same number in every Bible
  const at = (id: string, book: string, c: number, v: number) => (verse(id, book, c, v) ?? "").toLowerCase();
  it("begins Psalm 23 with the shepherd in every numbering", () => {
    expect(at("DRA", "psalms", 23, 1)).toContain("the lord ruleth me");
    expect(at("SYNODAL", "psalms", 23, 1)).toContain("пастырь");
    expect(at("VULGATE", "psalms", 23, 1)).toContain("dominus regit me");
    expect(at("LUT1912", "psalms", 23, 1)).toContain("mein hirte");
    expect(at("NENO", "psalms", 23, 1)).toContain("mchungaji");
    expect(at("CUV", "psalms", 23, 1)).toContain("牧者");
  });
  it("keeps the edition's own number as a label", () => {
    expect(readBook("SYNODAL", "psalms").l[23][1]).toMatch(/^22:/);
    expect(readBook("VULGATE", "psalms").l[51][1]).toMatch(/^50:/);
    expect(readBook("LUT1912", "psalms").l[51][1]).toMatch(/^51:/);
  });
  it("keeps Malachi 4, which some collections lose, in all of them", () => {
    for (const { id } of versionList) for (const v of [1, 6]) {
      const b = readBook(id, "malachi");
      expect(verse(id, "malachi", 4, v) ?? b.j?.[4], `${id} Malachi 4:${v}`).toBeTruthy();
    }
  });
  it("keeps the last verse of 2 Corinthians, the Song's first and Zechariah 12:1 whole", () => {
    for (const { id } of versionList) expect(rows(id, "2corinthians", 13).some((r) => (r.to ?? r.v) === 14), id).toBe(true);
    expect(at("SYNODAL", "songofsongs", 1, 2)).toContain("лобзает");
    expect(at("BSB", "zechariah", 12, 1)).toMatch(/^this is the burden/);
  });
});

describe("the psalms carried with the page", () => {
  it("are our Berean text, word for word", () => {
    for (const c of seed) for (const v of c.verses) expect(v.t).toBe(verse(c.translation, c.book, c.chapter, v.v));
  });
});

describe("what stands beside the text", () => {
  it("credits its makers", () => {
    const notice = readFileSync(path.join(DATA, "study/NOTICE.txt"), "utf8");
    for (const who of ["OpenBible.info", "STEPBible.org", "James Strong", "Faith", "MIT License"]) expect(notice).toContain(who);
  });
});
