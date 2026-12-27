import { answer, chapterFrom } from "@/lib/server/bible/http";
import { WORDS_CREDIT, wordsInChapter } from "@/lib/server/bible/words";

/**
 * GET /api/bible/words/john/3 — the Greek or Hebrew behind each word of the
 * Berean Bible: for each verse, which letters stand for which original word.
 */
export async function GET(req: Request, { params }: { params: Promise<{ book: string; chapter: string }> }) {
  const p = await params;
  const at = chapterFrom(p.book, p.chapter);
  if (at instanceof Response) return at;
  return answer(req, ["BSB"], async () => ({ ok: true, book: at.book.id, chapter: at.chapter, credit: WORDS_CREDIT, ...(await wordsInChapter(at.book.id, at.chapter)) }), { tag: "words" });
}
