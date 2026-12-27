import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getBook, type BookMeta } from "@/data/bible/canon";
import { getChapterServer } from "@/lib/bible-corpus";
import { verseInEveryBible } from "@/lib/server/bible/chapter";
import { versesIn } from "@/lib/server/bible/store";
import { crossReferences, XREFS_CREDIT } from "@/lib/server/bible/xrefs";
import { translations, type TranslationId } from "@/data/bible/translations";
import { genreOf, neighbourBooks, testamentName } from "@/components/bible/books";
import { Icon } from "@/components/bible/icons";
import VerseStage, { type VerseStep } from "@/components/bible/VerseStage";
import { EmptyState, LinkCard, ScriptureBand, Section } from "@/components/ui/kit";
import EveryTongue from "@/components/bible/EveryTongue";
import Witness from "@/components/bible/Witness";
import { PageWindow } from "@/components/ui/Glass";
import VerseShareButtons from "@/components/VerseShareButtons";
import { versePictures } from "@/lib/pictures";
import VerseCardStudio from "@/components/VerseCardStudio";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

type Params = Promise<{ book: string; chapter: string; verse: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { book, chapter, verse } = await params;
  const b = getBook(book);
  const ch = Number(chapter);
  const v = Number(verse);
  if (!b || Number.isNaN(ch) || Number.isNaN(v)) {
    return { title: "Verse — ScriptureID" };
  }
  const ref = `${b.name === "Psalms" ? "Psalm" : b.name} ${ch}:${v}`;
  const chapterText = await getChapterServer(book, ch);
  const verseText = chapterText?.verses.find((vv) => vv.v === v)?.t;
  const description = verseText
    ? `"${verseText.slice(0, 160)}${verseText.length > 160 ? "…" : ""}" — ${ref}`
    : ref;
  const card = `/api/verse-card/${book}/${ch}/${v}?translation=BSB&palette=dark&aspect=landscape`;
  return {
    title: `${ref} — ScriptureID`,
    description,
    openGraph: {
      title: ref,
      description,
      images: [card],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: ref,
      description,
      images: [card],
    },
  };
}

/** How many verses either side of this one the "in context" block shows. */
const CONTEXT = 2;

/**
 * The verse before this one, stepping back over a chapter or book boundary
 * when this is verse 1. The neighbouring chapter is only loaded in that case.
 */
async function previousVerse(book: BookMeta, chapter: number, index: number, verses: { v: number }[]) {
  if (index > 0) return { book, chapter, verse: verses[index - 1].v };
  const target =
    chapter > 1
      ? { book, chapter: chapter - 1 }
      : (() => {
          const before = neighbourBooks(book.id).prev;
          return before ? { book: before, chapter: before.chapters } : null;
        })();
  if (!target) return null;
  const text = await getChapterServer(target.book.id, target.chapter);
  const last = text?.verses[text.verses.length - 1];
  return last ? { ...target, verse: last.v } : null;
}

function nextVerse(book: BookMeta, chapter: number, index: number, verses: { v: number }[]) {
  if (index < verses.length - 1) return { book, chapter, verse: verses[index + 1].v };
  if (chapter < book.chapters) return { book, chapter: chapter + 1, verse: 1 };
  const after = neighbourBooks(book.id).next;
  return after ? { book: after, chapter: 1, verse: 1 } : null;
}

function toStep(t: { book: BookMeta; chapter: number; verse: number } | null): VerseStep | null {
  return t
    ? { href: `/verse/${t.book.id}/${t.chapter}/${t.verse}`, label: `${t.book.name} ${t.chapter}:${t.verse}` }
    : null;
}

