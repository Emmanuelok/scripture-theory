import { describe, expect, it } from "vitest";
import { GET as chapter } from "@/app/api/bible/[translation]/[book]/[chapter]/route";
import { GET as rich } from "@/app/api/bible/rich/[translation]/[book]/[chapter]/route";
import { GET as parallel } from "@/app/api/bible/parallel/[book]/[chapter]/route";
import { GET as passage } from "@/app/api/bible/passage/route";
import { GET as every } from "@/app/api/bible/verse/[book]/[chapter]/[verse]/route";
import { GET as versions } from "@/app/api/bible/versions/route";
import { GET as words } from "@/app/api/bible/words/[book]/[chapter]/route";
import { GET as word } from "@/app/api/bible/word/[strongs]/route";
import { GET as xrefs } from "@/app/api/bible/xrefs/[book]/[chapter]/route";
import { GET as search } from "@/app/api/bible/search/route";
import { GET as random } from "@/app/api/random-verse/route";
import { crossRefsFor } from "@/data/bible/cross-refs";
import { BUNDLED_IDS } from "@/data/bible/translations";
import { verse } from "../scripts/bible/read.mjs";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Handler = (req: Request, ctx: { params: Promise<any> }) => Promise<Response> | Response;
let caller = 0;
async function call(h: Handler, path: string, params: Record<string, string> = {}, headers: Record<string, string> = {}) {
  // each call from its own address, so the limiter does not count them together
  const res = await h(new Request(`https://x.test${path}`, { headers: { "x-forwarded-for": `10.0.${caller >> 8}.${caller++ & 255}`, ...headers } }), { params: Promise.resolve(params) });
  const text = await res.text();
  return { res, status: res.status, json: text ? (JSON.parse(text) as any) : null };
}
const at = (translation: string, book: string, ch: string | number) => ({ translation, book, chapter: String(ch) });

