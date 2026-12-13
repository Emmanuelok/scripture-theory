import Link from "next/link";
import { notFound } from "next/navigation";
import { canon, getBook } from "@/data/bible/canon";
import { jesusInScripture } from "@/data/jesus-in-scripture";
import { webChapter } from "@/lib/bible-corpus";
import { referenceHref } from "@/lib/reference";
import { genreOf, neighbourBooks, testamentName } from "@/components/bible/books";
import ChapterGrid, { BookStart } from "@/components/bible/ChapterGrid";
import { Icon } from "@/components/bible/icons";
import KeepOffline from "@/components/bible/KeepOffline";
import { NightPanel, Page, Section } from "@/components/ui/kit";

export function generateStaticParams() {
  return canon.map((b) => ({ book: b.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ book: string }> }) {
  const { book: bookId } = await params;
  const book = getBook(bookId);
  if (!book) return { title: "Bible — Scripture Theory" };
  return {
    title: `${book.name} — Read the Bible — Scripture Theory`,
    description: `Read the book of ${book.name} (${book.chapters} chapter${book.chapters === 1 ? "" : "s"}) in trusted public-domain translations. Scripture Theory is free, has no ads, and keeps JESUS at the center.`,
  };
}

/** A calm reading pace, for the "about N min" estimate only. */
const WORDS_PER_MINUTE = 200;

function readingTime(words: number): string {
  const mins = Math.max(1, Math.round(words / WORDS_PER_MINUTE));
  if (mins < 60) return `about ${mins} min`;
  const h = Math.floor(mins / 60);
  const m = Math.round((mins % 60) / 5) * 5;
  return m === 0 || m === 60 ? `about ${m === 60 ? h + 1 : h} h` : `about ${h} h ${m} min`;
}

export default async function BookPage({ params }: { params: Promise<{ book: string }> }) {
  const { book: bookId } = await params;
  const book = getBook(bookId);
  if (!book) notFound();

  const genre = genreOf(book);
  const { prev, next } = neighbourBooks(book.id);

  // Verse counts and length come from the bundled World English Bible.
  let words = 0;
  const verseCounts = Array.from({ length: book.chapters }, (_, i) => {
    const text = webChapter(book.id, i + 1);
    for (const row of text?.verses ?? []) words += row.t.split(/\s+/).length;
    return text?.verses.length ?? 0;
  });
  const verses = verseCounts.reduce((a, b) => a + b, 0);
  const opening = webChapter(book.id, 1)?.verses[0];
  const christ = jesusInScripture.find((j) => j.bookId === book.id);
  const noun = book.chapters === 1 ? "chapter" : "chapters";

  return (
    <Page width="prose">
      <header>
        <div className="eyebrow rise flex items-center gap-2.5">
          <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: genre.color }} />
          {testamentName(book.testament)} · {genre.name}
        </div>
        <h1 className="display rise mt-4 text-balance" style={{ animationDelay: "60ms" }}>
          {book.name}
        </h1>
        <p className="rise mt-4 text-sm text-ink-500" style={{ animationDelay: "100ms" }}>
          Book {book.order} of 66 · {book.chapters} {noun}
          {verses > 0 && (
            <>
              {" "}
              · {verses.toLocaleString("en-US")} verses · {readingTime(words)} to read
            </>
          )}
        </p>

        {opening && (
          <figure
            className="rise mt-7 max-w-2xl border-l-2 border-flame-300 pl-5"
            style={{ animationDelay: "140ms" }}
          >
            <figcaption className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-500">
              It opens
            </figcaption>
            <blockquote className="mt-2 font-serif text-xl leading-relaxed text-ink-800 md:text-2xl md:leading-relaxed">
              {opening.t}
            </blockquote>
            <Link
              href={`/verse/${book.id}/1/1`}
              className="link-underline mt-2 inline-block text-xs text-ink-500 hover:text-flame-700"
            >
              {book.name} 1:1 · WEB
            </Link>
          </figure>
        )}

        <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "180ms" }}>
          <BookStart bookId={book.id} bookName={book.name} />
        </div>
      </header>

      <Section
        id="chapters"
        eyebrow={`${book.chapters} ${noun}`}
        title="Chapters"
        className="!mt-12 md:!mt-16"
      >
        <ChapterGrid bookId={book.id} bookName={book.name} verseCounts={verseCounts} />
        <KeepOffline
          book={{ id: book.id, name: book.name, chapters: book.chapters }}
          className="mt-6"
        />
      </Section>

      {/* How this book shows Christ — the site's own portrait, quoted as written. */}
      {christ && (
        <NightPanel className="reveal mt-12 md:mt-16">
          <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
            Jesus in {book.name}
          </div>
          <p className="mt-3 max-w-2xl text-balance font-serif text-2xl leading-snug text-white md:text-[2rem] md:leading-tight">
            {christ.headline}
          </p>
          {christ.keyPassages.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Key passages">
              {christ.keyPassages.map((r) => {
                const href = referenceHref(r);
                const cls =
                  "inline-flex min-h-[2.5rem] items-center rounded-full border border-white/15 bg-white/[0.06] px-4 text-[13px] text-white/85";
                return (
                  <li key={r}>
                    {href ? (
                      <Link href={href} className={`${cls} transition-colors hover:border-white/40 hover:bg-white/15 hover:text-white`}>
                        {r}
                      </Link>
                    ) : (
                      <span className={cls}>{r}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <Link
            href={`/jesus#${book.id}`}
            className="group mt-6 inline-flex min-h-[2.75rem] items-center gap-2 text-sm font-medium text-white/80 hover:text-white"
          >
            <span className="link-underline">Read the whole portrait</span>
            <Icon id="arrow-right" size={15} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </NightPanel>
      )}

      {/* Previous / next book */}
      <nav aria-label="Neighbouring books" className="mt-12 grid grid-cols-2 gap-3 md:mt-16">
        {prev ? (
          <Link
            href={`/bible/${prev.id}`}
            className="card card-hover group flex min-h-[5rem] items-center gap-3 px-4 py-4 md:px-5"
          >
            <Icon
              id="arrow-left"
              size={17}
              className="shrink-0 text-ink-400 transition-transform group-hover:-translate-x-0.5 group-hover:text-flame-700"
            />
            <span className="min-w-0">
              <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-ink-500">
                Previous book
              </span>
              <span className="block truncate font-serif text-xl leading-tight text-ink-900">{prev.name}</span>
              <span className="block text-xs text-ink-500">
                {prev.chapters} chapter{prev.chapters === 1 ? "" : "s"}
              </span>
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/bible/${next.id}`}
            className="card card-hover group flex min-h-[5rem] items-center justify-end gap-3 px-4 py-4 text-right md:px-5"
          >
            <span className="min-w-0">
              <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-ink-500">
                Next book
              </span>
              <span className="block truncate font-serif text-xl leading-tight text-ink-900">{next.name}</span>
              <span className="block text-xs text-ink-500">
                {next.chapters} chapter{next.chapters === 1 ? "" : "s"}
              </span>
            </span>
            <Icon
              id="arrow-right"
              size={17}
              className="shrink-0 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-flame-700"
            />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </Page>
  );
}
