import { answer, refuse, tooMany } from "@/lib/server/bible/http";
import { findWords } from "@/lib/server/bible/words";

/** GET /api/bible/lexicon?q=love — Hebrew and Greek words by their English, sound, letters or number. */
export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").slice(0, 60);
  if (!q.trim()) return refuse("Say a word to look for");
  return tooMany(req, "bible-lexicon", 120) ?? answer(req, ["BSB"], async () => ({ ok: true, words: await findWords(q) }), { tag: `lex-${encodeURIComponent(q.trim().toLowerCase())}` });
}
