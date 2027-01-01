// Only accepts the reviewed public-domain files at these exact hashes.
// Raw XML has sequential book numbers and no book titles, entities or markup within verses.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { BOOKS } from "./canon.mjs";

const base = "https://raw.githubusercontent.com/Beblia/Holy-Bible-XML-Format/61622da8959f66266a977e50effd9534e9093384/";
const frenchNames = JSON.parse(readFileSync(new URL("../../data/bibles/book-names.json", import.meta.url))).LSG;
const texts = [
  {
    file: "FrenchBBBBible.xml", hash: "2837a216958595f38282d69e5ee4c41c3dc5d15183578fcb0e357506a6d56e89",
    id: "pack-fra-bbb", iso: "fra", language: "French", languageNative: "Français",
    name: "La Bible annotée · Bovet et Bonnet (1900)", nameEn: "French Bovet–Bonnet Bible (1900)", abbrev: "BBB1900",
    publisher: "Félix Bovet · Louis Bonnet",
    credit: "La Bible annotée, French translation of the Old Testament by Félix Bovet and of the New Testament by Louis Bonnet. Bible Bovet Bonnet, 1900. Verse text from the Beblia public-domain XML, without the commentary. Numbering follows the 31,102-verse reference grid. Catalogue record FREBBB, Digital Bible Society.",
  },
  {
    file: "Irish1817Bible.xml", hash: "c5dcbf10eef50ce4c1b89cc17f76e18e5f03c227fefef7a039b21c0eca136add",
    id: "pack-gle-bedell", iso: "gle", language: "Irish", languageNative: "Gaeilge",
    name: "An Bíobla Naomhtha (1817)", nameEn: "Bedell Irish Bible (1817)", abbrev: "BEDELL",
    credit: "Bedell edition, first published in this form by the British and Foreign Bible Society in 1817. Maintained on behalf of the National Bible Society of Ireland and the Bible Society in Northern Ireland.",
  },
  {
    file: "Xhosa1920Bible.xml", hash: "7c64b2467548ab7b10a5042f60d5ecec96ff3fb60ed2ccc1512644e7e1f6cfb9",
    id: "pack-xho-appleyard", iso: "xho", language: "Xhosa", languageNative: "isiXhosa",
    name: "Incwadi Yeziba̔lo Ezingcwele (1902)", nameEn: "Xhosa Appleyard Bible (1864, 1902)", abbrev: "XHO1902A",
    credit: "The 1902 Appleyard text as identified on the title record. The account of Joash’s age at accession is included at the start of 2 Kings 12:1.",
  },
  {
    file: "Tswana1890Bible.xml", hash: "d1007d0a8aa8fe93741027e56199e597c2c8dd5e40c98d9cb553ef7c52fd0740",
    id: "pack-tsn-moffat", iso: "tsn", language: "Tswana", languageNative: "Setswana",
    name: "Bibela ea Boitsépho (1890)", nameEn: "Setswana Moffat Bible (Sechuana Tlhaping, 1890)", abbrev: "TSN1890",
    credit: "Historical Setswana translation by Robert Moffat. Hebrews 13:24–25, missing in the XML, is restored as a single range from the same 1890 edition in the Digital Bible Society archive (TSNOLD, Bahebera, p. 15). 3 John ends at verse 15.",
  },
];

// Verified against both the public-domain TSNOLD Bahebera page 15 and the TSN1890 chapter.
// https://luna.dbs.org/bibles/TSNOLD/pdf/books/58_HEB.pdf#page=15
// https://www.bible.com/en-GB/bible/2608/HEB.13.TSN1890
const closing = "Rumerisañ bagogi ba lona botle, le baitsephi botle. Ba Itale ba lo rumerisa. Tsegohaco e ne le lona lotle. Amena.";

export function historicalEditions(dir, grid, add) {
  for (const {file, hash, credit, publisher = "British and Foreign Bible Society", ...meta} of texts) {
    const raw = readFileSync(join(dir, file));
    assert.equal(createHash("sha256").update(raw).digest("hex"), hash, "Verify " + file);
    const source = new TextDecoder("utf-8", {fatal: true}).decode(raw);
    const books = [];
    let book, chapter, total = 0;
    for (const line of source.split(/\r?\n/).map(s => s.trim())) {
      if (!line || /^<(\?xml |bible |testament |\/(chapter|book|testament|bible)>)/.test(line)) continue;
      let m = /^<book number="(\d+)">$/.exec(line);
      if (m) {
        assert.equal(+m[1], books.length + 1);
        const b = BOOKS[books.length];
        book = {id:b.code, name:meta.iso === "fra" ? frenchNames[books.length] : b.id.replace(/^(\d)/, "$1 ").replace(/\b[a-z]/g, s => s.toUpperCase())
          .replace("Songofsongs", "Song of Songs").replace("Songofsolomon", "Song of Solomon"), chapters:[]};
        books.push(book);
        chapter = undefined;
        continue;
      }
      m = /^<chapter number="(\d+)">$/.exec(line);
      if (m) {
        assert.equal(+m[1], book.chapters.length + 1);
        chapter = {number:+m[1], content:[]};
        book.chapters.push(chapter);
        continue;
      }
      m = /^<verse number="(\d+)">([^<>&]+)<\/verse>$/.exec(line);
      assert.ok(m && /\p{L}/u.test(m[2]) && !m[2].includes("\uFFFD"), file + " invalid text");
      assert.equal(+m[1], chapter.content.length + 1);
      chapter.content.push({type:"verse", number:+m[1], content:[m[2]]});
      total++;
    }
    assert.equal(total, (source.match(/<verse /g) ?? []).length);
    if (meta.iso === "tsn") {
      const h = books.find(b => b.id === "HEB").chapters[12];
      assert.equal(h.content.at(-1).number, 23);
      h.content.push({type:"verse", number:24, through:25, content:[closing]});
    }
    for (const [i,b] of books.entries()) {
      for (const [j,c] of b.chapters.entries()) {
        let expected = grid[BOOKS[i].id][j];
        if (meta.iso === "xho" && b.id === "2KI" && c.number === 11) expected--;
        if (meta.iso === "tsn" && b.id === "3JN") expected++;
        assert.equal(c.content.at(-1).through ?? c.content.at(-1).number, expected);
      }
    }
    add({...meta, publisher, license:"Public domain", origin:file}, {
      source:"Beblia", sourceHash:hash, reference:base + file, credit,
    }, books);
  }
}