export default async function VersePermalinkPage({ params }: { params: Params }) {
  const { book, chapter, verse } = await params;
  const b = getBook(book);
  const ch = Number(chapter);
  const v = Number(verse);
  if (!b || Number.isNaN(ch) || Number.isNaN(v)) notFound();

  const chapterText = await getChapterServer(book, ch);
  if (!chapterText && ch >= 1 && ch <= b.chapters) {
    // Upstream fetch failed for a valid permalink (this is a social-share
    // target). Degrade to a graceful 200 with the reference and navigation
    // rather than a hard 404 or a 500 — the reader can retry or open the
    // chapter. This route is dynamic, so the failure is never cached.
    return <VerseUnavailable book={b.name} bookId={book} chapter={ch} verse={v} />;
  }
  if (!chapterText) notFound();
  const index = chapterText.verses.findIndex((vv) => vv.v === v);
  if (index < 0) {
    // A real number that this Bible leaves empty (Acts 8:37): say so, with the
    // words older Bibles print there, rather than "page not found".
    const every = v >= 1 && v <= versesIn(book, ch) ? await verseInEveryBible(book, ch, v, ["KJV", "WEB"]) : [];
    const older = every.find((r) => r.t && !r.gap);
    if (!older) notFound();
    return <VerseLeftOut book={b.name} bookId={book} chapter={ch} verse={v} words={older.t} from={translations[older.id].name} />;
  }
  const verseRow = chapterText.verses[index];

  const translation: TranslationId = chapterText.translation;
  const meta = translations[translation];
  const ref = `${b.name === "Psalms" ? "Psalm" : b.name} ${ch}:${v}`;
  const allRefs = await crossReferences(book, ch, v);
  const crossRefs = allRefs.slice(0, 24);
  const prev = toStep(await previousVerse(b, ch, index, chapterText.verses));
  const next = toStep(nextVerse(b, ch, index, chapterText.verses));
  const around = chapterText.verses.slice(Math.max(0, index - CONTEXT), index + CONTEXT + 1);
  const inContext = `/bible/${book}/${ch}#v${v}`;

  return (
    <section className="page mx-auto max-w-4xl px-5">
      <header className="hall" data-theme="dark">
        <div className="hall-in">
          <div className="hall-words">
            <p className="hall-eyebrow rise">
              <Link href={inContext} className="link-underline">
                {testamentName(b.testament)}, {genreOf(b).name}
              </Link>
            </p>
            <VerseStage reference={ref} abbrev={meta.name} text={verseRow.t} prev={prev} next={next} />
          </div>
          <PageWindow name={versePictures(`${b.name} ${ch}`, verseRow.t)[0]} />
        </div>
      </header>

      {/* Copy · share · card · save */}
      <div className="mt-5">
        <VerseShareButtons
          bookId={book}
          chapter={ch}
          verse={v}
          bookName={b.name}
          verseText={verseRow.t}
          translation={translation}
          translationAbbrev={meta.abbrev}
        />
      </div>

      {/* The verse with its witness */}
      <Section title="Whose words are these?" className="!mt-12 md:!mt-16">
        <Witness book={book} chapter={ch} verse={v} />
      </Section>

      {/* The same verse, in every Bible we hold */}
      <Section eyebrow="Every tongue at once" title={`${ref} in every Bible here`} className="!mt-12 md:!mt-16">
        <Suspense fallback={<p className="text-ink-600">Opening the other Bibles…</p>}>
          <EveryTongue book={book} chapter={ch} verse={v} />
        </Suspense>
      </Section>

      {/* In context */}
      <Section eyebrow="In context" title={`${b.name} ${ch}`} className="!mt-12 md:!mt-16">
        <div className="card p-5 md:p-8">
          <p className="font-serif text-[1.12rem] leading-[1.85] text-ink-600 md:text-[1.2rem]">
            {around.map((row) => {
              const here = row.v === v;
              return (
                <span
                  key={row.v}
                  className={
                    here
                      ? "rounded-md bg-flame-50 box-decoration-clone px-1 py-0.5 text-ink-900"
                      : undefined
                  }
                >
                  <sup className="mr-1 font-sans text-[0.62em] font-medium text-ink-400">
                    {here ? (
                      <span className="text-flame-700">{row.v}</span>
                    ) : (
                      <Link
                        href={`/verse/${book}/${ch}/${row.v}`}
                        className="rounded px-0.5 hover:text-flame-700 hover:underline"
                        aria-label={`${b.name} ${ch}:${row.v}`}
                      >
                        {row.v}
                      </Link>
                    )}
                  </sup>
                  {row.t}{" "}
                </span>
              );
            })}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-ink-100 pt-5">
            <Link href={inContext} className="btn btn-dark">
              Read {b.name} {ch} in context
              <Icon id="arrow-right" size={16} />
            </Link>
            <span className="text-xs text-ink-500">
              {chapterText.verses.length} verses · opens at verse {v}
            </span>
          </div>
        </div>

        {/* Previous / next verse */}
        <nav aria-label="Neighbouring verses" className="mt-3 grid grid-cols-2 gap-3">
          {prev ? (
            <Link
              href={prev.href}
              className="card card-hover group flex min-h-[4.25rem] items-center gap-3 px-4 py-3"
            >
              <Icon
                id="arrow-left"
                size={16}
                className="shrink-0 text-ink-400 transition-transform group-hover:-translate-x-0.5 group-hover:text-flame-700"
              />
              <span className="min-w-0">
                <span className="block text-[13px] font-medium text-ink-500">
                  Previous verse
                </span>
                <span className="block truncate font-serif text-lg leading-tight text-ink-900">
                  {prev.label}
                </span>
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={next.href}
              className="card card-hover group flex min-h-[4.25rem] items-center justify-end gap-3 px-4 py-3 text-right"
            >
              <span className="min-w-0">
                <span className="block text-[13px] font-medium text-ink-500">
                  Next verse
                </span>
                <span className="block truncate font-serif text-lg leading-tight text-ink-900">
                  {next.label}
                </span>
              </span>
              <Icon
                id="arrow-right"
                size={16}
                className="shrink-0 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-flame-700"
              />
            </Link>
          ) : (
            <span />
          )}
        </nav>
        <p className="mt-3 hidden items-center gap-1.5 text-[14px] text-ink-600 md:flex">
          <span className="kbd">←</span>
          <span className="kbd">→</span> step through the verses
        </p>
      </Section>

      {/* Cross-references */}
      {crossRefs.length > 0 && (
        <Section eyebrow="Scripture interprets Scripture" title="Cross-references" className="!mt-12 md:!mt-16">
          <div className="flex flex-wrap gap-2">
            {crossRefs.map((r) => (
              <Link key={r.reference} href={r.href} className="chip min-h-[2.5rem] !px-4 !text-[13px]">
                {r.reference}
              </Link>
            ))}
          </div>
          <p className="mt-3 text-xs text-ink-500">
            {allRefs.length > crossRefs.length && `The ${crossRefs.length} most agreed on, of ${allRefs.length}. `}
            <a href={XREFS_CREDIT.link} className="link-underline" rel="noreferrer">
              {XREFS_CREDIT.text}
            </a>
          </p>
        </Section>
      )}

      {/* Verse card editor */}
      <div id="card" className="scroll-mt-28">
        <Section
          eyebrow="Send it"
          title="A card to share"
          intro="Six designs, each standing under a window for this passage."
          className="!mt-12 md:!mt-16"
        >
          <VerseCardStudio
            book={book}
            chapter={ch}
            verse={v}
            translation={translation}
            words={verseRow.t}
            refLabel={ref}
            windows={versePictures(`${b.name} ${ch}`, verseRow.t)}
          />
        </Section>
      </div>

      {/* Onward */}
      <div className="mt-12 grid gap-3 md:mt-16 md:grid-cols-2">
        <LinkCard
          href={inContext}
          glyph="open-book"
          title={`Read ${b.name} ${ch}`}
          desc="The whole chapter, in context, with notes and bookmarks."
        />
        <LinkCard
          href={`/bible/${book}`}
          glyph="library"
          title={`The book of ${b.name}`}
          desc={`${b.chapters} chapters to choose from.`}
        />
      </div>

      <ScriptureBand
        text={`“${bible("Isaiah 40:8")}”`}
        reference="Isaiah 40:8"
        className="!mt-12 md:!mt-16"
      />
    </section>
  );
}

