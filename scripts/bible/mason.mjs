// Reads the reviewed KswSKMB 1.0 SWORD zText archive directly, preserving
// its notes and headings. Source https://crosswire.org/ftpmirror/pub/sword/packages/rawzip/KswSKMB.zip
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { inflateSync } from "node:zlib";
import { BOOKS } from "./canon.mjs";

export const mason = {
  id: "pack-ksw-mason", iso: "ksw", language: "S'gaw Karen", languageNative: "ကညီကျိာ်",
  name: "S'gaw Karen Mason Bible (1853)", abbrev: "SKMB",
  publisher: "Francis Mason · Myanmar Bible Society", license: "Public domain", origin: "KswSKMB 1.0",
};
export const masonSource = {
  source: "CrossWire Bible Society", reference: "https://crosswire.org/sword/modules/ModInfo.jsp?modName=KswSKMB",
  sourceHash: "8f1d59c7ce7d80f5b70978e16bac693938c14916d26b65d825c44bd4feaada32",
  credit: "Translated by Francis Mason, published in 1853 and digitized by the Myanmar Bible Society. Corrections by Richard Horlings. This presentation preserves the source numbering. Matthew 17:21 and 23:13 are in notes. Luke 17:36 has no text in the source.",
};

const plain = s => s.replace(/<[^>]*>/g, "").trim();
const words = s => plain(s).replace(/\\f\*?|\s/g, "");
const decode = new TextDecoder("utf-8",{fatal:true});

function render(raw, ch, number) {
  const blocks = [];
  const verse = {type:"verse", number, content:[]};
  for (const part of raw.split(/(<note\b[^]*?<\/note>|\\f [^]*?\\f\*|<title\b[^]*?<\/title>)/)) {
    if (/^(<note|\\f )/.test(part)) {
      const notes = ch.footnotes ??= [];
      const text = plain(part.replace(/\\f\*?/g,""));
      assert.ok(text);
      verse.content.push({noteId:notes.length});
      notes.push({noteId:notes.length,text});
    } else if (part.startsWith("<title")) {
      blocks.push({type:"hebrew_subtitle",content:[plain(part)]});
    } else {
      const text = plain(part);
      if (!text) continue;
      assert.ok(!/[<>\\\uFFFD]/u.test(text));
      verse.content.push(text);
    }
    if (verse.content.length && !blocks.includes(verse)) blocks.push(verse);
  }
  assert.ok(verse.content.length);
  const shown = blocks.flatMap(b=>b.content).map(p=>typeof p==="string" ? p : ch.footnotes[p.noteId].text).join("");
  assert.ok(words(raw)===words(shown));
  ch.content.push(...blocks);
}

export function importMason(zip, grid) {
  assert.equal(createHash("sha256").update(readFileSync(zip)).digest("hex"), masonSource.sourceHash);
  const read = name => execFileSync("unzip",["-p",zip,name],{maxBuffer:4*1024*1024});
  const conf = decode.decode(read("mods.d/kswskmb.conf"));
  assert.match(conf,/^DistributionLicense=Public Domain$/m);
  assert.match(conf,/^Versification=KJV$/m);
  const books = [];
  for (const [part, canon] of [["ot",BOOKS.slice(0,39)],["nt",BOOKS.slice(39)]]) {
    const file = ext => read("modules/texts/ztext/kswskmb/" + part + "." + ext);
    const sizes = file("bzs"), index = file("bzv"), source = file("bzz");
    assert.equal(sizes.length, (canon.length + 1) * 12);
    // The first two entries are the module and testament headers.
    let at = 20;
    for (const [i,book] of canon.entries()) {
      const pos = (i + 1) * 12;
      const start = sizes.readUInt32LE(pos);
      const bytes = inflateSync(source.subarray(start, start+sizes.readUInt32LE(pos+4)), {maxOutputLength:4*1024*1024});
      assert.equal(bytes.length, sizes.readUInt32LE(pos+8));
      const next = () => {
        const block = index.readUInt32LE(at);
        const from = index.readUInt32LE(at+4);
        const size = index.readUInt16LE(at+8);
        at += 10;
        if (size) assert.ok(block===i+1 && from+size<=bytes.length);
        return decode.decode(bytes.subarray(from,from+size));
      };
      const header = next();
      assert.ok(header.includes('osisID="' + book.osis + '"'), book.osis);
      const name = /<milestone n="([^"]+)" type="x-usfm-toc2"\/>/.exec(header)[1];
      const chapters = grid[book.id].map((max,j) => {
        const ch = {number:j+1, content:[]};
        const line = next();
        assert.ok(line.includes('osisID="' + book.osis + '.' + ch.number + '"') && !plain(line));
        for (let n=1; n<=max; n++) {
          const raw = next();
          if (book.code==="LUK" && ch.number===17 && n===36) assert.equal(raw,"");
          else render(raw,ch,n);
        }
        return ch;
      });
      assert.equal(chapters.length,book.chapters);
      books.push({id:book.code,name,chapters});
    }
    assert.equal(at,index.length);
  }
  assert.equal(books.length,66);
  return books;
}
