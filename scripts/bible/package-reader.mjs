// Rebuild reviewed on-site editions with Node 22 and unzip. Run from the project root:
// node scripts/bible/package-reader.mjs /path/to/originals && node scripts/facts.mjs
// Sources have fixed checksums. Never fetch or re-package a text on a reader request.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { brotliCompressSync, constants } from "node:zlib";
import { BOOKS } from "./canon.mjs";
import { pack, unpack } from "./packs.mjs";
import { importEdition, sources } from "./door43.mjs";
import { chongthu, chongthuSource, importChongthu } from "./chongthu.mjs";
import { mason, masonSource, importMason } from "./mason.mjs";
import { duvoisin, duvoisinSource, importDuvoisin } from "./duvoisin.mjs";
import { emendatioEditions } from "./emendatio.mjs";
import { historicalEditions } from "./historical-xml.mjs";
import { ararat, araratSource, importArarat } from "./ararat.mjs";

const dir = resolve(process.argv[2]);
const root = "data/bibles";
const output = join(root, "reader-packs");
const world = join(root, "world.json");
const rows = JSON.parse(readFileSync(world, "utf8"));
const grid = JSON.parse(readFileSync(join(root, "grid.json"), "utf8"));
const registry = {};
const sha = raw => createHash("sha256").update(raw).digest("hex");
mkdirSync(output, { recursive: true });

function checked(file, hash) {
  const raw = readFileSync(join(dir, file));
  assert.equal(sha(raw), hash, "Review changes in " + file);
  return raw;
}

function listEdition(meta, chapters = 1189) {
  const row = {...meta, scope: "Complete Bible", books: 66, chapters};
  const old = rows.findIndex(r => r.id === meta.id);
  if (old >= 0) {
    assert.equal(rows[old].iso, meta.iso);
    rows[old] = row;
  } else {
    // Leave existing localized entries in their original order.
    const key = t => (t.iso === "eng" ? "" : t.language) + "\t" + t.name;
    const at = rows.findIndex(t => key(t).localeCompare(key(row), "en") > 0);
    rows.splice(at < 0 ? rows.length : at, 0, row);
  }
}

// Some historical editions have the longer Vulgate forms of Esther and Daniel.
// Verify those counts explicitly. A longer book can never compensate for a short one.
const vulgate = { EST: 16, DAN: 14 };
function add(meta, evidence, books, overrides = {}) {
  const {id} = meta;
  assert.match(id, /^(pack-[a-z0-9_-]+|ao-npi_ulb|nl-tcz-tczchongthu)$/);
  assert.ok(!registry[id]);
  assert.equal(books.length, 66);
  let verses = 0, offset = 0;
  const hash = createHash("sha256");
  const index = [];
  const chunks = books.map((book, i) => {
    assert.equal(book.id, BOOKS[i].code);
    assert.ok(book.name.trim());
    assert.equal(book.chapters.length, overrides[book.id] ?? BOOKS[i].chapters);
    for (const [j, chapter] of book.chapters.entries()) {
      assert.equal(chapter.number, j + 1);
      let last = 0;
      const lines = chapter.content.filter(b => b.type === "verse");
      assert.ok(lines.some(line => line.content.some(t => typeof t === "string" && /\p{L}/u.test(t))));
      for (const line of lines) {
        assert.ok(Number.isInteger(line.number) && line.number > last && line.content.length > 0);
        last = line.through ?? line.number;
        assert.ok(Number.isInteger(last) && last >= line.number);
        verses++;
      }
    }
    const raw = JSON.stringify(book);
    assert.ok(!raw.includes("\uFFFD"));
    hash.update(raw);
    const data = brotliCompressSync(raw, {params: {[constants.BROTLI_PARAM_QUALITY]: 6}});
    const variant = book.chapters.length !== BOOKS[i].chapters ? { chapters: book.chapters.length } : {};
    index.push({id: book.id, name: book.name, ...variant, offset: offset + 4, length: data.length, hash: sha(data)});
    offset += 4 + data.length;
    return data;
  });
  const archive = pack(chunks);
  const digest = hash.digest("hex");
  unpack(archive, digest);
  writeFileSync(join(output, id + ".pack"), archive);
  registry[id] = {...evidence, digest, verses, books: index};
  listEdition(meta, books.reduce((total, b) => total + b.chapters.length, 0));
  console.log(id, books.length, verses, archive.length);
}

