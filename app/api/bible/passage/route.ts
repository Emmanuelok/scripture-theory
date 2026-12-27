import { versionLine } from "@/lib/server/bible/chapter";
import { answer, canRead, refuse, tooMany, versionFrom, whyNot } from "@/lib/server/bible/http";
import { readPassages } from "@/lib/server/bible/passage";

/**
 * GET /api/bible/passage?ref=John 3:16-18&version=BSB
 *
 * Reads "Ps 23", "1 Cor 13:4-7, 13", "Rom 8:28; Jude 24", "Yohana 3:16" and
 * "约翰福音3章16节". Numbers are the English ones unless the book is named as an
 * edition that counts another way names it, or `numbering=own` is given;
 * `numbering` in the answer says which was used.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const ref = (url.searchParams.get("ref") ?? "").trim();
  if (!ref) return refuse("Missing reference");
  if (ref.length > 200) return refuse("Reference too long");
  const id = versionFrom(url.searchParams.get("version"));
  if (!id) return refuse("Unknown translation");
  if (!canRead(id)) return refuse(whyNot(id), 404);
  const busy = tooMany(req, "bible-passage", 240);
  if (busy) return busy;
  const n = url.searchParams.get("numbering");
  const read = await readPassages(ref, id, n === "own" || n === "english" ? n : undefined);
  if (!read.passages.length) return refuse("No such passage", 404);
  return answer(req, [id], async () => ({ ok: true, query: ref, version: versionLine(id), ...read }), { tag: `r${Buffer.from(`${ref}|${n ?? ""}`).toString("base64url")}` });
}