/** A verse number the Berean Bible leaves empty, because the oldest copies do not have the verse. */
function VerseLeftOut({ book, bookId, chapter, verse, words, from }: { book: string; bookId: string; chapter: number; verse: number; words: string; from: string }) {
  const ref = `${book} ${chapter}:${verse}`;
  return (
    <section className="mx-auto max-w-3xl px-5 pb-20 pt-10 md:pb-24 md:pt-16">
      <h1 className="font-serif text-[2.4rem] leading-[1.05] tracking-tight text-ink-900 md:text-6xl">{ref}</h1>
      <p className="mt-5 max-w-2xl text-ink-700">
        The Berean Standard Bible has no verse here, because the oldest copies we have of {book} do not have
        it. Older Bibles print these words:
      </p>
      <blockquote className="mt-5 max-w-2xl border-l-2 border-flame-300 pl-5 font-serif text-xl leading-relaxed text-ink-800">
        {words}
      </blockquote>
      <p className="mt-2 text-sm text-ink-500">
        {ref} · {from}
      </p>
      <Link href={`/bible/${bookId}/${chapter}`} className="btn btn-primary mt-8">
        Read {book} {chapter}
      </Link>
    </section>
  );
}

/** Graceful fallback when the verse text can't be loaded right now. */
function VerseUnavailable({
  book,
  bookId,
  chapter,
  verse,
}: {
  book: string;
  bookId: string;
  chapter: number;
  verse: number;
}) {
  const ref = `${book} ${chapter}:${verse}`;
  return (
    <section className="mx-auto max-w-3xl px-5 pb-20 pt-10 md:pb-24 md:pt-16">
      <h1 className="mt-3 font-serif text-[2.4rem] leading-[1.05] tracking-tight text-ink-900 md:text-6xl">
        {ref}
      </h1>
      <div className="mt-8">
        <EmptyState
          glyph="open-book"
          title="The text didn't load"
          action={
            <>
              <Link href={`/bible/${bookId}/${chapter}`} className="btn btn-primary">
                Read {book} {chapter}
              </Link>
              <Link href={`/bible/${bookId}`} className="btn btn-outline">
                The book of {book}
              </Link>
            </>
          }
        >
          We couldn&apos;t load the text of {ref} just now.
          Please refresh, or open the whole chapter.
        </EmptyState>
      </div>
    </section>
  );
}
