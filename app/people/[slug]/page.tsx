import Link from "next/link";
import { notFound } from "next/navigation";
import Name from "@/components/people/Name";
import HowRelated from "@/components/people/HowRelated";
import { Arch } from "@/components/ui/Glass";
import { Page, Section } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";
import { canon } from "@/data/bible/canon";
import { SPANS } from "@/data/timeline";
import { heldChapter } from "@/lib/bible-corpus";
import { byBook, firstPassage, person, PEOPLE_CREDIT, PEOPLES, storyOf, world, type Person } from "@/lib/server/bible/people";
import { voices } from "@/lib/server/bible/voices";
import { sayYears } from "@/lib/timeline";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ book?: string }> };
const MOST = 40;
const win = (p: Person) => (p.s === "jesus" ? "jesus" : `who/${p.s}`);
const VOICE: Record<string, string> = { "mary-the-mother-of-jesus": "mary-jesus-mother", esther: "queen-esther", solomon: "king-solomon", saul: "king-saul", "pontius-pilate": "pilate", "john-the-apostle": "john" };

export async function generateMetadata({ params }: Props) {
  const p = await person((await params).slug);
  return p ? { title: `${p.n} in the Bible — ScriptureID`, description: `${p.n}${p.l ? `, ${p.l}` : ""}: family, story, and ${p.v.length === 1 ? "the one verse" : `all ${p.v.length} verses`} that name them.` } : {};
}

function Kin({ label, people }: { label: string; people: Person[] }) {
  if (!people.length) return null;
  return (
    <div className="kin-row">
      <h3>{label}</h3>
      <ul>{people.map((p) => <li key={p.s}><Link href={`/people/${p.s}`} className="person"><Arch name={win(p)} /><Name n={p.n} /></Link></li>)}</ul>
    </div>
  );
}

