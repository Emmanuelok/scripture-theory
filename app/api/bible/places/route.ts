import { answer } from "@/lib/server/bible/http";
import { allPlaces, insidePlace, mapPlaces } from "@/lib/server/bible/places";

/** GET /api/bible/places — every place the Bible names, for the atlas; ?of=bethlehem for what happened at one of them. */
export async function GET(req: Request) {
  const of = new URL(req.url).searchParams.get("of");
  if (of === null) return answer(req, ["BSB"], mapPlaces, { tag: "places-2" });
  const { places, at } = await allPlaces(), me = places[at.get(of) ?? -1];
  if (!me) return Response.json({ error: "No such place" }, { status: 404 });
  return answer(req, ["BSB"], async () => { const { told, who } = await insidePlace(me, 5); return { told, who: who.slice(0, 4).map((p) => ({ s: p.s, n: p.n.replace(/,.*/, "") })) }; }, { tag: `place-2-${of}` });
}
