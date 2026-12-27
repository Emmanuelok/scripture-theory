import { richChapter, versionLine } from "@/lib/server/bible/chapter";
import { answer, canRead, chapterFrom, refuse, versionFrom, whyNot } from "@/lib/server/bible/http";

/**
 * GET /api/bible/rich/BSB/john/3 — a chapter as a page: paragraphs, poetry,
 * headings, footnotes, words of Jesus, who is speaking, the numbers this
 * edition leaves empty and why, and the chapters before and after.
 */
export async function GET(req: Request, { params }: { params: Promise<{ translation: string; book: string; chapter: string }> }) {
  const p = await params;
  const id = versionFrom(p.translation);
  if (!id) return refuse("Unknown translation");
  const at = chapterFrom(p.book, p.chapter);
  if (at instanceof Response) return at;
  if (!canRead(id)) return refuse(whyNot(id), 404);
  return answer(req, [id], async () => {
    const page = await richChapter(at.book.id, at.chapter, id);
    return page ? { ok: true, version: versionLine(id), ...page } : null;
  }, { tag: "rich" });
}