export default async function PersonPage({ params, searchParams }: Props) {
  const { slug } = await params, { book: asked } = await searchParams;
  const { people, at } = await world();
  const me = people[at.get(slug) ?? -1];
  if (!me) notFound();
  const mine = at.get(slug)!, of = (l: (number | undefined)[]) => [...new Set(l)].flatMap((i) => (i === undefined || i === mine ? [] : [people[i]]));
  const parents = of([me.f, me.m]), grand = of(parents.flatMap((p) => [p.f, p.m]));
  const beside = of(parents.flatMap((p) => p.c));
  const books = byBook(me.v), open = books.find((b) => b.book === asked) ?? books[0];
  const texts = new Map<number, Map<number, string>>();
  for (const v of open.verses.slice(0, MOST)) if (!texts.has(v.chapter)) texts.set(v.chapter, new Map((heldChapter(open.book, v.chapter)?.verses ?? []).map((r) => [r.v, r.t])));
  const span = SPANS.find((s) => s.person === slug), years = span && { id: span.id, said: sayYears(span.from, span.to, Boolean(span.c)) };
  const voice = (await voices()).bySlug.get(VOICE[slug] ?? slug)?.voice;
  const most = Math.max(...books.map((b) => b.verses.length)), count = new Map(books.map((b) => [b.book, b.verses.length]));
  const story = await storyOf(me);
  const last = books[books.length - 1];
  const where = me.v.length === 1 ? `Named once, in ${firstPassage(me.v).name}.` : `Named in ${me.v.length.toLocaleString("en")} verses${books.length > 1 ? `, from ${books[0].name} to ${last.name}` : ` of ${books[0].name}`}.`;
  const kids = of(me.c), nobody = !parents.length && !me.w.length && !kids.length;

  return (
    <Page width="wide">
      <PageHero
        back={{ href: "/people", label: "Everyone in the Bible" }}
        eyebrow={me.l ? me.l.replace(/^./, (c) => c.toUpperCase()) : undefined}
        title={me.n}
        intro={<>{where}{me.also && <> Also called {me.also.slice(0, 3).join(" or ")}.</>}{PEOPLES.has(slug) && <> Many of them mean the people or the land that carries the name.</>}</>}
        window={win(me)}
        actions={
          <>
            {slug === "jesus" && <Link href="/jesus" className="btn btn-primary">See Him in every book</Link>}
            {voice && <Link href={`/bible/voices/${voice.slug}`} className="btn btn-primary">Hear everything they say</Link>}
            <Link href={`/bible/${open.book}/${books[0].verses[0].chapter}#v${books[0].verses[0].verse}`} className="btn btn-outline">Where they first appear</Link>
            {years && <Link href={`/timeline?who=${years.id}`} className="btn btn-outline">{years.said} on the timeline</Link>}
          </>
        }
      />

      {!nobody && (
        <Section title="Their family" className="!mt-10 md:!mt-14">
          <div className="kin nave" data-theme="dark">
            <Kin label="Grandparents" people={grand} />
            <Kin label="Parents" people={parents} />
            <div className="kin-row kin-self">
              <ul>
                <li><span className="person"><Arch name={win(me)} /><Name n={me.n} /></span></li>
                {of(me.w).map((p) => <li key={p.s} className="kin-wed"><Link href={`/people/${p.s}`} className="person"><Arch name={win(p)} /><Name n={p.n} /><span>{p.g === "f" ? "Wife" : "Husband"}</span></Link></li>)}
              </ul>
            </div>
            <Kin label={kids.length === 1 ? "Child" : "Children"} people={kids} />
            {beside.length > 0 && <Kin label={beside.length === 1 ? (beside[0].g === "f" ? "Sister" : "Brother") : "Brothers and sisters"} people={beside.slice(0, 24)} />}
          </div>
          {slug === "jesus" && <p className="mt-4 max-w-3xl text-lg leading-relaxed text-ink-800">Joseph was His father by law. Luke 3:23 calls Him Joseph’s son in the eyes of the people, and Matthew 1:18 that Mary was with child through the Holy Spirit.</p>}
        </Section>
      )}

      {story.length > 0 && (
        <Section title="Their story">
          <ol className="life-steps">
            {story.slice(0, 60).map((e, i) => <li key={i}><Link href={e.href}><span className="life-n">{i + 1}</span><span><b>{e.title}</b><span>{e.name}</span></span></Link></li>)}
          </ol>
        </Section>
      )}

      <Section id="verses" title={me.v.length === 1 ? "The verse that names them" : "Every verse that names them"}>
        {books.length > 1 && (
          <div className="books-lit" role="img" aria-label={`Named in ${books.length} of the 66 books`}>
            {canon.map((b) => { const n = count.get(b.id) ?? 0; return <span key={b.id} data-lit={n > 0 || undefined} data-nt={b.testament === "NT" || undefined} style={{ height: `${n ? 22 + Math.sqrt(n / most) * 78 : 10}%` }} title={n ? `${b.name}: ${n}` : undefined} />; })}
          </div>
        )}
        {books.length > 1 && (
          <nav aria-label="Books that name them" className="mt-5 flex flex-wrap gap-2">
            {books.map((b, i) => <Link key={`${b.book}${i}`} href={`?book=${b.book}#verses`} scroll={false} aria-current={b === open ? "page" : undefined} className={`chip h-11 ${b === open ? "chip-active" : ""}`}>{b.name} <span className="tabular opacity-70">{b.verses.length}</span></Link>)}
          </nav>
        )}
        <ol className="named-in">
          {open.verses.slice(0, MOST).map((v) => (
            <li key={v.n}>
              <Link href={`/bible/${open.book}/${v.chapter}#v${v.verse}`}>{open.name === "Psalms" ? "Psalm" : open.name} {v.chapter}:{v.verse}</Link>
              <p>{texts.get(v.chapter)?.get(v.verse) ?? "The Berean Bible prints this verse in its notes."}</p>
            </li>
          ))}
        </ol>
        {open.verses.length > MOST && <p className="mt-6 text-lg text-ink-700">{open.verses.length - MOST} more in {open.name}. <Link className="link-underline text-flame-700" href={`/search?q=${encodeURIComponent(me.n.replace(/,.*/, ""))}`}>Search for the name</Link></p>}
      </Section>

      {me.o && (
        <Section title="People named with them">
          <ul className="people-wall people-few">{of(me.o).filter((p) => !PEOPLES.has(p.s) || PEOPLES.has(slug)).map((p) => <li key={p.s}><Link href={`/people/${p.s}`} className="person"><Arch name={win(p)} /><Name n={p.n} /><span>{p.l}</span></Link></li>)}</ul>
        </Section>
      )}

      {!nobody && (
        <Section title={`How is ${me.n.replace(/,.*/, "")} related to…`}>
          <HowRelated first={slug} />
        </Section>
      )}

      {me.d && (
        <details className="mt-14 border-t border-ink-200 pt-6">
          <summary className="cursor-pointer font-display text-2xl text-ink-900 md:text-3xl">An old dictionary on {me.n.replace(/,.*/, "")}</summary>
          <div className="mt-4 max-w-3xl space-y-4 font-serif text-xl leading-relaxed text-ink-800">{me.d.split("\n\n").map((t, i) => <p key={i}>{t}</p>)}</div>
          <p className="mt-4 text-base text-ink-600">M. G. Easton, Illustrated Bible Dictionary, 1897. One man’s reading, in the English of his day.</p>
        </details>
      )}

      <p className="mt-12 max-w-2xl text-base leading-relaxed text-ink-600">
        Verses from the Berean Standard Bible. <a className="link-underline" href={PEOPLE_CREDIT.link} target="_blank" rel="noopener noreferrer">{PEOPLE_CREDIT.text}</a> Some links between people are a scholar’s judgment. <Link className="link-underline" href="/feedback">Tell us if one looks wrong</Link>
      </p>
    </Page>
  );
}
