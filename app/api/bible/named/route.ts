import { answer, refuse, tooMany } from "@/lib/server/bible/http";
import { firstPassage, world } from "@/lib/server/bible/people";
import { allPlaces } from "@/lib/server/bible/places";

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f’'-]/g, "").toLowerCase().trim();

/** GET /api/bible/named?q=… : the people and places of the Bible with this name. */
export async function GET(req: Request) {
  const url = new URL(req.url), q = fold((url.searchParams.get("q") ?? "").slice(0, 60)), busy = tooMany(req, "bible-named", 120);
  if (busy) return busy;
  if (q.length < 2) return refuse("Missing name");
  return answer(req, ["BSB"], async () => {
    const [{ people }, { places }] = await Promise.all([world(), allPlaces()]), words = q.split(/\s+/).filter((w) => w.length > 2);
    /* the name itself, then names that begin so, then a name among the words typed ("who was Hezekiah") */
    const rank = (names: string[]) => { const l = names.map(fold); return l.includes(q) ? 3 : l.some((n) => n.startsWith(q)) ? 2 : words.length > 1 && l.some((n) => words.includes(n)) ? 1 : 0; };
    const who = people.map((p) => ({ p, k: rank([p.n, ...(p.also ?? [])]) })).filter((x) => x.k).sort((a, b) => b.k - a.k || b.p.v.length - a.p.v.length).slice(0, 6);
    const where = places.map((p) => ({ p, k: rank([p.n]) })).filter((x) => x.k).sort((a, b) => b.k - a.k || b.p.v.length - a.p.v.length).slice(0, 6);
    return {
      ok: true,
      people: who.map(({ p }) => ({ slug: p.s, name: p.n, line: p.l, verses: p.v.length, first: p.v.length ? firstPassage(p.v).name : "" })),
      places: where.map(({ p }) => ({ slug: p.s, name: p.n, kind: p.t, now: p.now ?? "", verses: p.v.length })),
    };
  }, { tag: `n${Buffer.from(q).toString("base64url")}` });
}
