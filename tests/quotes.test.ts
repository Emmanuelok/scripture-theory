import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { collect, cutQuote, render } from "../scripts/bible/quotes.mjs";
import { unexplained } from "../scripts/bible/typed.mjs";
import { bibleForLanguage, translations, type BundledId } from "@/data/bible/translations";
import { locales, localeOrder } from "@/data/gospel-i18n";
import { prayerLocales } from "@/data/prayers-i18n";
import { courseMemoryVerses } from "@/data/courseMemory";
import { memoryVerses } from "@/data/memory";
import { passages } from "@/data/lens";
import { quotesFrom } from "@/lib/quote";

const DIR = join(process.cwd(), "data/quotes");
const tables = collect() as Map<string, { files: string[]; quotes: Record<string, string> }>;

describe("words of Scripture shown on the site", () => {
  it("are letter for letter what our Bible files hold", () => {
    expect(tables.size).toBeGreaterThan(60);
    for (const [name, { quotes }] of tables) {
      const file = join(DIR, `${name}.json`);
      expect(existsSync(file), `${name}.json is missing: run node scripts/bible/quotes.mjs`).toBe(true);
      expect(readFileSync(file, "utf8"), `${name}.json differs: run node scripts/bible/quotes.mjs`).toBe(render(quotes));
    }
  });

  it("leave no table behind that nothing reads", () => {
    const held = readdirSync(DIR).filter((f) => f.endsWith(".json") && !f.startsWith("_"));
    expect(held.filter((f) => !tables.has(f.slice(0, -5)))).toEqual([]);
  });

  it("are never typed by hand, unless data/quotes/_typed.json says why", () => {
    expect(unexplained()).toEqual([]);
    const { pieces } = JSON.parse(readFileSync(join(DIR, "_typed.json"), "utf8")) as { pieces: { why: string }[] };
    for (const p of pieces) expect(p.why.length).toBeGreaterThan(10);
  }, 60_000);

  it("carry the name of their Bible when it is not the BSB", () => {
    const other: string[] = [];
    // Files whose verses all come from the WEB and say so on the page that shows them.
    const allWeb = new Set(["data-devotional", "data-memory", "data-lens", "components-LordsPrayerDiagram", "data-prayers", "data-prayers-i18n", "data-gospel-i18n"]);
    for (const [name, { files, quotes }] of tables) {
      if (allWeb.has(name)) continue;
      for (const key of Object.keys(quotes)) {
        const bible = / (WEB|KJV|ASV|YLT|DRA)(?= |$)/.exec(key.split(" | ")[0])?.[1];
        if (!bible) continue;
        const src = files.map((f) => readFileSync(join(process.cwd(), f), "utf8")).join("\n");
        const at = src.indexOf(JSON.stringify(key).slice(1, -1));
        if (!new RegExp(`\\(?${bible}\\)`).test(src.slice(at - 60, at) + src.slice(at + key.length, at + key.length + 60))) other.push(`${name}: ${key}`);
      }
    }
    expect(other).toEqual([]);
  });
});

describe("cutting a quotation", () => {
  it("takes whole verses, pieces and joined pieces", () => {
    expect(cutQuote("John 11:35")).toBe("Jesus wept.");
    expect(cutQuote("Romans 3:23 | ^for all … of God")).toBe("For all have sinned and fall short of the glory of God");
    expect(cutQuote("Isaiah 53:5 | He was pierced … our iniquities || and by … are healed")).toBe("He was pierced for our transgressions, He was crushed for our iniquities… and by His stripes we are healed.");
    expect(cutQuote("Luke 19:10 | to seek … the lost ~")).toBe("to seek and to save the lost");
    expect(cutQuote("Psalm 23:1 in lines")).toBe("The LORD is my shepherd;\nI shall not want.");
    expect(cutQuote("Genesis 1:1 RVR1909")).toBe("En el principio crió Dios los cielos y la tierra.");
  });
  it("refuses words that are not there, half words and Bibles we do not hold", () => {
    expect(() => cutQuote("John 11:35 | Jesus laughed")).toThrow(/is not in/);
    expect(() => cutQuote("John 11:35 | Jesus we")).toThrow(/cuts a word/);
    expect(() => cutQuote("John 11:35 NIV")).toThrow(/no such Bible/);
    expect(() => cutQuote("John 99:1")).toThrow();
  });
  it("throws, rather than showing nothing, when a page asks for a quotation that was never cut", () => {
    expect(() => quotesFrom({})("John 11:35")).toThrow(/quotes\.mjs/);
  });
});

describe("quotations in the reader's language", () => {
  it("come from the Bible we hold in that language and say which", () => {
    for (const code of localeOrder) {
      const bible = bibleForLanguage(code) as BundledId;
      expect(translations[bible].iso.split("-")[0]).toBe(code);
      if (code === "en") continue;
      for (const m of locales[code].movements) expect(m.reference).toContain(`(${bible})`);
      const p = prayerLocales[code as keyof typeof prayerLocales];
      if (!p) continue;
      for (const m of p.acts.movements) expect(m.reference).toContain(`(${bible})`);
      expect(p.closing.ref).toContain(`(${bible})`);
    }
  });
  it("are the words of that Bible", () => {
    const es = locales.es.movements[3];
    expect(es.scripture).toBe(cutQuote("Romans 10:9 RVR1909"));
    expect(locales.zh.movements[2].scripture).toBe(cutQuote("1 Corinthians 15:3-5 CUV"));
  });
});

describe("the Bible named beside a verse to keep", () => {
  it("is the one its words are from", () => {
    for (const v of courseMemoryVerses) expect(v.translation).toBe("BSB");
    for (const v of memoryVerses) expect(v.translation).toBe("WEB");
    for (const p of passages) expect(["BSB", "WEB"]).toContain(p.translation);
  });
});
