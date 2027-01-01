// Verified source: https://ebible.org/Scriptures/tczchongthu_usfm.zip
// Invoke importChongthu() with the downloaded USFM archive. No network is needed.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { BOOKS } from "./canon.mjs";

export const chongthu = {
  id: "nl-tcz-tczchongthu", iso: "tcz", language: "Chin, Thado", languageNative: "Chongthu",
  name: "PATHEN LEKHABU THENG (draft)", nameEn: "The Holy Bible in the Chongthu Dialect of India (draft)",
  abbrev: "TCZCHONGTHU", publisher: "Copyright © 2020 Chongthu Bible Translation Team",
  license: "CC BY-SA 4.0", origin: "tczchongthu 2026-12-24",
};
export const chongthuSource = {
  source: "eBible.org", reference: "https://ebible.org/tczchongthu/copyright.htm",
  sourceHash: "7302e65af7e82b4979dc5b5135de0c83594f4828ca1c2d7f1a574ed08062e611",
  credit: "The Holy Bible in the Chongthu Dialect of India. Draft in progress. All 66 books and 1,189 chapters have text. Some verse numbers are absent in the published draft. ScriptureID has retained the original numbering and formatted the Scripture text, chapter headings, notes and cross-references under the same licence. No publisher endorsement is implied.",
};

function parse(raw, expected) {
  const id = /^\\id (\w+)/.exec(raw)[1];
  assert.equal(id, expected.code);
  const name = /^\\toc2 (.+)/m.exec(raw)[1].trim();
  const text = raw.slice(raw.indexOf("\\c 1 "));
  const chapters = [];
  let chapter, block;
  const strip = s => s.replace(/\\(?:ft|fr|fqa|xt|xo|nd|\+?it|qs|wj)(?:\*| +)/g, "");
  const emit = (s, newline) => {
    assert.ok(block);
    for (const part of s.split(/(\\[fx] [^]*?\\[fx]\*)/)) {
      if (!part) continue;
      if (/^\\[fx] /.test(part)) {
        const notes = chapter.footnotes ??= [];
        const value = strip(part.slice(3,-3).replace(/^[-+*] +/, "")).trim();
        assert.ok(value && !value.includes("\\"));
        block.content.push({noteId: notes.length});
        notes.push({noteId: notes.length, text: value});
      } else {
        const plain = strip(part);
        assert.ok(!plain.includes("\\"), id + " " + chapter.number + " " + plain);
        if (plain) block.content.push((newline && block.content.length ? "\n" : "") + plain);
      }
      newline = false;
    }
  };
  for (const line of text.split("\n").map(s => s.trim())) {
    if (!line || line === "\\") continue;
    const [,tag, value] = /^\\(\w+)(?: (.*))?$/.exec(line);
    if (tag === "c") {
      assert.equal(+value, chapters.length + 1);
      chapter = {number:+value, content:[]};
      chapters.push(chapter);
      block = undefined;
    } else if (tag === "v") {
      const [,n,t,s] = /^(\d+)(?:-(\d+))?(?: (.*))?$/.exec(value);
      block = {type:"verse", number:+n, ...(t ? {through:+t} : {}), content:[]};
      chapter.content.push(block);
      if (s) emit(s);
    } else if (/^(s1|ms1|sp|d|qa)$/.test(tag) || (!block && value)) {
      block = {type:tag==="d" ? "hebrew_subtitle" : "heading", content:[]};
      chapter.content.push(block);
      emit(value);
    } else {
      assert.match(tag,/^(m|b|li1|lim1|p|pm|pmo|q[12]|qm[12]|qr|tr|th[123]|tc[123]|nb|pc)$/);
      if (value) emit(value,true);
    }
  }
  assert.equal(chapters.length, expected.chapters);
  for (const ch of chapters) {
    let last = 0;
    for (const b of ch.content) {
      assert.ok(b.content.length);
      if (b.type !== "verse") continue;
      assert.ok(b.number > last && (!b.through || b.through > b.number));
      last = b.through ?? b.number;
      assert.ok(b.content.some(t => typeof t === "string" && /[\p{L}\d]/u.test(t)), id + " " + ch.number + ":" + b.number);
    }
    assert.ok(last);
  }
  // Independent literal stream check, including every cross-reference and note.
  const source = text.replace(/\\[cv] \d+(?:-\d+)?/g,"").replace(/\\[fx] [-+*] /g,"")
    .replace(/\\\+?[a-z0-9]+\*?|\\/g,"").replace(/\s+/g,"");
  const printed = chapters.map(c => c.content.map(b => b.content.map(p =>
    typeof p === "string" ? p : c.footnotes[p.noteId].text).join("")).join("")).join("").replace(/\s+/g,"");
  assert.ok(source===printed, "Source differs in " + id + " " + source.length + " " + printed.length);
  return {id,name,chapters};
}

export function importChongthu(zip) {
  assert.equal(createHash("sha256").update(readFileSync(zip)).digest("hex"), chongthuSource.sourceHash);
  const raw = execFileSync("unzip",["-p",zip,"*.usfm"],{maxBuffer:32*1024*1024});
  const docs = new TextDecoder("utf-8",{fatal:true}).decode(raw).split(/(?=\\id )/g)
    .map(t=>t.replace(/\r|\uFEFF/g,"").trim()).filter(t => t && !/^\\id (FRT|INT) /.test(t));
  assert.equal(docs.length,66);
  return docs.map((doc,i) => parse(doc, BOOKS[i]));
}
