import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { count } from "../scripts/facts.mjs";
import { BUNDLED_IDS, translationOrder } from "@/data/bible/translations";
import { worldEditions } from "@/lib/server/bible/editions";
import { localeOrder } from "@/data/gospel-i18n";
import { homeHero } from "@/data/homepage-i18n";
import { firstLine, hymnDate, hymns } from "@/data/hymns";
import { nations } from "@/data/nations";
import { TRACK } from "@/data/courseTrack";
import { FACTS, PERSECUTED } from "@/lib/facts";
import { search } from "@/lib/search";

function* code(dir: string): Generator<string> {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) yield* code(p);
    else if (/\.tsx?$/.test(f)) yield p;
  }
}

describe("numbers the site says about itself", () => {
  it("are what is really there", () => {
    expect(FACTS).toEqual(count());
    expect(FACTS.offline).toBe(BUNDLED_IDS.length);
    expect(FACTS.editions).toBe(translationOrder.length + worldEditions.length);
    expect(FACTS.bibles).toBe(translationOrder.length + worldEditions.filter(t => t.scope === "Complete Bible").length);
    expect(FACTS.bibles + FACTS.newTestaments + FACTS.oldTestaments + FACTS.collections).toBe(FACTS.editions);
    expect(FACTS.nations).toBe(nations.length);
    expect(FACTS.siteLanguages).toBe(localeOrder.length);
  });
  it("are never typed into a page", () => {
    const wrong: string[] = [];
    for (const d of ["app", "components", "data", "lib"]) for (const f of code(join(process.cwd(), d))) {
      const s = readFileSync(f, "utf8");
      if (/\b(?:\d+|fourteen|catorce|quatorze) (?:trusted |public-domain |interface |Bible )*(?:translations|traducciones|traduções|traductions)\b/i.test(s)) wrong.push(f);
      if (/\b(?:127|69) (?:countries|nations)\b|365 million/.test(s)) wrong.push(f);
    }
    expect(wrong).toEqual([]);
  });
  it("reach the front page in every language", () => {
    for (const code of localeOrder) expect(homeHero[code].body).toContain(String(FACTS.bibles));
  });
  it("name who counted when they are somebody else's", () => {
    expect(PERSECUTED.source).toMatch(/World Watch List 20\d\d/);
  });
});

describe("hymns", () => {
  const year = new Date().getFullYear();
  it("print their words only when they are free in the United States and where copyright lasts 70 years after death", () => {
    for (const h of hymns) {
      if (h.held) {
        expect(h.verses, h.id).toEqual([]);
        expect(h.refrain, h.id).toBeUndefined();
        expect(h.held.why.length).toBeGreaterThan(40);
        expect(h.held.sing.href).toMatch(/^https:\/\//);
        continue;
      }
      expect(h.verses.length, h.id).toBeGreaterThan(0);
      expect(h.year, h.id).toBeLessThanOrEqual(year - 96);
      if (h.died) expect(h.died + 70, h.id).toBeLessThan(year);
      else expect(h.dated, `${h.id}: say what is known of its date`).toBeTruthy();
    }
  });
  it("keep the two we hold back in the list and in the search, with where to sing them", () => {
    const held = hymns.filter((h) => h.held).map((h) => h.id);
    expect(held).toEqual(["great-is-thy-faithfulness", "facing-a-task-unfinished"]);
    expect(search("Facing a Task Unfinished").map((x) => x.href)).toContain("/hymns#facing-a-task-unfinished");
    expect(search("Great Is Thy Faithfulness").map((x) => x.href)).toContain("/hymns#great-is-thy-faithfulness");
  });
  it("credit both women who gave us Be Thou My Vision, and claim no date we cannot show", () => {
    const vision = hymns.find((h) => h.id === "be-thou-my-vision")!;
    expect(vision.author).toMatch(/Byrne.*Eleanor Hull/);
    expect(firstLine(vision)).toMatch(/^Be Thou my Vision/);
    expect(hymnDate(hymns.find((h) => h.id === "let-us-break-bread")!)).toBe("first printed 1925");
  });
});

describe("words of the teachers", () => {
  const all = TRACK.flatMap((t) => t.data.flatMap((w) => w.witnesses));
  it("say so when a source shows they are doubtful", () => {
    const doubtful = all.filter((w) => w.doubt).map((w) => w.who);
    expect(doubtful.sort()).toEqual(["Augustine", "Charles Spurgeon", "John Chrysostom", "Mother Teresa"].sort());
    for (const w of all) if (w.doubt) expect(w.doubt.length).toBeGreaterThan(30);
  });
  it("no longer carry the wordings we found to be wrong", () => {
    const quotes = all.map((w) => w.quote).join("\n");
    expect(quotes).not.toMatch(/Earn all you can|Love the sinner; hate the sin|swaddling cloth\.|set the whole world on fire/);
  });
});
