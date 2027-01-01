import "server-only";
import index from "@/data/bibles/khmer-index.json";
import type { BookChoice, TextChapter } from "./world";

export const khmerID = "pdf-khm-ulb";
export const khmerInfo = {
  source: "Bible in Every Language",
  reference: "https://doc-files.bibleineverylanguage.org/1738137189_9524457.pdf",
  credit: "Original work available at https://BibleInEveryLanguage.org. The Khmer ULB is presented in the publisher’s original pages. The English ULB © 2017 Wycliffe Associates is based on the unfoldingWord® Literal Text at https://unfoldingword.bible/ult/. Page 2 contains the full credits. ScriptureID added chapter navigation. No endorsement is implied.",
};

const books: BookChoice[] = index.map(({ id, name, pages }) => ({
  id, name, chapters: pages.map((_, j) => j + 1),
}));

// The publisher's page layout preserves Khmer glyph shaping and verse labels.
// Never substitute lossy PDF extraction for the original printed text.
export function readKhmer(book?: string, chapter?: string) {
  const i = book === undefined ? 0 : books.findIndex(b => b.id === book);
  if (i === -1) return null;
  const j = chapter === undefined ? 0 : books[i].chapters.findIndex(n => String(n) === chapter);
  if (j === -1) return null;
  const text: TextChapter = {
    number: j + 1, content: [],
    pages: { first: index[i].pages[j], last: index[i].pages[j + 1] ?? index[i + 1]?.pages[0] ?? 1348 },
  };
  return { books, i, j, text };
}
