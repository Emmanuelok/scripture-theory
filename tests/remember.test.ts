import { readFileSync } from "node:fs";
import { brotliDecompressSync } from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { canon } from "@/data/bible/canon";
import { blockVerses, type BookFile } from "@/lib/bible-text";
import { buildStore, near, remember, stem, type Store } from "@/lib/remember";

describe("words of old and new Bibles", () => {
  it("counts their forms as one", () => {
    for (const [a, b] of [["loveth", "loved"], ["loveth", "love"], ["thee", "you"], ["believeth", "believes"], ["perish", "perished"], ["stopped", "stop"], ["everlasting", "eternal"], ["sheep", "sheep"]]) expect(stem(a), `${a} ${b}`).toBe(stem(b));
    expect(stem("shepherd")).not.toBe(stem("sheep"));
  });
  it("forgives one letter", () => { expect(near("shepherd", "sheperd")).toBe(true); expect(near("wrold", "world")).toBe(true); expect(near("rock", "road")).toBe(false); });
});

/* John, Romans, Psalms, Proverbs, Joshua, Philippians and Isaiah in three Bibles are enough to be mistaken in */
const BOOKS = ["joshua", "psalms", "proverbs", "isaiah", "jeremiah", "matthew", "john", "romans", "philippians", "hebrews", "1john"], BIBLES = ["BSB", "WEB", "KJV"];
let store: Store; const names: string[] = [];
beforeAll(() => {
  const grid = new Map(BOOKS.map((b) => [b, canon.find((c) => c.id === b)!.chapters]));
  const read = (id: string, b: string) => JSON.parse(brotliDecompressSync(readFileSync(`data/bibles/${id}/${b}.json.br`)).toString()) as BookFile;
  store = buildStore(BIBLES.map((id, k) => {
    const verses: string[] = [];
    for (const [b, n] of grid) { const f = read(id, b); for (let c = 0; c < n; c++) { const row = f.v ? f.v[c] : Object.entries(blockVerses(f.b![c])).reduce<string[]>((l, [v, t]) => { l[+v - 1] = t; return l; }, []); for (let v = 0; v < 180; v++) { verses.push(row?.[v] ?? ""); if (!k) names.push(`${b} ${c + 1}:${v + 1}`); } } }
    return { id, verses };
  }));
}, 60_000);
const first = (q: string) => { const g = remember(store, q).guesses[0]; return g ? names[g.verse] : ""; };

describe("a verse half remembered", () => {
  it("is found from the words of an old Bible or a new one, with some missing and some wrong", () => {
    const heard: [string, string][] = [
      ["god so loved the world he gave his son", "john 3:16"],
      ["all things work together for good", "romans 8:28"],
      ["the lord is my shepard I shall not want", "psalms 23:1"],
      ["lean not on your own understanding", "proverbs 3:5"],
      ["i can do everything through christ who gives me strength", "philippians 4:13"],
      ["they that wait on the lord will renew their strength", "isaiah 40:31"],
      ["be strong and courageous do not be afraid for the lord will be with you wherever you go", "joshua 1:9"],
      ["plans to prosper you and not to harm you a hope and a future", "jeremiah 29:11"],
      ["faith is the substance of things hoped for", "hebrews 11:1"],
      ["thy word is a lamp to my feet", "psalms 119:105"],
      ["perfect love casts out fear", "1john 4:18"],
      ["come to me all who are tired and I will give you rest", "matthew 11:28"],
    ];
    expect(heard.map(([q]) => first(q))).toEqual(heard.map(([, r]) => r));
  });
  it("names the Bible whose words they are", () => {
    const g = remember(store, "for god so loved the world that he gave his only begotten son that whosoever believeth in him should not perish").guesses[0];
    expect(store.bibles[g.bible]).toBe("KJV"); expect(g.share).toBeGreaterThan(0.9);
  });
  it("is not sure of words that are nowhere", () => { for (const q of ["god helps those who help themselves", "cleanliness is next to godliness", "this too shall pass"]) expect(remember(store, q).guesses[0]?.share ?? 0, q).toBeLessThan(0.72); expect(remember(store, "").guesses).toEqual([]); });
});
