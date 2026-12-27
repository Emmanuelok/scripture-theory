import Link from "next/link";
import { notFound } from "next/navigation";
import WordTile from "@/components/words/WordTile";
import { Page, Section } from "@/components/ui/kit";
import { canon, getBook } from "@/data/bible/canon";
import { occurrences, parseStrongs, wordEntry, wordKin, WORDS_CREDIT } from "@/lib/server/bible/words";
import { inEnglish, tidyMeaning, waysOfSaying } from "@/lib/word-gloss";

type Props = { params: Promise<{ strongs: string }>; searchParams: Promise<{ book?: string; from?: string }> };
const PAGE = 30;
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

export async function generateMetadata({ params }: Props) {
  const e = await wordEntry((await params).strongs);
  if (!e) return {};
  const says = inEnglish(e.meaning, e.renderings.map((r) => [r.text, r.count]));
  return { title: `${cap(e.sound)} (${e.word}), “${says}” — ScriptureID`, description: `The ${e.language} word ${e.sound}, most often “${says}” in English: its meaning, its family and all ${e.count} places it stands in the Bible.` };
}

export default async function WordPage({ params, searchParams }: Props) {
  const { strongs } = await params, ask = await searchParams, key = parseStrongs(strongs);
  if (!key) notFound();
  const book = ask.book && getBook(ask.book) ? ask.book : undefined, from = Math.max(0, Math.min(40_000, Number(ask.from) || 0));
  const [got, kin] = await Promise.all([occurrences(key.join(""), { limit: PAGE, offset: from, book }), wordKin(key.join(""))]);
  if (!got) notFound();
  const { entry: e, byBook, hits, total } = got;
  const said = e.renderings.map((r): [string, number] => [r.text, r.count]), grouped = waysOfSaying(said), ways = grouped.length ? grouped : said, says = inEnglish(e.meaning, said), top = Math.max(...ways.map((r) => r[1]), 1), most = Math.max(...byBook.map((b) => b.count), 1), count = new Map(byBook.map((b) => [b.book, b.count]));
  const at = (o: { book?: string; from?: number }) => { const p = new URLSearchParams(); if (o.book) p.set("book", o.book); if (o.from) p.set("from", String(o.from)); const s = p.toString(); return `/word/${e.strongs}${s ? `?${s}` : ""}#verses`; };
  const letters = e.word.normalize("NFD").replace(/[\u0300-\u036f\u0591-\u05c7]/g, "").length;
  return (
    <Page width="wide">
      <header className="word-hall" data-theme="dark">
        <Link href="/word" className="inline-flex min-h-[2.75rem] items-center gap-2 text-base text-white/80 hover:text-white"><span aria-hidden>←</span> The words behind the words</Link>
        <p className="word-giant" lang={e.lang} dir={e.dir} data-size={letters > 10 ? 3 : letters > 7 ? 2 : letters > 4 ? 1 : 0}>{e.word}</p>
        <h1 className="display">{cap(says)}</h1>
        <p className="lede mt-3">
          <em>{cap(e.sound)}</em>, a {e.language}{e.part ? ` ${e.part}` : " word"}. It stands in {got.verses.toLocaleString("en")} {got.verses === 1 ? "verse" : "verses"}.{tidyMeaning(e.meaning).toLowerCase() !== says ? ` In short: ${tidyMeaning(e.meaning)}.` : ""}
        </p>
      </header>

      <Section title="How English says it" className="!mt-10 md:!mt-14">
        <ul className="said-as">
          {ways.slice(0, 10).map(([text, n]) => (
            <li key={text}><span>{text}</span><i aria-hidden style={{ width: `${Math.max(1, (n / top) * 100)}%` }} /><b className="tabular">{n}</b></li>
          ))}
        </ul>
      </Section>

      <Section id="verses" title={total === 1 ? "The one verse with it" : book ? `In ${getBook(book)?.name}` : "Every verse with it"}>
        {byBook.length > 1 && (
          <>
            <div className="books-lit" role="img" aria-label={`Used in ${byBook.length} of the 66 books`}>
              {canon.map((b) => { const n = count.get(b.id) ?? 0; return <span key={b.id} data-lit={n > 0 || undefined} data-nt={b.testament === "NT" || undefined} style={{ height: `${n ? 22 + Math.sqrt(n / most) * 78 : 10}%` }} title={n ? `${b.name}: ${n}` : undefined} />; })}
            </div>
            <nav aria-label="Books that use it" className="mt-5 flex flex-wrap gap-2">
              <Link href={at({})} scroll={false} className={`chip h-11 ${book ? "" : "chip-active"}`} aria-current={book ? undefined : "page"}>All {got.verses.toLocaleString("en")}</Link>
              {byBook.map((b) => <Link key={b.book} href={at({ book: b.book })} scroll={false} aria-current={b.book === book ? "page" : undefined} className={`chip h-11 ${b.book === book ? "chip-active" : ""}`}>{b.bookName} <span className="tabular opacity-70">{b.count}</span></Link>)}
            </nav>
          </>
        )}
        <ol className="named-in">
          {hits.map((h) => {
            const marks = [...h.marks].sort((a, b) => a[0] - b[0]), out: React.ReactNode[] = []; let p = 0;
            for (const [a, z] of marks) { if (a < p) continue; out.push(h.text.slice(p, a), <mark key={a} className="word-mark">{h.text.slice(a, z)}</mark>); p = z; }
            out.push(h.text.slice(p));
            return <li key={`${h.book}${h.chapter}:${h.verse}`}><Link href={`/bible/${h.book}/${h.chapter}#v${h.verse}`}>{h.bookName === "Psalms" ? "Psalm" : h.bookName} {h.chapter}:{h.verse}</Link><p>{out}</p></li>;
          })}
        </ol>
        {(from > 0 || from + hits.length < total) && (
          <p className="mt-7 flex flex-wrap items-center gap-3 text-lg text-ink-700">
            {from > 0 && <Link className="btn btn-outline" href={at({ book, from: Math.max(0, from - PAGE) })}>Before these</Link>}
            {from + hits.length < total && <Link className="btn btn-primary" href={at({ book, from: from + PAGE })}>More verses</Link>}
            <span>{from + 1} to {from + hits.length} of {total.toLocaleString("en")}</span>
          </p>
        )}
      </Section>

      {(kin.from.length > 0 || kin.to.length > 0) && (
        <Section title="Its family">
          <div className="word-window">{[...kin.from, ...kin.to].map((w, i) => <WordTile key={w.strongs} w={w} tone={i * 4 + 2} />)}</div>
        </Section>
      )}

      <Section title="Before you lean on it">
        <p className="max-w-3xl font-serif text-2xl leading-relaxed text-ink-900">A word means what its sentence makes it mean, not everything it can mean at once. Read the verses above, and the chapters round them.</p>
        {e.entry && <details className="mt-6"><summary className="cursor-pointer text-lg font-medium text-ink-900">Strong’s entry, {e.strongs}</summary><p className="mt-3 max-w-3xl text-lg leading-relaxed text-ink-800 first-letter:uppercase">{e.entry}</p></details>}
        <p className="mt-8 max-w-2xl text-base leading-relaxed text-ink-600">{WORDS_CREDIT.text} English from the Berean Standard Bible.</p>
      </Section>
    </Page>
  );
}
