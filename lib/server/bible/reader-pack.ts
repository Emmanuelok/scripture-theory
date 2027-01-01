import "server-only";
import { createHash } from "node:crypto";
import { open } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { brotliDecompress } from "node:zlib";
import index from "@/data/bibles/reader-packs/index.json";
import { canon } from "@/data/bible/canon";
import type { BookChoice, TextChapter } from "./world";

const decompress = promisify(brotliDecompress);
function chapterCount(entry: { id: string; chapters?: number }, index: number) {
  return entry.chapters ?? canon[index].chapters;
}
const registry = new Map(Object.entries(index));
export const packInfo = (id: string) => registry.get(id);

type Book = { id: string; name: string; chapters: TextChapter[] };
const recent = new Map<string, Book>();
async function loadBook(id: string, i: number) {
  const entry = packInfo(id)?.books[i];
  if (!entry || !/^[\w-]+$/.test(id)) throw Error("Unknown edition");
  const key = id + "/" + entry.id;
  const cached = recent.get(key);
  if (cached) return cached;

  // Only allow registered editions. Read one bounded slice of a local archive.
  const file = await open(join(process.cwd(), "data/bibles/reader-packs", id + ".pack"), "r");
  const bytes = Buffer.alloc(entry.length);
  try {
    let used = 0;
    while (used < bytes.length) {
      const result = await file.read(bytes, used, bytes.length - used, entry.offset + used);
      if (!result.bytesRead) throw Error("Short book file");
      used += result.bytesRead;
    }
  } finally {
    await file.close();
  }
  if (createHash("sha256").update(bytes).digest("hex") !== entry.hash) throw Error("Book checksum mismatch");
  const raw = await decompress(bytes, { maxOutputLength: 8 * 1024 * 1024 });
  const book: Book = JSON.parse(raw.toString("utf8"));
  if (book.id !== entry.id || book.name !== entry.name || book.chapters.length !== chapterCount(entry, i)) {
    throw Error("Book differs from index");
  }
  if (recent.size >= 6) recent.delete(recent.keys().next().value!);
  recent.set(key, book);
  return book;
}

const choices = new Map<string, BookChoice[]>();
for (const [id, info] of registry) {
  choices.set(id, info.books.map((entry, i) => ({
    id: entry.id, name: entry.name, chapters: Array.from({ length: chapterCount(entry, i) }, (_, j) => j + 1),
  })));
}

export async function readPack(id: string, book?: string, chapter?: string) {
  const books = choices.get(id);
  if (!books) return null;
  const i = book === undefined ? 0 : books.findIndex(b => b.id === book);
  if (i < 0) return null;
  const j = chapter === undefined ? 0 : books[i].chapters.findIndex(n => String(n) === chapter);
  if (j < 0) return null;
  const text = (await loadBook(id, i)).chapters[j];
  if (text.number !== j + 1 || !text.content.some(block => block.type === "verse")) throw Error("Invalid chapter");
  return { books, i, j, text };
}
