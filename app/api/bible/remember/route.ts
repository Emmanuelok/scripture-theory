import { MAX_QUERY_LENGTH } from "@/lib/bible-search";
import { answer, refuse, tooMany } from "@/lib/server/bible/http";
import { rememberVerse, warm } from "@/lib/server/bible/remember";

/**
 * GET /api/bible/remember?q=…&version=BSB
 *
 * The verses that half remembered words most likely come from, whichever
 * English Bible they were learned in. `warm=1` only gets the index ready.
 */
export async function GET(req: Request) {
  const url = new URL(req.url), busy = tooMany(req, "bible-remember", 120);
  if (busy) return busy;
  if (url.searchParams.get("warm")) { void warm().catch(() => {}); return new Response(null, { status: 204 }); }
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, MAX_QUERY_LENGTH * 2);
  if (!q) return refuse("Missing words");
  const own = url.searchParams.get("version")?.toUpperCase() ?? null;
  return answer(req, ["BSB"], async () => ({ ok: true, query: q, verses: await rememberVerse(q, own) }), { tag: `m1${Buffer.from(url.search).toString("base64url").slice(0, 500)}` });
}
