// Reads the Bible files from a script or a test.
import { brotliDecompressSync } from "node:zlib";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BOOKS } from "./canon.mjs";
import { chapterRows } from "../../lib/bible-text.ts";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const DATA = join(ROOT, "data/bibles");
export const versions = () => JSON.parse(readFileSync(join(DATA, "versions.json"), "utf8"));
export const manifest = () => JSON.parse(readFileSync(join(DATA, "manifest.json"), "utf8"));

const kept = new Map();
/** One book of one Bible. */
export function readBook(id, book) {
  const key = `${id}/${book}`;
  if (!kept.has(key)) {
    if (kept.size > 200) kept.delete(kept.keys().next().value);
    kept.set(key, JSON.parse(brotliDecompressSync(readFileSync(join(DATA, id, `${book}.json.br`)))));
  }
  return kept.get(key);
}
/** Every book of one Bible, and the hash the manifest should hold. */
export function readBible(id) {
  const books = new Map(), hash = createHash("sha256");
  for (const { id: book } of BOOKS) {
    const raw = brotliDecompressSync(readFileSync(join(DATA, id, `${book}.json.br`)));
    hash.update(raw);
    books.set(book, JSON.parse(raw));
  }
  return { books, sha256: hash.digest("hex") };
}
export const rows = (id, book, chapter) => chapterRows(readBook(id, book), chapter);
/** The words of one verse, or undefined. */
export const verse = (id, book, chapter, v) => rows(id, book, chapter).find((r) => r.v === v)?.t;
/** A whole Bible as { book: [[verse, …], …] }, "" where the edition has no words. */
export function corpus(id) {
  const { books } = readBible(id);
  return Object.fromEntries(BOOKS.map((b) => [b.id, Array.from({ length: b.chapters }, (_, i) => {
    const row = [];
    for (const r of chapterRows(books.get(b.id), i + 1)) { while (row.length < r.v - 1) row.push(""); row[r.v - 1] = r.t; }
    return row;
  })]));
}
