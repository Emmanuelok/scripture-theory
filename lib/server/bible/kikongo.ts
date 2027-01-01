import "server-only";
import index from "@/data/bibles/kikongo-index.json";
import parts from "@/data/bibles/kikongo-parts.json";
import type { BookChoice, TextChapter } from "./world";

export const kikongoID = "pdf-kng-1905";
export const kikongoInfo = {
  source: "Digital Bible Society · KNGK05",
  reference: "https://archive.org/details/KNGK05_DBS_HS",
  credit: "Kikongo Bible in the Fioti dialect. Published in London by the British and Foreign Bible Society, 1905. Digital Bible Society credits the Swedish Missionary Society translators. ScriptureID preserves all 1,210 original page images in 14 parts and adds a chapter index. The archive’s unreliable automatic transcription is omitted.",
};
const books: BookChoice[] = index.map(({ id, name, pages }) => ({
  id, name, chapters: pages.map((_, j) => j + 1),
}));

export function readKikongo(book?: string, chapter?: string) {
  const i = book === undefined ? 0 : books.findIndex(b => b.id === book);
  if (i === -1) return null;
  const j = chapter === undefined ? 0 : books[i].chapters.findIndex(n => String(n) === chapter);
  if (j === -1) return null;
  const first = index[i].pages[j];
  // Chapter starts can share a page. Exclude the separator before Matthew
  // and the end matter after Revelation from the last chapter in each part.
  const last = index[i].pages[j + 1] ?? (books[i].id === "MAL" ? 927 : index[i + 1]?.pages[0] ?? 1208);
  const text: TextChapter = {number: j + 1, content: [], pages: { first, last,
    parts: parts.filter(p => p.first <= last && p.last >= first)
      .map(p => ({url: "/scripture/" + p.file, first: p.first, last: p.last})),
  }};
  return { books, i, j, text };
}
