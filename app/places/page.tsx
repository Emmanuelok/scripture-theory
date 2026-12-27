import Link from "next/link";
import { Page } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";
import { allPlaces, PLACES_CREDIT } from "@/lib/server/bible/places";

export const metadata = { title: "Every Place in the Bible — ScriptureID", description: "All the places the Bible names, from A to Z, each with its verses and where it stood." };

export default async function PlacesPage() {
  const { places } = await allPlaces(), by = new Map<string, typeof places>();
  for (const p of [...places].sort((a, b) => a.n.localeCompare(b.n, "en"))) { const l = p.n.normalize("NFD")[0].toUpperCase(); by.set(l, [...(by.get(l) ?? []), p]); }
  return (
    <Page width="wide">
      <PageHero title="Every place" titleAccent="in the Bible" intro={`${places.length.toLocaleString("en")} places, A to Z. The larger the name, the more the Bible speaks of it.`} actions={<Link href="/atlas" className="btn btn-primary">Open the atlas</Link>} />
      <nav aria-label="Letters" className="mt-10 flex flex-wrap gap-2">{[...by.keys()].map((l) => <a key={l} href={`#${l}`} className="chip h-11 min-w-[2.75rem] justify-center">{l}</a>)}</nav>
      {[...by].map(([l, list]) => (
        <section key={l} id={l} className="mt-10 scroll-mt-28 border-t border-ink-200 pt-5">
          <h2 className="font-display text-4xl text-ink-900">{l}</h2>
          <ul className="place-names">{list.map((p) => <li key={p.s}><Link href={`/places/${p.s}`} style={{ fontSize: `${(1.05 + Math.log2(p.v.length) * 0.14).toFixed(2)}rem` }}>{p.n}</Link></li>)}</ul>
        </section>
      ))}
      <p className="mt-12 text-base text-ink-600"><a className="link-underline" href={PLACES_CREDIT.link} target="_blank" rel="noopener noreferrer">{PLACES_CREDIT.text}</a></p>
    </Page>
  );
}
