// Import the public-domain 1896 Eastern Armenian text. Both files are mandatory.
// 1. https://raw.githubusercontent.com/Beblia/Holy-Bible-XML-Format/61622da8959f66266a977e50effd9534e9093384/ArmenianAraratBible.xml
// 2. https://raw.githubusercontent.com/haykshahnazaryan/bible-ararat/e0612548b606c727426776a565e924f6a7fde66f/src/bible_data.json
// The second transcription is incomplete. Use it only as a witness for seven
// paragraph tails in the same edition, matching the publisher's current text.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { BOOKS } from "./canon.mjs";

export const ararat = {
  id: "pack-hye-ararat", iso: "hye", language: "Armenian", languageNative: "Հայերեն",
  name: "Աստուածաշունչ · Արարատ (1896)", nameEn: "Eastern Armenian Ararat Bible (1896)",
  abbrev: "ARA1896", publisher: "Beblia · Eastern Armenian Ararat (1896)", license: "Public domain",
  origin: "Ararat 1896 · corrected transcription",
};
export const araratSource = {
  source: "Beblia · Ararat transcription",
  reference: "https://github.com/Beblia/Holy-Bible-XML-Format/blob/61622da8959f66266a977e50effd9534e9093384/ArmenianAraratBible.xml",
  sourceHash: "cdae31cd31c0655cfc01bb75b39aaff8a255fe460235931fcc46b255cb5c8dae",
  credit: "Eastern Armenian Ararat Bible, 1896. ScriptureID restored seven paragraph endings from the same historical translation, corrected a dropped letter in 1 Samuel 23:28 and removed a repetition in Job 31:17. Verse numbering follows the XML text. Some verses are combined or divided differently. The text-only presentation omits cross-reference markers.",
};
const witnessHash = "403ee8115af6130521cffff5572b25ba41fbe9fef3044ec46964cb2319912100";
const digest = raw => createHash("sha256").update(raw).digest("hex");
const read = input => Buffer.isBuffer(input) ? input : readFileSync(input);
const corrections = [
  [1,35,22], [15,5,7], [16,9,5], [42,9,44], [44,10,23], [44,15,23], [62,3,10],
];
// The Ararat witness orders the Old Testament differently, and lacks Joshua.
const order = [1,2,3,4,5,7,8,9,10,11,12,13,14,15,16,17,19,20,21,22,18,23,28,30,33,29,31,32,34,35,36,37,38,39,24,25,27,26,
  ...Array.from({length:27},(_,i) => 40+i)];
const address = (b,c,n) => [b,c,n].join(".");
const tailsHash = "fd66df72df267e97f9e0fd1b6187ae0ab5556a410e946d7032963ef524a0df17";
export function importArarat(xmlFile, witnessFile) {
  const input = read(xmlFile), witness = read(witnessFile);
  assert.equal(digest(input), araratSource.sourceHash);
  assert.equal(digest(witness), witnessHash);
  const xml = new TextDecoder("utf-8", {fatal:true}).decode(input);
  assert.ok(xml.includes('info="Public Domain"'));
  const books = JSON.parse(witness).flatMap(t => t.books);
  const tails = new Map();
  for (const [b,c,n] of corrections) {
    const page = books[order.indexOf(b)].chapters[c-1].body;
    const marker = 'class="vn">' + n + '</sup>';
    assert.ok(page.includes(marker));
    // In this pinned HTML the lost continuation occurs in the next heading
    // before the following numbered verse. The stars are footnote markers.
    const heading = page.split(marker)[1].split("<h3>")[1];
    const part = heading.split(/\d+/)[0].replaceAll("*", "").replace(/\s+/g," ").trim();
    assert.ok(part.length > 15 && !/[<>0-9]/.test(part));
    tails.set(address(b,c,n),part);
  }
  assert.equal(digest(JSON.stringify([...tails])), tailsHash);
  const result = [];
  let total = 0, edits = 0;
  // Accept only the checked single-line, verse-per-element layout of this file.
  for (const [,bookNo,body] of xml.matchAll(/<book number="(\d+)">([\s\S]*?)<\/book>/g)) {
    const b = +bookNo, canon = BOOKS[result.length];
    assert.equal(b, canon.order);
    const name = b === 6 ? "ՅԵՍՈՒ" : books[order.indexOf(b)].name;
    const chapters = [];
    for (const [,chapterNo,section] of body.matchAll(/<chapter number="(\d+)">([\s\S]*?)<\/chapter>/g)) {
      const c = +chapterNo;
      assert.equal(c,chapters.length+1);
      const lines = [...section.matchAll(/<verse number="(\d+)">([^<]*)<\/verse>/g)];
      assert.ok(lines.length);
      const content = lines.map(([,num,value],j) => {
        const n = +num;
        assert.equal(n,j+1);
        const key = address(b,c,n);
        let text = value.replace(/\{(?:nl|\*|\d*)\}/g,"").replace(/\s+/g," ").trim();
        if (tails.has(key)) {
          assert.ok(!text.includes(tails.get(key)));
          text += " " + tails.get(key);
          edits++;
        }
        if (key === "18.31.17") {
          const repeat = "18" + lines[j+1][2];
          assert.ok(text.endsWith(repeat));
          text = text.slice(0,-repeat.length).trimEnd();
          edits++;
        }
        if (key === "9.23.28") {
          assert.ok(text.includes(" աւիթին ") && text.endsWith(" 29"));
          text = text.slice(0,-3).replace(" աւիթին ", " Դաւիթին ");
          edits++;
        }
        assert.ok(/[Ա-Ֆա-և]/u.test(text) && !/[0-9{}<>&\uFFFD]/u.test(text),key);
        total++;
        return {type:"verse",number:n,content:[text]};
      });
      chapters.push({number:c,content});
    }
    assert.equal(chapters.length,canon.chapters);
    result.push({id:canon.code,name,chapters});
  }
  assert.equal(edits,9);
  assert.equal(total,31098);
  assert.equal(result.length,66);
  assert.equal(total,(xml.match(/<verse /g) ?? []).length);
  return result;
}
