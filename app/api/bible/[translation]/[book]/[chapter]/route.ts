import { translations } from "@/data/bible/translations";
import { readChapter } from "@/lib/server/bible/chapter";
import { answer, canRead, chapterFrom, refuse, versionFrom, whyNot } from "@/lib/server/bible/http";

/**
 * GET /api/bible/BSB/john/3 — a chapter as verses:
 * { book, chapter, translation, verses: [{ v, t, to?, n? }] }
 *
 * `to` is the last verse where an edition prints several as one, `n` the
 * edition's own number where it is not the English one.
 */
export async function GET(req: Request, { params }: { params: Promise<{ translation: string; book: string; chapter: string }> }) {
  const p = await params;
  const id = versionFrom(p.translation);
  if (!id) return refuse("Unknown translation");
  const at = chapterFrom(p.book, p.chapter);
  if (at instanceof Response) return at;
  if (!canRead(id)) return refuse(whyNot(id), 404);
  if (translations[id].bundled) return answer(req, [id], () => readChapter(at.book.id, at.chapter, id).then((t) => t ?? null));
  const text = await readChapter(at.book.id, at.chapter, id);
  return text ? answer(req, [id], async () => text) : refuse(whyNot(id), 404);
}
