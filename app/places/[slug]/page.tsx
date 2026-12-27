import Link from "next/link";
import { notFound } from "next/navigation";
import PlaceWindow from "@/components/atlas/PlaceWindow";
import Name from "@/components/people/Name";
import { Arch } from "@/components/ui/Glass";
import { Page, Section } from "@/components/ui/kit";
import { canon } from "@/data/bible/canon";
import { JOURNEYS } from "@/data/journeys";
import { heldChapter } from "@/lib/bible-corpus";
import { aKind } from "@/lib/place-kind";
import { byBook, firstPassage } from "@/lib/server/bible/people";
import { allPlaces, HOW_SURE, insidePlace, PLACES_CREDIT } from "@/lib/server/bible/places";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ book?: string }> };
const MOST = 40;

export async function generateMetadata({ params }: Props) {
  const { places, at } = await allPlaces(), p = places[at.get((await params).slug) ?? -1];
  return p ? { title: `${p.n} in the Bible — ScriptureID`, description: `Where ${p.n} stood, what happened there, and ${p.v.length === 1 ? "the verse" : `all ${p.v.length} verses`} that name it.` } : {};
}

export default async function PlacePage({ params, searchParams }: Props) {
  const { slug } = await params, { book: asked } = await searchParams;
  const { places, at } = await allPlaces();
  const me = places[at.get(slug) ?? -1];
  if (!me) notFound();
  const books = byBook(me.v), open = books.find((b) => b.book === asked) ?? books[0], most = Math.max(...books.map((b) => b.verses.length)), count = new Map(books.map((b) => [b.book, b.verses.length]));
  const texts = new Map<number, Map<number, string>>();
  for (const v of open.verses.slice(0, MOST)) if (!texts.has(v.chapter)) texts.set(v.chapter, new Map((heldChapter(open.book, v.chapter)?.verses ?? []).map((r) => [r.v, r.t])));
  const { who, told } = await insidePlace(me);
  const others = places.filter((p) => p.n === me.n && p !== me);
  const walks = JOURNEYS.filter((j) => j.stops.some((s) => s.at === slug)), wide = /region|sea|water|river|range/.test(me.t);
  return (
    <Page width="wide">
      <header className="word-hall place-hall" data-theme="dark">
        <div>
          <Link href={`/atlas?place=${me.s}`} className="inline-flex min-h-[2.75rem] items-center gap-2 text-base text-white/80 hover:text-white"><span aria-hidden>←</span> The atlas</Link>
          <h1 className="display mt-3">{me.n}</h1>
          <p className="lede mt-4">{aKind(me.t)}, named in {me.v.length.toLocaleString("en")} {me.v.length === 1 ? "verse" : "verses"}.{me.now ? ` The site today is called ${me.now}.` : ""}</p>
          <p className="mt-3 text-lg text-[rgb(var(--gold))]">{HOW_SURE[me.x ? me.c : 0]}</p>
          <p className="mt-7 flex flex-wrap gap-3">
            {me.x && <Link href={`/atlas?place=${me.s}`} className="btn btn-primary">See it on the atlas</Link>}
            {walks.slice(0, 2).map((j) => <Link key={j.id} href={`/atlas?walk=${j.id}`} className="btn btn-outline">{j.title}</Link>)}
          </p>
        </div>
        {me.x && <PlaceWindow slug={me.s} wide={wide} />}
      </header>

      {told.length > 1 && (
        <Section title="What happened here" className="!mt-10 md:!mt-14">
          <ol className="life-steps">{told.map((e, i) => <li key={`${e.href}${i}`}><Link href={e.href}><span className="life-n">{i + 1}</span><span><b>{e.title}</b><span>{e.name}</span></span></Link></li>)}</ol>
        </Section>
      )}

      {who.length > 0 && (
        <Section title="People named with this place">
          <ul className="people-wall people-few">{who.map((p) => <li key={p.s}><Link href={`/people/${p.s}`} className="person"><Arch name={p.s === "jesus" ? "jesus" : `who/${p.s}`} /><Name n={p.n.replace(/,.*/, "")} /><span>{p.l}</span></Link></li>)}</ul>
        </Section>
      )}

      <Section id="verses" title={me.v.length === 1 ? "The verse that names it" : "Every verse that names it"}>
        {books.length > 1 && (
          <>
            <div className="books-lit" role="img" aria-label={`Named in ${books.length} of the 66 books`}>{canon.map((b) => { const n = count.get(b.id) ?? 0; return <span key={b.id} data-lit={n > 0 || undefined} data-nt={b.testament === "NT" || undefined} style={{ height: `${n ? 22 + Math.sqrt(n / most) * 78 : 10}%` }} title={n ? `${b.name}: ${n}` : undefined} />; })}</div>
            <nav aria-label="Books that name it" className="mt-5 flex flex-wrap gap-2">{books.map((b, i) => <Link key={`${b.book}${i}`} href={`?book=${b.book}#verses`} scroll={false} aria-current={b === open ? "page" : undefined} className={`chip h-11 ${b === open ? "chip-active" : ""}`}>{b.name} <span className="tabular opacity-70">{b.verses.length}</span></Link>)}</nav>
          </>
        )}
        <ol className="named-in">
          {open.verses.slice(0, MOST).map((v) => <li key={v.n}><Link href={`/bible/${open.book}/${v.chapter}#v${v.verse}`}>{open.name === "Psalms" ? "Psalm" : open.name} {v.chapter}:{v.verse}</Link><p>{texts.get(v.chapter)?.get(v.verse) ?? "The Berean Bible prints this verse in its notes."}</p></li>)}
        </ol>
        {open.verses.length > MOST && <p className="mt-6 text-lg text-ink-700">{open.verses.length - MOST} more in {open.name}. <Link className="link-underline text-flame-700" href={`/search?q=${encodeURIComponent(me.n)}`}>Search for the name</Link></p>}
      </Section>

      {me.d && (
        <details className="mt-14 border-t border-ink-200 pt-6">
          <summary className="cursor-pointer font-display text-2xl text-ink-900 md:text-3xl">An old dictionary on {me.n}</summary>
          <div className="mt-4 max-w-3xl space-y-4 font-serif text-xl leading-relaxed text-ink-800">{me.d.split("\n\n").map((t, i) => <p key={i}>{t}</p>)}</div>
          <p className="mt-4 text-base text-ink-600">M. G. Easton, Illustrated Bible Dictionary, 1897. Digging since then has changed some of what it says.</p>
        </details>
      )}
      {others.length > 0 && <p className="mt-12 text-lg text-ink-800">More than one place was called {me.n}. See also {others.map((p, i) => <span key={p.s}>{i > 0 && (i === others.length - 1 ? " and " : ", ")}<Link href={`/places/${p.s}`} className="link-underline text-flame-700">the one{p.now ? ` at ${p.now}` : ""} in {firstPassage(p.v).name}</Link></span>)}.</p>}
      <p className="mt-12 max-w-2xl text-base leading-relaxed text-ink-600">Verses from the Berean Standard Bible. <a className="link-underline" href={PLACES_CREDIT.link} target="_blank" rel="noopener noreferrer">{PLACES_CREDIT.text}</a></p>
    </Page>
  );
}
