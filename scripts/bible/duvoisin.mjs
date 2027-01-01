// Basque Bible Saindua, Jean Pierre Duvoisin (1859–1865).
// Source and reproduction statement: https://klasikoak.armiarma.eus/kgriburuz.htm
// Place each file exported in duvoisinFiles under the originals directory.
// Download each one from duvoisinBase + file. Only the 66 specified books are used.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { BOOKS } from "./canon.mjs";

export const duvoisin = {
  id: "pack-eus-duvoisin", iso: "eus", language: "Basque", languageNative: "Euskara",
  name: "Bible Saindua (1859–1865)", nameEn: "Duvoisin Basque Bible (1859–1865)",
  abbrev: "EUS1865", publisher: "Jean Pierre Duvoisin · Klasikoen Gordailua", license: "Public domain",
  origin: "Bible Saindua · 66 books from volumes I–III",
};
export const duvoisinBase = "https://klasikoak.armiarma.eus/idazlanak/D/";
export const duvoisinSource = {
  source: "Klasikoen Gordailua", reference: duvoisinBase + "DuvoisinBibleaI.htm",
  sourceHash: "646e4872ad2842f89cff2a0ce09a90444ca7c2c7d076614e23c236ffd577a7ed",
  credit: "Basque translation from the Latin Vulgate by Jean Pierre Duvoisin (1859–1865). Electronic edition by Josu Landa Ijurko for Klasikoen Gordailua, based on the 1973 facsimile. ScriptureID includes 66 books with the full Esther and Daniel. The source restarts verse numbers within Psalms 9 and 113. These are numbered continuously here. Two label errors are normalized at Deuteronomy 6:18 and Luke 23. The archive ends 1 Corinthians 16 at verse 23 without a separate grace greeting. Its wording and spelling are retained.",
};
const span = (a, b) => Array.from({length: b - a + 1}, (_, i) => i + a);
export const duvoisinFiles = [
  ["I", span(2,15)], ["II", [2,3,...span(6,11),14,15,16,...span(18,31)]], ["III", span(2,28)],
].flatMap(([vol, nums]) => nums.map(n => "DuvoisinBiblea" + vol + String(n).padStart(3,"0") + ".htm"));

function plain(raw) {
  const text = raw.replace(/<[^>]+>/g," ").replaceAll("&nbsp;"," ").replaceAll("&ntilde;","ñ")
    .replaceAll("&#151;","—").replaceAll("&#177;","±").replaceAll("&eth;","ð").replace(/\s+/g," ").trim();
  assert.ok(!/[<>&\uFFFD]/u.test(text));
  return text;
}
function roman(s) {
  const values = {I:1,V:5,X:10,L:50,C:100};
  const seq = [...s].map(c => values[c]);
  return seq.reduce((n,v,i) => n + (seq[i+1] > v ? -v : v), 0);
}
function parse(raw, {code,chapters:usual}) {
  const html = new TextDecoder("utf-8", {fatal:true}).decode(raw);
  assert.ok(html.trimEnd().endsWith("</html>"));
  const first = html.indexOf('<font class=titulua SIZE=4><B>');
  assert.ok(first > 0);
  const lines = html.slice(first).split("</td>")[0].split(/<P[^>]*>/).map(plain).filter(Boolean);
  const name = lines.splice(0, html.split('<font class=titulua SIZE=4><B>').length-1).join(" ");
  const chapters = [];
  let current, last, verse;
  const pending = [];
  const heading = text => ({type:"heading", content:[text]});
  function start(number) {
    assert.equal(number,chapters.length+1);
    current = {number,content:pending.splice(0)};
    chapters.push(current);
    verse = null;
    last = 0;
  }
  if (usual === 1) start(1);
  for (let line of lines) {
    if (code === "LAM" && (!current || line === "JEREMIAS PROFETAREN OTHOITZA") && !/ KAP\./.test(line)) {
      pending.push(heading(line));
      continue;
    }
    if (code === "PRO" && line === "SALOMONEN PARABOLAK") {
      pending.push(heading(line));
      continue;
    }
    const ch = /^([IVXLC]+)[.:]? (?:KAP|PSAL)\.?$/.exec(line);
    if (ch) {
      start(code === "LUK" && ch[1] === "XXIIL" ? 23 : roman(ch[1]));
      continue;
    }
    if (code === "REV" && line === "BIBLE SAINDUAREN AKHABANTZA") {
      current.content.push(heading(line));
      continue;
    }
    if (code === "PSA" && current.number === 9 && line.startsWith("X. Psal. 1.")) {
      current.content.push(heading("X. Psal."));
      line = line.slice("X. Psal. ".length);
    }
    const match = /^([A-Z]+\. )?(\d+)\.? (.+)$/.exec(line);
    if (!match) {
      assert.ok(verse && !/\d/.test(line));
      verse.content.push({lineBreak:true},line);
      continue;
    }
    const [,prefix="",n,text] = match;
    let number = +n;
    assert.ok(!prefix || code === "LAM" || code === "PSA",code+" "+line);
    if (code === "DEU" && current.number === 6 && number === 28 && last === 17) number = 18;
    if (code === "PSA") {
      if (current.number === 9 && last >= 21) number += 21;
      if (current.number === 113 && last >= 8) number += 8;
      if (!last && current.number === 115) last = 9;
      if (!last && current.number === 147) last = 11;
    }
    assert.equal(number,last+1,code + " " + current.number + " verse " + n);
    assert.ok(/\p{L}/u.test(text));
    last = number;
    verse = {type:"verse",number,content:[prefix+text]};
    current.content.push(verse);
  }
  assert.equal(pending.length,0);
  assert.equal(chapters.length,code === "EST" ? 16 : code === "DAN" ? 14 : usual,code);
  for (const c of chapters) assert.ok(c.content.some(v=>v.type==="verse"));
  return {id:code,name,chapters};
}

export function importDuvoisin(dir) {
  const sources = duvoisinFiles.map(f=>readFileSync(join(dir,f)));
  assert.equal(createHash("sha256").update(Buffer.concat(sources)).digest("hex"),duvoisinSource.sourceHash);
  assert.equal(sources.length,66);
  const books = BOOKS.map((b,i)=>parse(sources[i],b));
  const chapters = books.flatMap(b=>b.chapters);
  assert.equal(chapters.length,1197);
  assert.equal(chapters.reduce((n,c)=>n+c.content.filter(v=>v.type==="verse").length,0),31433);
  return books;
}
