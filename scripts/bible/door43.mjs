// Offline importer for the reviewed Door43 releases in door43.json.
// Usage: node scripts/bible/door43.mjs <zip-directory> <output-directory>
// Missing archives are fetched once. Requires curl and unzip, never used by the reader.
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {existsSync, mkdirSync, readFileSync, writeFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {BOOKS} from "./canon.mjs";

const digest = raw => createHash("sha256").update(raw).digest("hex");
const check = (ok, why) => { if (!ok) throw Error(why); };
export const sources = JSON.parse(readFileSync(new URL("./door43.json", import.meta.url), "utf8"));

// Only the finite USFM subset present in the reviewed sources is accepted.
// Retain verse bridges, translator notes, section titles and poetry. Alignment
// metadata in ROB is lexical indexing, never part of the reader's text.
export function parseBook(source, expected) {
  const doc = source.replace(/\\f\s+[^]*?\\f\*/g, s=>s.replace(/\r?\n/g," ")).replace(/\r/g, "").replace(/\uFEFF/g,"")
    .replace(/\\zaln-[se][^\\]*\\\*/g, "").replace(/\\w ([^|\\]*)\|[^\\]*\\w\*/g, "$1");
  const id = /^\\id\s+([A-Z0-9]+)/.exec(doc)?.[1];
  const name = /^\\(?:h|toc2)[ \t]+(.+)$/m.exec(doc)?.[1]?.trim();
  check(id === expected.code && name, "Book header mismatch " + expected.code);
  const chapters = [];
  let chapter, block;
  function emit(value, separator) {
    const place = id + " " + chapter.number;
    check(block, "Orphan line " + place + " " + value.slice(0,60));
    let text = "";
    const flush = () => {
      if (text.length) block.content.push(text);
      text = "";
    };
    for (const part of value.split(/(\\f\s+[\s\S]*?\\f\*)/g)) {
      if (part.startsWith("\\f ")) {
        flush();
        const note = part.slice(3, -3).replace(/^[+-]\s*/, "").replace(/\\(?:fqa?|fr|ft)\b\*?/g, "").replace(/\s+/g," ").trim();
        check(note && !note.includes("\\"), "Unsupported footnote " + place + " " + note.slice(0, 70));
        const notes = chapter.footnotes ??= [];
        block.content.push({noteId: notes.length});
        notes.push({noteId: notes.length, text: note});
      } else {
        check(!part.includes("\\"), "Unsupported marker " + place + " " + part.slice(-130));
        text += part;
      }
    }
    if (text && block.content.length && separator && typeof block.content.at(-1) === "string") {
      block.content[block.content.length-1] += separator + text;
    } else flush();
  }
  for (const raw of doc.replace(/(\S)[ \t]+(\\(?:q\d?|p) )/g,"$1\n$2").split("\n")) {
    const line = raw.trim().replace(/^\\q\d?\s+(?=\\v\s+)/, "").replace(/^\\v29 /, "\\v 29 ");
    if (!line || line === "S5") continue;
    const c = /^\\c +(\d+)$/.exec(line);
    if (c) {
      check(+c[1] === chapters.length + 1, "Chapter numbering " + id + " " + line);
      chapters.push(chapter = {number:+c[1],content:[]});
      block = undefined;
      continue;
    }
    if (!chapter || /^\\(?:cl|rem|s5)(?:\s|$)/.test(line)) continue;
    const v = /^\\v\s+(\d+)(?:-(\d+))?(?:\s+(.*))?$/.exec(line);
    if (v) {
      block = {type:"verse", number:+v[1], ...(v[2] ? {through:+v[2]} : {}), content:[]};
      chapter.content.push(block);
      if (v[3]) emit(v[3]);
      continue;
    }
    const title = /^\\(s[12]?|ms|sp|qa|d)(?:\s+(.*))?$/.exec(line);
    if (title) {
      if (title[2]) {
        block = {type:title[1]==="d"?"hebrew_subtitle":"heading",content:[]};
        chapter.content.push(block);
        emit(title[2]);
      }
      continue;
    }
    const para = /^\\(?:p|q\d?|m|mi|li\d?|pi\d?|b)(?:\s+(.*))?$/.exec(line);
    if (para && !para[1]) continue;
    if (!block && para?.[1]) {
      block = {type:id==="PSA"?"hebrew_subtitle":"heading",content:[]};
      chapter.content.push(block);
    }
    emit(para ? para[1] : line, para ? "\n" : " ");
  }
  check(chapters.length === expected.chapters, "Incomplete book " + id);
  for (const ch of chapters) {
    let last=0, readable=0;
    ch.content=ch.content.filter(v=>{
      if(v.content.length) return true;
      check(["MRK 9:44","MRK 9:46","LUK 23:17"].includes(id+" "+ch.number+":"+v.number),
        "Unexpected empty verse marker "+id+" "+ch.number+":"+v.number);
      return false;
    });
    for (const v of ch.content.filter(x=>x.type==="verse")) {
      check(v.number>last && (!v.through || v.through>v.number), "Overlapping verse "+id+" "+ch.number+":"+v.number);
      check(v.content.length,"Empty marker "+id+" "+ch.number+":"+v.number);
      if (v.content.some(x=>typeof x==="string" && /\p{L}/u.test(x))) readable++;
      last=v.through??v.number;
    }
    check(readable, "Unreadable chapter "+id+" "+ch.number);
  }
  // Compare the complete text stream, including note contents, against an
  // independent pass over the source. Ignore spacing and layout metadata.
  // No Bible wording may disappear, change order, or come from another work.
  const sourceText = source.slice(source.indexOf("\\c ")).replace(/\r|\uFEFF/g, "")
    .replace(/\\zaln-[se][^\\]*\\\*/g,"").replace(/\\w ([^|\\]*)\|[^\\]*\\w\*/g,"$1")
    .replace(/^\\(?:cl|rem|s5)\b.*/gm,"").replace(/\\[cv]\s*\d+(?:-\d+)?/g, "")
    .replace(/\\f \+/g, "").replace(/\\[a-z]+\d*\*?/g,"").replace(/^S5\s*$/gm,"").replace(/\s+/g, "");
  const printedText = chapters.map(ch=>ch.content.map(b=>b.content.map(piece=>
    typeof piece==="string" ? piece : ch.footnotes[piece.noteId].text
  ).join("")).join("")).join("").replace(/\s+/g,"");
  check(sourceText===printedText, "Book does not match the published text " + id);
  return {id,name,chapters};
}

export function importEdition(entry, dir) {
  const zip = resolve(dir,entry.key+".zip");
  if(!existsSync(zip)) execFileSync("curl",["--fail","--silent","--show-error","--max-time","120",entry.archive,"-o",zip]);
  check(digest(readFileSync(zip))===entry.sha256,"Release hash mismatch "+entry.key);
  const raw = execFileSync("unzip",["-p",zip,"*.usfm"],{maxBuffer:96 * 1024 * 1024});
  check(digest(raw)===entry.contentSha256,"Source mismatch "+entry.key);
  const docs = new TextDecoder("utf-8",{fatal:true}).decode(raw).split(/(?=\\id )/g).map(d=>d.trim()).filter(Boolean);
  check(docs.length===66,"Incomplete corpus "+entry.key);
  return docs.map((d,i)=>parseBook(d,BOOKS[i]));
}
if (process.argv[1]===fileURLToPath(import.meta.url)) {
  const dir=process.argv[2]??".", dest=process.argv[3]??"ready";
  mkdirSync(dir,{recursive:true}); mkdirSync(dest,{recursive:true});
  for(const entry of sources) {
    try {
      const books=importEdition(entry,dir);
      const raw=JSON.stringify(books);
      const chapters=books.flatMap(b=>b.chapters);
      const verses=chapters.reduce((n,ch)=>n+ch.content.filter(v=>v.type==="verse").length,0);
      writeFileSync(join(dest,entry.key+".json"),raw);
      console.log(entry.key,books.length,chapters.length,verses,digest(raw));
    } catch(e){console.error(entry.key,e.message);process.exitCode=1}
  }
}