for (const entry of sources) {
  const {key, release, iso, language, languageNative, name, abbrev, publisher, license} = entry;
  const ne = key === "ne_ulb";
  add({
    id: ne ? "ao-npi_ulb" : "pack-" + key, iso, language, languageNative,
    name: ne ? "पवित्र बाइबल" : name,
    ...(ne ? {nameEn: name} : key === "es-419_ulb" ? {nameEn: "Latin American Spanish Unlocked Literal Bible"} : {}),
    abbrev, publisher: "© " + publisher, license, origin: key + " " + release,
  }, {
    source: "Door43", reference: entry.origin, sourceHash: entry.sha256,
    credit: entry.attribution + " ScriptureID formatted this edition for reading under the same licence. Verse ranges, textual variants and numbering follow the source. No endorsement is implied.",
  }, importEdition(entry, dir));
}

const getBible = [
  {key: "danish", iso: "dan", language: "Danish", languageNative: "Dansk", name: "Danish OT 1931 + NT 1907 (original orthography)",
    abbrev: "DA1931", credit: "Text prepared by Ulrik Sandborg-Petersen and contributors. Original spelling retained.",
    hash: "c892a7514cbea5f47354e17005c93f0619493f5a786a481054f1e8d4be786adc"},
  {key: "korean", iso: "kor", language: "Korean", languageNative: "한국어", name: "성경전서 개역한글판",
    nameEn: "Korean Revised Version (1952/1961)", abbrev: "KRV", credit: "Korean Bible Society, 1961. Wikisource transcription. Joined verses and omission notices follow the source.",
    hash: "5aca258f3429d38171dc1c51d69025a2c0ea8800dd9ac899d584b596a089eebe"},
];
for (const {key, hash, credit, ...meta} of getBible) {
  const raw = JSON.parse(checked(key + ".json", hash));
  assert.equal(raw.distribution_license, "Public Domain");
  add({id: "pack-" + key, ...meta, publisher: "CrossWire Bible Society", license: "Public domain",
    origin: key + " " + raw.distribution_version}, {
    source: "GetBible", reference: "https://api.getbible.net/v2/" + key + ".json", sourceHash: hash, credit,
  }, raw.books.map((b,i) => {
    assert.equal(b.nr, i + 1);
    return {id: BOOKS[i].code, name: b.name, chapters: b.chapters.map(c => ({
      number: c.chapter, content: c.verses.map(v => {
        assert.ok(v.text.trim() && v.chapter === c.chapter);
        return {type: "verse", number: v.verse, content: [v.text]};
      }),
    }))};
  }));
}

// Geneva and BSE follow the 31,102-verse grid exactly.
function fromRows(rows, names) {
  let pos = 0;
  const books = BOOKS.map(({id, code}) => ({id: code, name: names[code],
    chapters: grid[id].map((max, i) => ({number: i + 1, content: Array.from({length: max}, (_,j) => {
      const [book, chapter, number, text] = rows[pos++];
      assert.ok(book === code && chapter === i + 1 && number === j + 1 && /\p{L}/u.test(text));
      return {type: "verse", number, content: [text]};
    })})),
  }));
  assert.equal(pos, rows.length);
  assert.equal(pos, 31102);
  return books;
}
const geneva = "434e90526a770295febdd4946ff50ae468cfdc4e9ee32232b2239112ac6c198e";
const {verses, metadata} = JSON.parse(checked("geneva.json", geneva));
assert.equal(metadata.module, "geneva");
assert.match(metadata.copyright_statement, /in the Public Domain/);
assert.equal(+metadata.restrict, 0);
add({id: "pack-geneva1587", iso: "eng", language: "English", name: "Geneva Bible 1587", abbrev: "GNV1587",
  publisher: "Bible SuperSearch", license: "Public domain", origin: "geneva 6.2.0"}, {
  source: "Bible SuperSearch", reference: "https://api.biblesupersearch.com/api/download?bible=geneva&format=json",
  sourceHash: geneva, credit: "The 1587 Geneva edition in its historical spelling.",
}, fromRows(verses.map(v => [BOOKS[v.book-1].code, v.chapter, v.verse, v.text]),
  Object.fromEntries(verses.map(v => [BOOKS[v.book-1].code, v.book_name]))));

