import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { BOOKS } from "../scripts/bible/canon.mjs";
import { worldEdition } from "@/lib/server/bible/editions";
import { readEdition } from "@/lib/server/bible/world";
import { kikongoID } from "@/lib/server/bible/kikongo";
import { matchesEdition } from "@/lib/bible-catalogue";
import parts from "@/data/bibles/kikongo-parts.json";

it("retains historical names, divisions and source-specific readings", async () => {
  for (const [id, query] of [
    ["pack-fra-bbb", "Bovet"], ["pack-pt-figueiredo-1791", "Figueiredo"],
    ["pack-de-allioli-1839", "Allioli"], ["pack-es-torres-amat-1884", "Torres Amat"],
    ["pack-pl-wujek-1911", "Wujek"], ["pack-eus-duvoisin", "Euskara"], [kikongoID, "Kikongo"],
  ]) {
    const t = worldEdition(id)!;
    expect(matchesEdition(t, query), id).toBe(true);
    const long = id !== "pack-fra-bbb" && id !== kikongoID;
    expect(t).toMatchObject({ scope:"Complete Bible", books:66, chapters:long ? 1197 : 1189 });
    expect((await readEdition(t, "EST", "16"))?.text.number).toBe(long ? 16 : undefined);
    expect((await readEdition(t, "DAN", "14"))?.text.number).toBe(long ? 14 : undefined);
    expect(await readEdition(t, "DAN", "15")).toBeNull();
    expect(await readEdition(t, "EST", "17")).toBeNull();
  }
  const eus = worldEdition("pack-eus-duvoisin")!;
  expect((await readEdition(eus, "1CO", "16"))?.text.content.at(-1)).toMatchObject({number:23});
  const fig = worldEdition("pack-pt-figueiredo-1791")!;
  for (const [code,c,v] of [["1TH","4",11],["2TH","2",10]] as const) {
    expect((await readEdition(fig,code,c))?.text.content).toContainEqual(
      expect.objectContaining({type:"verse",number:v,through:v+1}));
  }
});

it("verifies every part and navigates the complete Koongo scan, including split chapters", async () => {
  const digest = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex");
  expect(digest("data/bibles/kikongo-index.json")).toBe("a61dbf9ecef8dabccb2f371009b62080f9bedd51ae258197c6f54c03950986e6");
  expect(digest("data/bibles/kikongo-parts.json")).toBe("f45843fa509a09c0e5456e0574de22f6f6b43d1976d8a33610f413c0b120072e");
  let next = 1;
  for (const p of parts) {
    expect(p.first).toBe(next);
    expect(digest("public/scripture/" + p.file)).toBe(p.sha256);
    next = p.last + 1;
  }
  expect(next).toBe(1211);
  const t = worldEdition(kikongoID)!;
  expect((await readEdition(t))?.books.map(b => b.id)).toEqual(BOOKS.map(b => b.code));
  let last = 5, chapters = 0;
  for (const book of BOOKS) for (let n = 1; n <= book.chapters; n++) {
    if (book.code === "MAT" && n === 1) {
      expect(last).toBe(927);
      last = 931;
    }
    const p = (await readEdition(t,book.code,String(n)))?.text.pages;
    if (!p || last !== p.first || p.last < last) throw Error(book.code + " " + n);
    for (let i = p.first; i <= p.last; i++) {
      const section = p.parts?.filter(q => q.first <= i && q.last >= i);
      if (section?.length !== 1 || !section[0].url.startsWith("/scripture/kikongo-")) throw Error("Page " + i);
    }
    last = p.last;
    chapters++;
  }
  expect(chapters).toBe(1189);
  expect(last).toBe(1208);
  expect((await readEdition(t,"EXO","28"))?.text.pages?.parts).toHaveLength(2);
  expect((await readEdition(t,"JHN","3"))?.text.pages?.first).toBe(1027);
  expect((await readEdition(t,"REV","22"))?.text.pages?.first).toBe(1207);
  expect(await readEdition(t,"REV","23")).toBeNull();
});
