import { isBundled, translations } from "@/data/bible/translations";
import { chapterCount, chapterRows } from "@/lib/bible-text";
import { answer, refuse, tooMany, versionFrom } from "@/lib/server/bible/http";
import { bookFile, bookName, booksInOrder } from "@/lib/server/bible/store";

/**
 * GET /api/bible/whole/BSB — a whole Bible in one answer, for the file made
 * at /leave. Only Bibles whose makers let a reader keep a copy.
 * books: [id, name, [chapter: ["verse 1", "verse 2", …]]]
 */
export async function GET(req: Request, { params }: { params: Promise<{ translation: string }> }) {
  const id = versionFrom((await params).translation);
  if (!id || !isBundled(id) || !translations[id].mayKeep) return refuse("That Bible can't be put in a file", 404);
  const busy = tooMany(req, "bible-whole", 12);
  if (busy) return busy;
  const t = translations[id];
  return answer(req, [id], async () => {
    const books: [string, string, string[][]][] = [];
    for (const b of booksInOrder) {
      const file = await bookFile(id, b.id, { keep: false });
      const chapters = Array.from({ length: chapterCount(file) }, (_, i) => {
        const out: string[] = [];
        for (const r of chapterRows(file, i + 1)) { while (out.length < r.v - 1) out.push(""); out[r.v - 1] = r.t; }
        return out;
      });
      books.push([b.id, bookName(id, b.id), chapters]);
    }
    return { ok: true, id, name: t.name, nameEn: t.nameEn, lang: t.iso, dir: t.dir, attribution: t.attribution, books };
  }, { tag: "whole" });
}