describe("a chapter, at the address it always had", () => {
  it("answers in the shape it always did", async () => {
    const { status, json } = await call(chapter, "/api/bible/web/john/3", at("web", "john", 3));
    expect(status).toBe(200);
    expect(json).toMatchObject({ book: "john", chapter: 3, translation: "WEB" });
    expect(json.verses).toHaveLength(36);
    expect(json.verses[15]).toEqual({ v: 16, t: verse("WEB", "john", 3, 16) });
  });
  it("reads every Bible held", async () => {
    for (const id of BUNDLED_IDS) {
      const { status, json, res } = await call(chapter, `/api/bible/${id}/ruth/1`, at(id, "ruth", 1));
      expect(status, id).toBe(200);
      expect(json.verses.length, id).toBeGreaterThan(15);
      expect(res.headers.get("x-may-keep"), id).toBe("1");
    }
  });
  it("refuses what is not there, and lets no cache keep the refusal", async () => {
    for (const [t, b, c, want] of [["XYZ", "john", "3", 400], ["BSB", "hezekiah", "3", 404], ["BSB", "john", "22", 400], ["BSB", "john", "0", 400], ["BSB", "john", "3.5", 400]] as const) {
      const { status, res, json } = await call(chapter, "/", at(t, b, c));
      expect(status).toBe(want);
      expect(json.ok).toBe(false);
      expect(res.headers.get("cache-control")).toBe("no-store");
    }
  });
  it("does not offer the ESV without its publisher's key, and never lets it be kept", async () => {
    const { status, res } = await call(chapter, "/", at("ESV", "john", 3));
    expect(status).toBe(404);
    expect(res.headers.get("x-may-keep")).toBe("0");
  });
  it("answers 304 to somebody who has it already", async () => {
    const first = await call(chapter, "/", at("KJV", "john", 3));
    const etag = first.res.headers.get("etag")!;
    expect(etag).toMatch(/^W\//);
    expect((await call(chapter, "/", at("KJV", "john", 3), { "if-none-match": etag })).status).toBe(304);
    expect((await call(chapter, "/", at("WEB", "john", 3), { "if-none-match": etag })).status).toBe(200);
  });
});

describe("a chapter as a page", () => {
  it("has headings, footnotes, words of Jesus, speakers and its neighbours", async () => {
    const { json } = await call(rich, "/", at("BSB", "john", 4));
    const kinds = new Set(json.blocks.map((b: any) => b[0]));
    expect(kinds.has("s")).toBe(true);
    const runs = json.blocks.flatMap((b: any) => b[1]);
    expect(runs.some((r: any) => Array.isArray(r) && r[0] === "j")).toBe(true);
    expect(runs.some((r: any) => Array.isArray(r) && r[0] === "f")).toBe(true);
    expect(json.speakers[7]).toEqual(["Jesus"]);
    expect(json.speakers[9]).toEqual(["Samaritan woman"]);
    expect(json.previous).toEqual({ book: "john", chapter: 3 });
    expect(json.version.attribution).toContain("Berean Standard Bible");
  });
  it("shows a psalm's title and its lines", async () => {
    const { json } = await call(rich, "/", at("BSB", "psalms", 23));
    expect(json.title).toBe("A Psalm of David.");
    expect(json.blocks.some((b: any) => b[0] === "q1")).toBe(true);
  });
  it("says why a number is empty", async () => {
    expect((await call(rich, "/", at("BSB", "acts", 8))).json.gaps[37]).toEqual({ kind: "absent" });
    expect((await call(rich, "/", at("WEB", "romans", 16))).json.gaps[25]).toEqual({ kind: "elsewhere", chapter: 14, verse: 24 });
    const pcb = (await call(rich, "/", at("PCB", "lamentations", 5))).json;
    expect(pcb.gaps[2]).toEqual({ kind: "joined", with: 1 });
  });
  it("draws a Bible that came as bare verses the same way", async () => {
    const { json } = await call(rich, "/", at("NENO", "genesis", 1));
    expect(json.blocks[0][0]).toBe("p");
    expect(json.bookName).toBe("Mwanzo");
    expect(json.previous).toBeNull();
  });
});

describe("Bibles side by side", () => {
  it("puts the same verse in the same row, whatever each edition calls it", async () => {
    const { json } = await call(parallel, "/?with=BSB,VULGATE,SYNODAL,LUT1912", { book: "psalms", chapter: "51" });
    const row = json.rows.find((r: any) => r.v === 10);
    expect(row.cells[0].t).toMatch(/clean heart/i);
    expect(row.cells[1]).toMatchObject({ n: "50:12" });
    expect(row.cells[1].t).toMatch(/cor mundum/i);
    expect(row.cells[2].t).toMatch(/сердце чистое/i);
    expect(row.cells[3]).toMatchObject({ n: "51:12" });
  });
  it("leaves a gap a gap", async () => {
    const { json } = await call(parallel, "/?with=BSB,KJV&from=36&to=38", { book: "acts", chapter: "8" });
    expect(json.rows.map((r: any) => r.v)).toEqual([36, 37, 38]);
    expect(json.rows[1].cells[0]).toEqual({ gap: { kind: "absent" } });
    expect(json.rows[1].cells[1].t).toMatch(/I believe that Jesus Christ is the Son of God/);
  });
  it("takes two to six Bibles it knows", async () => {
    expect((await call(parallel, "/?with=BSB,NOPE", { book: "john", chapter: "3" })).status).toBe(400);
    expect((await call(parallel, "/?with=BSB,KJV,WEB,ASV,YLT,DRA,DARBY", { book: "john", chapter: "3" })).status).toBe(400);
  });
});

describe("a passage by its reference", () => {
  const read = async (ref: string, version = "BSB", more = "") => (await call(passage, `/?ref=${encodeURIComponent(ref)}&version=${version}${more}`)).json;
  it.each([
    ["John 3:16-18", ["John 3:16–18"], 3],
    ["Ps 23", ["Psalm 23"], 6],
    ["1 Cor 13:4-7, 13", ["1 Corinthians 13:4–7", "1 Corinthians 13:13"], 5],
    ["Rom 8:28; Jude 24", ["Romans 8:28", "Jude 1:24"], 2],
    ["Jude", ["Jude"], 25],
    ["John 3:36–4:2", ["John 3:36–4:2"], 3],
    ["Jn 3.16", ["John 3:16"], 1],
    ["Song of Solomon 2:1", ["Song of Songs 2:1"], 1],
  ])("%s", async (ref, names, count) => {
    const json = await read(ref);
    expect(json.passages.map((p: any) => p.reference)).toEqual(names);
    expect(json.passages.flatMap((p: any) => p.verses)).toHaveLength(count);
  });
  it.each([["Yohana 3:16", "NENO"], ["约翰福音3章16节", "CUV"], ["約翰福音 3：16", "CUVT"], ["يوحنا ٣:١٦", "SVD"], ["От Иоанна 3:16", "SYNODAL"], ["Johannes 3,16", "LUT1912"], ["São João 3:16", "NBV"], ["Yohane 3:16", "TWIAS"]])("%s in %s", async (ref, id) => {
    const json = await read(ref, id);
    expect(json.passages[0].reference).toBe("John 3:16");
    expect(json.passages[0].verses[0].t).toBe(verse(id, "john", 3, 16));
  });
  it("reads a psalm by the number its own Bible gives it, and says so", async () => {
    const own = await read("Псалом 22", "SYNODAL");
    expect(own.numbering).toBe("own");
    expect(own.passages[0].verses[0].t).toMatch(/Пастырь/);
    const english = await read("Psalm 23", "SYNODAL");
    expect(english.numbering).toBe("english");
    expect(english.passages[0].verses[0].t).toBe(own.passages[0].verses[0].t);
    expect(english.passages[0].localReference).toBe("Псалтирь 22");
  });
  it("finds verses an edition prints elsewhere, and names those it has not", async () => {
    const moved = await read("Romans 16:25-27", "WEB");
    expect(moved.passages[0].moved).toEqual({ "16:25": "14:24", "16:26": "14:25", "16:27": "14:26" });
    expect((await read("Acts 8:36-38")).passages[0].without).toEqual(["8:37"]);
  });
  it("says no to what is not a passage", async () => {
    for (const ref of ["Hezekiah 3:4", "John 99", "John 3:99", "hello"]) expect((await call(passage, `/?ref=${encodeURIComponent(ref)}`)).status, ref).toBe(404);
    expect((await call(passage, "/")).status).toBe(400);
  });
});

describe("one verse in every Bible", () => {
  it("gives the verse in each Bible held, with its language and credit", async () => {
    const { json } = await call(every, "/", { book: "john", chapter: "3", verse: "16" });
    expect(json.versions).toHaveLength(BUNDLED_IDS.length);
    for (const v of json.versions) { expect(v.t, v.id).toBeTruthy(); expect(v.attribution, v.id).toBeTruthy(); }
  });
  it("can keep to one language", async () => {
    const { json } = await call(every, "/?language=es", { book: "john", chapter: "3", verse: "16" });
    expect(json.versions.map((v: any) => v.id)).toEqual(["RVR1909", "VBL"]);
  });
  it("lists the Bibles", async () => {
    const json = (await (versions() as Response).json()) as any;
    expect(json.versions.length).toBeGreaterThan(40);
    expect(json.versions.find((v: any) => v.id === "BSB").leftOut).toHaveLength(16);
  });
});

describe("the words behind the words", () => {
  it("ties the English of John 3:16 to its Greek", async () => {
    const { json } = await call(words, "/", { book: "john", chapter: "3" });
    const text = verse("BSB", "john", 3, 16)!;
    const love = json.verses[16].find((t: any) => t.strongs === "G25");
    expect(text.slice(love.at, love.at + love.length)).toBe("loved");
    expect(json.words.G25).toMatchObject({ word: "ἀγαπάω", sound: "agapaō", meaning: "to love" });
  });
  it("finds every other place a word occurs, with the English marked", async () => {
    const { json } = await call(word, "/?limit=10", { strongs: "g26" });
    expect(json.entry).toMatchObject({ word: "ἀγάπη", language: "Greek" });
    expect(json.byBook.reduce((n: number, b: any) => n + b.count, 0)).toBe(json.verses);
    for (const h of json.hits) for (const [a, z] of h.marks) expect(h.text.slice(a, z)).toMatch(/lov/i);
  });
  it("keeps to one book, and knows a Hebrew word in a psalm's title", async () => {
    const { json } = await call(word, "/?book=psalms&limit=50", { strongs: "H4210" });
    expect(json.hits.every((h: any) => h.book === "psalms" && h.marks.length > 0)).toBe(true);
    expect((await call(word, "/", { strongs: "G99999" })).status).toBe(404);
    expect((await call(word, "/", { strongs: "love" })).status).toBe(400);
  });
});

describe("cross-references", () => {
  it("puts the hand-picked ones first, then the whole open set", async () => {
    const { json } = await call(xrefs, "/?verse=16&version=BSB&limit=60", { book: "john", chapter: "3" });
    const hand = crossRefsFor("john", 3, 16);
    expect(json.refs.slice(0, hand.length).map((r: any) => r.reference)).toEqual(hand);
    expect(json.refs.slice(0, hand.length).every((r: any) => r.picked)).toBe(true);
    expect(json.total).toBeGreaterThan(20);
    expect(json.credit.text).toContain("OpenBible.info");
    expect(json.refs.every((r: any) => r.text)).toBe(true);
  });
  it("counts them for the margin", async () => {
    const { json } = await call(xrefs, "/", { book: "john", chapter: "3" });
    expect(json.counts[16]).toBeGreaterThan(20);
  });
});

describe("search", () => {
  const find = async (q: string, more = "") => (await call(search, `/?q=${encodeURIComponent(q)}${more}`)).json;
  it("searches the Berean Bible unless told otherwise", async () => {
    const json = await find("God so loved the world");
    expect(json.translation).toBe("BSB");
    expect(json.hits[0]).toMatchObject({ book: "john", chapter: 3, verse: 16 });
  });
  it("searches each Bible in its own language", async () => {
    for (const [id, q] of [["NENO", "upendo wa Mungu"], ["TWIAS", "ɔdɔ"], ["SVD", "محبة الله"], ["CUV", "神爱世人"], ["SYNODAL", "любовь"], ["HCV", "प्रेम"], ["YORUBA", "ife"], ["VIET", "tinh yeu"], ["PCB", "محبت"], ["LSG", "l’amour de Dieu"]]) {
      const json = await find(q, `&version=${id}`);
      expect(json.total, `${id} ${q}`).toBeGreaterThan(0);
      expect(json.translation).toBe(id);
    }
  });
  it("chooses a Bible by the script when none is named", async () => {
    expect((await find("любовь")).translation).toBe("SYNODAL");
    expect((await find("神愛世人")).translation).toBe("CUVT");
  });
  it("opens a reference, and counts in other Bibles when asked", async () => {
    const json = await find("John 3:16", "&also=KJV,WEB");
    expect(json.reference).toMatchObject({ book: "john", chapter: 3, verse: 16, href: "/verse/john/3/16" });
    expect(json.reference.text).toBe(verse("BSB", "john", 3, 16));
    const love = await find("charity", "&also=KJV");
    expect(love.also[0].total).toBeGreaterThan(love.total);
  });
  it("is quick once a Bible has been opened", async () => {
    await find("mercy");
    const t = performance.now();
    for (const q of ["the lord", "love one another", "“kingdom of heaven”", "faith", "grace and peace"]) await find(q);
    expect((performance.now() - t) / 5).toBeLessThan(150);
  });
  it("refuses an empty or endless query and an unknown Bible", async () => {
    expect((await call(search, "/?q=")).status).toBe(400);
    expect((await call(search, `/?q=${"a".repeat(200)}`)).status).toBe(400);
    expect((await call(search, "/?q=love&version=ESV")).status).toBe(400);
  });
});

describe("a verse for encouragement", () => {
  it("comes word for word from the Bible asked for", async () => {
    for (const id of ["BSB", "NENO"]) {
      const { json } = await call(random as Handler, `/?version=${id}`);
      expect(json.translation).toBe(id);
      expect(json.text).toBe(verse(id, json.book, json.chapter, json.verse));
    }
  });
});
