import { answer, chapterFrom, refuse, versionFrom, whole } from "@/lib/server/bible/http";
import { crossReferenceCounts, crossReferences, withText, XREFS_CREDIT } from "@/lib/server/bible/xrefs";
import { versesIn } from "@/lib/server/bible/store";

/**
 * GET /api/bible/xrefs/john/3 — how many cross-references each verse has.
 * GET /api/bible/xrefs/john/3?verse=16&limit=20&offset=0&version=BSB — the
 * references of one verse, hand-picked ones first; with `version`, each comes
 * with its words.
 */
export async function GET(req: Request, { params }: { params: Promise<{ book: string; chapter: string }> }) {
  const p = await params;
  const at = chapterFrom(p.book, p.chapter);
  if (at instanceof Response) return at;
  const url = new URL(req.url);
  const v = url.searchParams.get("verse");
  const head = { ok: true, book: at.book.id, chapter: at.chapter, credit: XREFS_CREDIT };
  if (v === null) return answer(req, ["BSB"], async () => ({ ...head, counts: await crossReferenceCounts(at.book.id, at.chapter) }), { tag: "xc" });
  const verse = Number(v);
  if (!Number.isInteger(verse) || verse < 1 || verse > versesIn(at.book.id, at.chapter)) return refuse("Invalid verse");
  const limit = whole(url.searchParams.get("limit"), 20, 1, 60), offset = whole(url.searchParams.get("offset"), 0, 0, 1000);
  const asked = url.searchParams.get("version");
  const id = asked ? versionFrom(asked) : null;
  if (asked && !id) return refuse("Unknown translation");
  return answer(req, [id ?? "BSB"], async () => {
    const all = await crossReferences(at.book.id, at.chapter, verse);
    const refs = all.slice(offset, offset + limit);
    return { ...head, verse, total: all.length, ...(id ? { translation: id } : {}), refs: id ? await withText(refs, id) : refs };
  }, { tag: `x${verse}-${offset}-${limit}-${id ?? ""}` });
}