const vpl = "a0da351ff9a2c3f3ac4827b4d05ad433f7069ba7deb4470a374da50433d78ef9";
const usfm = "64eb13fe4ca43d9e1952ab77a9b2dcaea6d9d06ee687231d2e0e6ad57e2a1823";
function unzip(file, hash, pattern) {
  checked(file, hash);
  return execFileSync("unzip", ["-p", join(dir, file), pattern], {encoding: "utf8", maxBuffer: 32 * 1024 * 1024});
}
const names = {};
for (const part of unzip("latbse_usfm.zip", usfm, "*.usfm").split("\\id ").slice(1)) {
  names[part.split(/\s/)[0]] = /^\\h (.+)$/m.exec(part)?.[1]?.trim();
}
const aliases = {SOL:"SNG", EZE:"EZK", JOE:"JOL", NAH:"NAM", MAR:"MRK", JOH:"JHN", PHI:"PHP", JAM:"JAS",
  "1JO":"1JN", "2JO":"2JN", "3JO":"3JN"};
const latin = unzip("latbse_vpl.zip", vpl, "latbse_vpl.txt").trim().split(/\r?\n/).filter(Boolean).map(line => {
  const [,id,c,v,text] = /^(\w+) (\d+):(\d+) (.+)$/.exec(line);
  return [aliases[id] ?? id, +c, +v, text];
}).filter(([code]) => BOOKS.some(b => b.code === code));
add({id: "pack-latbse", iso: "lat", language: "Latin", languageNative: "Latina", name: "Biblia Sacra Evangelica (1708)",
  abbrev: "BSE", publisher: "Sebastian Schmidt · Oratio Press LLC", license: "CC BY 4.0", origin: "latbse 2026-12-31"}, {
  source: "eBible.org", reference: "https://ebible.org/latbse/copyright.htm", sourceHash: vpl,
  credit: "Latin translation by Sebastian Schmidt, 1708, public domain. Editorial normalization, versification alignment and formatting © 2026 Oratio Press LLC. The publisher used AI-assisted OCR and corrections against scans, restored Jeremiah 31:17 and supplied Joshua 21:36–37 in brackets from 1 Chronicles 6:78–79. ScriptureID presents 66 of the 80 books in plain verse format without the editorial apparatus. No endorsement is implied.",
}, fromRows(latin, names));

const addVulgate = (meta, evidence, books) => add(meta, evidence, books, vulgate);
emendatioEditions(dir, addVulgate);
addVulgate(duvoisin, duvoisinSource, importDuvoisin(dir));
historicalEditions(dir, grid, add);
add(ararat, araratSource, importArarat(join(dir, "ArmenianAraratBible.xml"), join(dir, "armenianMirror.json")));
add(mason, masonSource, importMason(join(dir, "KswSKMB.zip"), grid));
add(chongthu, chongthuSource, importChongthu(join(dir, "tczchongthu_usfm.zip")));
assert.equal(sha(readFileSync("public/scripture/khmer-ulb.pdf")), "0f74b9ccff19f44ce64507ecddcc7f2fc1d3699435b20348d93f11bae07e2729");
listEdition({id: "pdf-khm-ulb", iso:"khm", language:"Khmer", languageNative:"ខ្មែរ",
  name:"Khmer Unlocked Literal Bible", nameEn:"Khmer ULB · Original pages", abbrev:"ULB",
  license:"CC BY-SA 4.0", publisher:"© 2022 Wycliffe Associates", origin:"Khmer ULB · 29 January 2025"});

const parts = checkedKikongo("kikongo-parts.json", "f45843fa509a09c0e5456e0574de22f6f6b43d1976d8a33610f413c0b120072e");
function checkedKikongo(file, hash) {
  const bytes = readFileSync(join(root, file));
  assert.equal(sha(bytes), hash, file);
  return JSON.parse(bytes);
}
for (const part of parts) {
  assert.equal(sha(readFileSync(join("public/scripture", part.file))), part.sha256);
}
const starts = checkedKikongo("kikongo-index.json", "a61dbf9ecef8dabccb2f371009b62080f9bedd51ae258197c6f54c03950986e6");
assert.deepEqual(starts.map(b => [b.id, b.pages.length]), BOOKS.map(b => [b.code, b.chapters]));
listEdition({id:"pdf-kng-1905", iso:"kng", language:"Koongo", languageNative:"Kikongo",
  name:"Nkand’ a Nzambi (1905)", nameEn:"Kikongo Bible · Fioti (1905)", abbrev:"KNG1905",
  license:"Public domain", publisher:"British and Foreign Bible Society", origin:"KNGK05 · London, 1905"});

writeFileSync(join(output, "index.json"), "{\n" + Object.entries(registry).map(([id, data]) =>
  JSON.stringify(id) + ":" + JSON.stringify(data)).join(",\n") + "\n}\n");
writeFileSync(world, "[\n" + rows.map(row => (row.id.startsWith("eb-") ? "  " : "") + JSON.stringify(row)).join(",\n") + "\n]\n");
