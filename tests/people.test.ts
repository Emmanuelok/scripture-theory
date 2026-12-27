import { readFileSync } from "node:fs";
import { brotliDecompressSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { figureGlass } from "@/lib/figure-glass";
import { childrenOf, inShort, tie, wayBetween, type Kin } from "@/lib/kinship";

const read = <T,>(n: string) => JSON.parse(brotliDecompressSync(readFileSync(`data/bibles/study/${n}.json.br`)).toString()) as T;
const all = read<Kin[]>("family"), kids = childrenOf(all), at = (s: string) => all.findIndex((k) => k[0] === s);
const say = (a: string, b: string) => inShort(all, at(a), wayBetween(all, kids, at(a), at(b))!);

describe("everyone in the Bible", () => {
  it("has one address each, and nobody is their own parent", () => {
    expect(new Set(all.map((k) => k[0])).size).toBe(all.length);
    all.forEach((k, i) => { expect(k[6]).not.toBe(i); expect(k[7]).not.toBe(i); expect(k[4]).toBeGreaterThan(0); });
  });
  it("leaves out God, angels, the devil and the gods of the nations", () => {
    for (const s of ["god", "holy-spirit", "satan", "gabriel", "molech", "dagon"]) expect(at(s), s).toBe(-1);
  });
  it("spells names as the Berean Bible does", () => {
    for (const s of ["timothy", "zechariah", "perez", "melchizedek", "jacob", "mary-magdalene", "ruth"]) expect(at(s), s).toBeGreaterThanOrEqual(0);
  });
  it("runs father to son from Jesus back to Adam", () => {
    const line = [];
    for (let i = at("jesus"); i >= 0; i = all[i][6]) line.push(all[i][0]);
    expect(line.at(-1)).toBe("adam");
    for (const s of ["david", "boaz", "judah", "abraham", "noah"]) expect(line).toContain(s);
  });
  it("says how two people are related", () => {
    expect(say("ruth", "david")).toBe("Ruth is the great-grandmother of David.");
    expect(say("moses", "aaron")).toBe("Moses is the brother of Aaron.");
    expect(say("jacob", "esau")).toBe("Jacob is the brother of Esau.");
    expect(say("isaac", "abraham")).toBe("Isaac is the son of Abraham.");
    expect(say("jonathan", "david")).toBe("Jonathan and David are joined by marriage.");
    const way = wayBetween(all, kids, at("ruth"), at("obed"))!;
    expect(tie(all, at("ruth"), way[0])).toBe("mother of");
    expect(wayBetween(all, kids, at("naaman"), at("ruth"))).toBeNull();
  });
  it("draws the same window for the same name, and a different one for another", () => {
    const ruth = figureGlass({ slug: "ruth", female: true });
    expect(ruth).toBe(figureGlass({ slug: "ruth", female: true }));
    expect(ruth).not.toBe(figureGlass({ slug: "naomi", female: true }));
    expect(ruth).not.toMatch(/NaN|undefined/);
    for (const k of all.slice(0, 400)) expect(figureGlass({ slug: k[0], female: k[3] === 1, role: k[9] as "" })).not.toMatch(/NaN|undefined/);
  });
});
