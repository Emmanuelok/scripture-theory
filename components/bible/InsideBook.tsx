import Link from "next/link";
import Name from "@/components/people/Name";
import WordTile from "@/components/words/WordTile";
import { Arch } from "@/components/ui/Glass";
import { Section } from "@/components/ui/kit";
import { insideBook } from "@/lib/server/bible/people";
import { wordCards } from "@/lib/server/bible/words";

/** The whole book at a glance: its scenes in order, who is met, the words it keeps coming back to, and where it happens. */
export default async function InsideBook({ book, name, order }: { book: string; name: string; order: number }) {
  const b = await insideBook(book), words = await wordCards(b.words.map(([k]) => k)), times = new Map(b.words);
  const scenes = b.outline.reduce((n, c) => n + c.scenes.length, 0);
  return (
    <>
      {b.people.length > 1 && (
        <Section title="Who you will meet" action={b.peopleCount > b.people.length ? <Link href={`/people?book=${order - 1}#find`} className="link-underline text-base text-flame-700">All {b.peopleCount} people</Link> : undefined}>
          <ul className="people-wall">
            {b.people.slice(0, 16).map((p) => <li key={p.s}><Link href={`/people/${p.s}`} className="person"><Arch name={p.s === "jesus" ? "jesus" : `who/${p.s}`} /><Name n={p.n.replace(/,.*/, "")} /><span>{p.l}</span></Link></li>)}
          </ul>
        </Section>
      )}

      {scenes > 1 && (
        <Section title={`${name} in ${scenes} scenes`} intro="The headings of the Berean Bible, in order.">
          <div className="scenes nave" data-theme="dark">
            {b.outline.map((c, i) => (
              <details key={c.chapter} open={i < 3 || b.outline.length < 7}>
                <summary><b>{c.chapter}</b><span>{c.scenes[0].title}{c.scenes.length > 1 && <i>, and {c.scenes.length - 1} more</i>}</span></summary>
                <ol>{c.scenes.map((s) => <li key={`${s.verse}${s.title}`}><Link href={`/bible/${book}/${c.chapter}#v${s.verse}`}>{s.title}<span>{c.chapter}:{s.verse}</span></Link></li>)}</ol>
              </details>
            ))}
          </div>
        </Section>
      )}

      {words.length > 3 && (
        <Section title="The words it loves" intro={`These come up in ${name} far more than elsewhere in the ${order <= 39 ? "Old" : "New"} Testament.`}>
          <div className="word-window">{words.slice(0, 10).map((w, i) => <WordTile key={w.strongs} w={{ ...w, sound: `${w.sound}, ${times.get(w.strongs)} times here` }} tone={i * 4 + order} />)}</div>
        </Section>
      )}

      {b.places.length > 0 && (
        <Section title="Where it happens" action={<Link href={`/atlas?book=${order - 1}`} className="link-underline text-base text-flame-700">Light them on the atlas</Link>}>
          <p className="book-places">{b.places.map((p, i) => <span key={p.s}>{i > 0 && ", "}<Link href={`/places/${p.s}`} className="hover:underline">{p.n}</Link></span>)}{b.placesCount > b.places.length ? `, and ${b.placesCount - b.places.length} more places.` : "."}</p>
        </Section>
      )}
    </>
  );
}
