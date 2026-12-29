import "server-only";
import { canon } from "@/data/bible/canon";
import type { TextChapter } from "./world";

// BibleNLP distributes verse-aligned files. Blank rows are significant.
// The reference file, not a fixed offset or a different edition, determines
// the start of every book, chapter and joined verse.
export function alignedBooks(raw: string, refs: string[]) {
  const names = new Map<string, string>();
  const text = new Map<string, Map<number, TextChapter>>();
  const lines = raw.split(/\r?\n/);
  if (lines.length < refs.length) throw Error("Incomplete edition");
  for (let i = 0; i < refs.length; i++) {
    const [id, c, v] = refs[i].split(/[ :]/);
    if (!names.has(id)) names.set(id, canon[names.size]?.name ?? id);
    const s = lines[i].trim();
    if (!s) continue;
    if (!text.has(id)) text.set(id, new Map());
    const book = text.get(id)!;
    if (!book.has(+c)) book.set(+c, { number: +c, content: [] });
    const content = book.get(+c)!.content;
    if (s === "<range>") {
      const previous = content.at(-1);
      if (previous?.type === "verse") previous.through = +v;
    } else content.push({ type: "verse", number: +v, content: [s] });
  }
  return Array.from(text, ([id, map]) => ({
    id, name: names.get(id)!, text: map,
    chapters: [...map.keys()].filter(n => map.get(n)!.content.length > 0),
  })).filter(b => b.chapters.length);
}
