import { bundledTranslations } from "@/data/bible/translations";
import { verseInEveryBible, versionLine } from "@/lib/server/bible/chapter";
import { answer, chapterFrom, refuse, tooMany } from "@/lib/server/bible/http";
import { versesIn } from "@/lib/server/bible/store";

/**
 * GET /api/bible/verse/john/3/16 — the verse in every Bible held.
 * ?language=sw keeps to one language.
 */
export async function GET(req: Request, { params }: { params: Promise<{ book: string; chapter: string; verse: string }> }) {
  const p = await params;
  const at = chapterFrom(p.book, p.chapter);
  if (at instanceof Response) return at;
  const verse = Number(p.verse);
  if (!Number.isInteger(verse) || verse < 1 || verse > versesIn(at.book.id, at.chapter)) return refuse("Invalid verse");
  const busy = tooMany(req, "bible-every", 60);
  if (busy) return busy;
  const language = new URL(req.url).searchParams.get("language")?.toLowerCase();
  const ids = bundledTranslations.filter((id) => !language || versionLine(id).lang.toLowerCase().split("-")[0] === language.split("-")[0]);
  if (!ids.length) return refuse("No Bible in that language", 404);
  return answer(req, ids, async () => ({
    ok: true, book: at.book.id, bookName: at.book.name, chapter: at.chapter, verse,
    versions: (await verseInEveryBible(at.book.id, at.chapter, verse, ids)).map((r) => ({ ...versionLine(r.id), ...r })),
  }), { tag: "every" });
}
