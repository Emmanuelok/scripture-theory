import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { brotliDecompressSync } from "node:zlib";
import { AFTER, along, BEFORE, eraAt, ERAS, find, HI, living, LO, MOMENTS, readYear, rows, sayYears, sentence, SPANS, yearAt } from "@/lib/timeline";
import { ERA_WINDOW } from "@/lib/pictures";
import { referenceHref } from "@/lib/reference";

const study = (name: string) => JSON.parse(brotliDecompressSync(readFileSync(`data/bibles/study/${name}.json.br`)).toString());
const kings = (lane: string) => SPANS.filter((s) => s.lane === lane).sort((a, b) => a.from - b.from);

describe("counting years", () => {
  it("has no year nought", () => { expect(along(1) - along(-1)).toBe(1); for (const y of [LO, -930, -1, 1, 70, HI]) expect(yearAt(along(y))).toBe(y); });
  it("writes them plainly", () => { expect(sayYears(-1010, -970, true)).toBe("About 1010 to 970 BC"); expect(sayYears(-5, 30)).toBe("5 BC to AD 30"); expect(sayYears(41, 54)).toBe("AD 41 to 54"); expect(sayYears(-586, -586)).toBe("586 BC"); });
  it("reads a year somebody types", () => { expect(readYear("701 BC")).toBe(-701); expect(readYear("AD 70")).toBe(70); expect(readYear("586")).toBe(-586); expect(readYear("0")).toBeNull(); expect(readYear("Esther")).toBeNull(); expect(readYear("2026")).toBe(-2026); expect(readYear("2500")).toBeNull(); expect(readYear("AD 2026")).toBeNull(); });
});

describe("the people and the kings", () => {
  it("points only to people and places we have a page for", () => {
    const list = study("people"), people = new Set<string>((Array.isArray(list) ? list : list.people).map((p: { s: string }) => p.s)), places = new Set<string>(study("places-of").map((p: { s: string }) => p.s));
    expect(SPANS.filter((s) => s.person && !people.has(s.person)).map((s) => s.person)).toEqual([]);
    expect(MOMENTS.filter((m) => m.place && !places.has(m.place)).map((m) => m.place)).toEqual([]);
  });
  it("gives every name once, with a verse that opens", () => {
    expect(new Set(SPANS.map((s) => s.id)).size).toBe(SPANS.length);
    for (const s of [...SPANS, ...BEFORE, ...AFTER]) { expect(referenceHref(s.ref), s.ref).toBeTruthy(); expect(s.words.length).toBeGreaterThan(15); }
    for (const m of MOMENTS) if (m.ref) expect(referenceHref(m.ref), m.ref).toBeTruthy();
  });
  it("runs no life backwards, and leaves no gap on either throne", () => {
    for (const s of SPANS) expect(s.from, s.name).toBeLessThanOrEqual(s.to);
    for (const [lane, from, to] of [["judah", -930, -586], ["israel", -930, -722]] as const) for (let y = from; y <= to; y++) expect(living(y, [lane]).length, `${lane} ${y}`).toBeGreaterThan(0);
    expect(kings("judah")).toHaveLength(20); expect(kings("israel")).toHaveLength(19);
  });
  it("agrees with the years the Bible gives, within the years two kings shared", () => {
    const long = (id: string) => { const s = SPANS.find((x) => x.id === id)!; return s.to - s.from; };
    // 1 Kings 14:21, 15:2, 15:10; 2 Kings 15:2, 21:1, 22:1, 24:18; 1 Kings 16:29; 2 Kings 14:23
    for (const [id, years] of [["rehoboam", 17], ["abijah", 3], ["asa", 41], ["uzziah", 52], ["manasseh", 55], ["josiah", 31], ["zedekiah", 11], ["ahab", 22], ["jeroboam-2", 41]] as const) expect(Math.abs(long(id) - years), id).toBeLessThanOrEqual(1);
  });
  it("lays them in rows with none over another", () => {
    const laid = rows(kings("judah")); for (const a of laid) for (const b of laid) if (a !== b && a.row === b.row) expect(along(a.s.to) <= along(b.s.from) || along(b.s.to) <= along(a.s.from), `${a.s.name}, ${b.s.name}`).toBe(true);
  });
});

describe("what a year says", () => {
  it("names who rules and who speaks for God", () => {
    expect(sentence(-1000).join(" ")).toContain("David is king of all Israel.");
    const y = sentence(-701).join(" "); expect(y).toContain("king of Judah"); expect(y).toContain("Isaiah"); expect(y).toContain("Assyria is the strongest country.");
    expect(sentence(-840).join(" ")).toContain("Athaliah is queen of Judah."); expect(sentence(95)[0]).toBe("JESUS is alive.");
  });
  it("speaks in whole sentences, with no dashes", () => { for (let y = LO; y <= HI; y += 7) for (const s of y === 0 ? [] : sentence(y)) { expect(s).toMatch(/^[A-Z].*\.$/); expect(s).not.toMatch(/[—–]/); } });
  it("puts every year in one of the eleven parts, each with its window", () => { expect(ERAS).toHaveLength(11); for (let y = LO; y <= HI; y++) if (y) expect(eraAt(y), String(y)).toBeTruthy(); for (const g of [...Object.values(ERA_WINDOW), ...BEFORE.map((b) => b.glass), ...AFTER.map((b) => b.glass)]) expect(existsSync(`public/glass/${g}.svg`), g).toBe(true); });
  it("tells the events in order", () => { for (let i = 1; i < MOMENTS.length; i++) expect(MOMENTS[i].y).toBeGreaterThanOrEqual(MOMENTS[i - 1].y); });
  it("finds people, events and books", () => { expect(find("esther")[0].name).toMatch(/^Esther/); expect(find("hezek")[0].name).toBe("Hezekiah"); expect(find("temple").some((f) => f.kind === "moment")).toBe(true); expect(find("x")).toEqual([]); });
});
