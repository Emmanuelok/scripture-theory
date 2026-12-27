import { MAX_PARALLEL, parallelChapter, versionLine } from "@/lib/server/bible/chapter";
import { answer, canRead, chapterFrom, refuse, tooMany, versionFrom, whole } from "@/lib/server/bible/http";
import type { TranslationId } from "@/data/bible/translations";

/**
 * GET /api/bible/parallel/john/3?with=BSB,KJV,NENO&from=16&to=18
 * Two to six Bibles side by side, one row for each verse. An empty cell says
 * why it is empty; nothing is moved to fill it.
 */
export async function GET(req: Request, { params }: { params: Promise<{ book: string; chapter: string }> }) {
  const p = await params;
  const at = chapterFrom(p.book, p.chapter);
  if (at instanceof Response) return at;
  const url = new URL(req.url);
  const names = (url.searchParams.get("with") ?? "BSB,KJV").split(",").map((s) => s.trim()).filter(Boolean);
  if (names.length > MAX_PARALLEL) return refuse(`At most ${MAX_PARALLEL} Bibles at a time`);
  const ids = names.map((n) => versionFrom(n));
  if (!ids.length || ids.includes(null)) return refuse("Unknown translation");
  const versions = [...new Set(ids as TranslationId[])];
  if (!versions.some(canRead)) return refuse("Not available just now", 404);
  const busy = tooMany(req, "bible-parallel", 120);
  if (busy) return busy;
  const from = whole(url.searchParams.get("from"), 1, 1, 200), to = whole(url.searchParams.get("to"), 200, from, 200);
  return answer(req, versions, async () => {
    const r = await parallelChapter(at.book.id, at.chapter, versions, { from, to });
    return r ? { ok: true, ...r, versionInfo: versions.map(versionLine) } : null;
  }, { tag: `p${from}-${to}` });
}
