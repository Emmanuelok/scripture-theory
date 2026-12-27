import Link from "next/link";
import { notFound } from "next/navigation";
import { voiceWindow } from "@/components/bible/voice-window";
import { Page } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";
import { getBook } from "@/data/bible/canon";
import { formatReference } from "@/lib/reference";
import { scenesOf, voices, VOICES_CREDIT } from "@/lib/server/bible/voices";

type Props = { params: Promise<{ voice: string }>; searchParams: Promise<{ book?: string; from?: string }> };
const verses = (n: number) => `${n.toLocaleString("en")} ${n === 1 ? "verse" : "verses"}`;

export async function generateMetadata({ params }: Props) {
  const v = (await voices()).bySlug.get((await params).voice)?.voice;
  return v ? { title: `${v.name}, in Their Own Words — ScriptureID`, description: `Everything ${v.name} says in the Bible: ${verses(v.verses)}, scene by scene.` } : {};
}

export default async function VoicePage({ params, searchParams }: Props) {
  const { voice: slug } = await params;
  const { book: asked, from } = await searchParams;
  const voice = (await voices()).bySlug.get(slug)?.voice;
  if (!voice) notFound();
  const book = voice.books.find((b) => b.id === asked) ?? voice.books.reduce((a, b) => (b.verses > a.verses ? b : a));
  const got = await scenesOf(slug, book.id, Math.max(1, Math.min(200, Number(from) || 1)));
  if (!got) notFound();
  const at = voice.books.indexOf(book);
  const after = got.next ? { href: `?book=${book.id}&from=${got.next}`, label: `${getBook(book.id)?.name}, from chapter ${got.next}` }
    : voice.books[at + 1] ? { href: `?book=${voice.books[at + 1].id}`, label: getBook(voice.books[at + 1].id)?.name } : null;
  return (
    <Page width="wide">
      <PageHero back={{ href: "/bible/voices", label: "Who says it" }} title={voice.name} intro={voice.books.length > 1 ? `${verses(voice.verses)} in ${voice.books.length} books.` : `${verses(voice.verses)} in ${getBook(book.id)?.name}.`} window={voiceWindow(voice)} />
      {voice.books.length > 1 && (
        <nav aria-label="Books they speak in" className="mt-8 flex flex-wrap gap-2">
          {voice.books.map((b) => (
            <Link key={b.id} href={`?book=${b.id}`} scroll={false} aria-current={b.id === book.id ? "page" : undefined} className={`chip h-11 ${b.id === book.id ? "chip-active" : ""}`}>
              {getBook(b.id)?.name} <span className="tabular opacity-70">{b.verses}</span>
            </Link>
          ))}
        </nav>
      )}
      <ol className="mt-10 grid gap-5">
        {got.scenes.map((s) => {
          const name = formatReference(s.bookName, { chapter: s.chapter, verse: s.from }, { chapter: s.chapter, verse: s.to });
          return (
            <li key={`${s.chapter}:${s.from}`} className="voice-scene nave" data-theme="dark">
              <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h2 className="text-2xl text-[rgb(var(--gold))]"><Link href={`/bible/${s.book}/${s.chapter}#v${s.from}`} className="hover:underline">{name}</Link></h2>
                {s.others.length > 0 && <p className="text-[15px] text-ink-600">With {s.others.slice(0, 4).map((o, i) => <span key={o.slug}>{i > 0 && ", "}<Link className="link-underline" href={`/bible/voices/${o.slug}`}>{o.name}</Link></span>)}</p>}
              </header>
              <p className="voice-words">
                {s.verses.map((v) => (
                  <span key={v.v} data-mine={v.mine || undefined}>
                    <sup>{v.v}</sup>
                    {/* A book of poetry prints no quotation marks: there the whole verse is theirs. */}
                    {v.parts.some((p) => p.said) || !v.mine ? v.parts.map((p, i) => <span key={i} data-said={p.said || undefined}>{p.t}</span>) : <span data-said>{v.parts.map((p) => p.t).join("")}</span>}{" "}
                  </span>
                ))}
              </p>
            </li>
          );
        })}
      </ol>
      {after && <p className="mt-10"><Link href={after.href} className="btn btn-primary btn-lg">Go on: {after.label}</Link></p>}
      <p className="mt-12 max-w-2xl text-[15px] leading-relaxed text-ink-600">
        Words from the Berean Standard Bible. <a className="link-underline" href={VOICES_CREDIT.link} target="_blank" rel="noopener noreferrer">{VOICES_CREDIT.text}</a>
      </p>
    </Page>
  );
}
