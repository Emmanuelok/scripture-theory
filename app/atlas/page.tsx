import Link from "next/link";
import Atlas, { type Age, type Journey } from "@/components/atlas/Atlas";
import ScriptureRef from "@/components/ScriptureRef";
import { Pane } from "@/components/ui/Glass";
import { Page, Section } from "@/components/ui/kit";
import { atlasRegions } from "@/data/atlas";
import { canon } from "@/data/bible/canon";
import { JOURNEYS } from "@/data/journeys";
import { heldChapter } from "@/lib/bible-corpus";
import { pictureFor, REGION_WINDOW } from "@/lib/pictures";
import { allPlaces, onMap, PLACES_CREDIT } from "@/lib/server/bible/places";

export const metadata = {
  title: "Bible atlas — ScriptureID",
  description: "Every place the Bible names, on one map made like a window. Walk with Abraham, Ruth, Jesus or Paul, stop by stop, with the verse at each one.",
};

const short = (t: string) => t.split("—")[0].split("·")[0].trim();

export default async function AtlasPage() {
  const { places, at } = await allPlaces();
  const byName = new Map([...places].reverse().map((p) => [p.n.toLowerCase(), p.s]));
  const journeys: Journey[] = JOURNEYS.map((j) => ({
    ...j,
    stops: j.stops.map((s) => {
      const p = s.at ? places[at.get(s.at)!] : undefined, [x, y] = onMap(p?.x ?? s.x!), m = /^(.+) (\d+):(\d+)$/.exec(s.ref)!, b = canon.find((c) => c.name === m[1])!;
      return { name: s.name ?? p!.n, did: s.did, ref: s.ref, href: `/bible/${b.id}/${m[2]}#v${m[3]}`, text: heldChapter(b.id, Number(m[2]))?.verses.find((r) => r.v === Number(m[3]))?.t ?? "", x, y, slug: p?.s };
    }),
  }));
  const ages: Age[] = atlasRegions.map((r) => ({ id: r.id, title: short(r.title), when: r.era, points: r.places.map((p) => { const [x, y] = onMap([p.lon, p.lat]); return { name: p.name, x, y }; }) }));
  return (
    <Page width="wide">
      <Atlas journeys={journeys} ages={ages} />

      <Section title="Eight ages of one story" action={<Link href="/places" className="link-underline text-base text-flame-700">Every place, A to Z</Link>}>
        <div className="space-y-8">
          {atlasRegions.map((r) => (
            <article key={r.id} id={r.id} className="scroll-mt-24 border border-ink-200 bg-card">
              <div className="nave grid sm:grid-cols-[13rem_minmax(0,1fr)] md:grid-cols-[17rem_minmax(0,1fr)]" data-theme="dark">
                <Pane name={REGION_WINDOW[r.id] ?? pictureFor(r)} className="aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-[15rem]" />
                <div className="self-center p-6 md:p-9">
                  <div className="text-base font-medium text-[rgb(var(--gold))]">{r.era}</div>
                  <h3 className="mt-1.5 font-display text-3xl leading-tight text-ink-900 md:text-[2.75rem]">{r.title}</h3>
                  <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink-700">{r.blurb}</p>
                </div>
              </div>
              <ul className="grid md:grid-cols-2">
                {r.places.map((p) => {
                  const slug = byName.get(p.name.toLowerCase());
                  return (
                    <li key={p.name} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-ink-200 p-4 md:p-5 md:odd:border-r">
                      <span className="w-full font-display text-xl text-ink-900">{slug ? <Link href={`/places/${slug}`} className="hover:underline">{p.name}</Link> : p.name}{p.approx && <span className="ml-1.5 font-sans text-base text-ink-600">about here</span>}</span>
                      <span className="min-w-[12rem] flex-1 text-ink-700">{p.what}</span>
                      {p.ref && <ScriptureRef reference={p.ref} underline={false} className="shrink-0 text-sm text-flame-700 hover:underline" />}
                    </li>
                  );
                })}
              </ul>
            </article>
          ))}
        </div>
      </Section>
      <p className="mt-12 max-w-3xl text-base leading-relaxed text-ink-600">
        <a className="link-underline" href={PLACES_CREDIT.link} target="_blank" rel="noopener noreferrer">{PLACES_CREDIT.text}</a> No modern border is drawn. The glass around a place is only the ground nearest to it, not its territory.
      </p>
    </Page>
  );
}
