import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { BOOKS } from "../scripts/bible/canon.mjs";
import { worldEdition } from "@/lib/server/bible/editions";
import { readEdition } from "@/lib/server/bible/world";
import { khmerID } from "@/lib/server/bible/khmer";
import { matchesEdition } from "@/lib/bible-catalogue";

it("finds the local editions, preserves source ranges and the old Chongthu address", async () => {
  for (const [id, query] of [
    ["pack-tsn-moffat","Setswana"], ["pack-gle-bedell","Gaeilge"], ["pack-xho-appleyard","isiXhosa"],
    ["pack-ksw-mason","Mason"], ["pack-hye-ararat","Հայերեն"], ["nl-tcz-tczchongthu","Chongthu"], [khmerID,"ខ្មែរ"],
  ]) {
    const t = worldEdition(id)!;
    expect(matchesEdition(t, query), query).toBe(true);
    expect(t).toMatchObject({ scope: "Complete Bible", books: 66, chapters: 1189 });
  }
  const draft = worldEdition("nl-tcz-tczchongthu")!;
  expect(draft.name).toContain("draft");
  const end = await readEdition(draft, "MAL", "4");
  expect(end?.text.content.some(v => v.type === "verse" && v.number === 6)).toBe(true);
  const heb = await readEdition(worldEdition("pack-tsn-moffat")!, "HEB", "13");
  expect(heb?.text.content.at(-1)).toMatchObject({ number: 24, through: 25 });
});

it("binds every Khmer chapter to the checked PDF and its original book order", async () => {
  const t = worldEdition(khmerID)!;
  const hash = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
  expect(hash("public/scripture/khmer-ulb.pdf")).toBe("0f74b9ccff19f44ce64507ecddcc7f2fc1d3699435b20348d93f11bae07e2729");
  expect(hash("data/bibles/khmer-index.json")).toBe("3f3fd4d39d94f8c4f1c2248f33bb9151f4400e254aee3b7872edb42a962d03d2");
  const start = await readEdition(t);
  expect(start?.books.map(b => b.id)).toEqual(BOOKS.map(b => b.code));
  expect(start?.text.pages?.first).toBe(3);
  let last = 3, count = 0;
  for (const b of BOOKS) for (let i = 1; i <= b.chapters; i++) {
    const page = (await readEdition(t, b.code, String(i)))?.text.pages;
    if (!page || page.first !== last || page.last < last || page.last > 1348) throw Error(b.code + " " + i);
    last = page.last;
    count++;
  }
  expect(count).toBe(1189);
  expect((await readEdition(t, "JHN", "3"))?.text.pages?.first).toBe(1147);
  expect((await readEdition(t, "REV", "22"))?.text.pages?.first).toBe(1348);
  expect(await readEdition(t, "REV", "23")).toBeNull();
  expect(await readEdition(t, "ZZZ", "1")).toBeNull();
});
