import { notFound } from "next/navigation";
import { getBook } from "@/data/bible/canon";
import { availableTranslations } from "@/lib/bible";
import BibleChapter from "@/components/BibleChapter";
import PlanReadingBar from "@/components/bible/PlanReadingBar";
import { genreOf, testamentName } from "@/components/bible/books";
import { DEFAULT_TRANSLATION } from "@/data/bible/translations";
import { neighbours, richChapter } from "@/lib/server/bible/chapter";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ book: string; chapter: string }>;
}) {
  const { book, chapter } = await params;
  const meta = getBook(book);
  return {
    title: meta ? `${meta.name} ${chapter} — ScriptureID` : "The Bible — ScriptureID",
    description: `Read ${meta?.name ?? "Scripture"} ${chapter}.`,
  };
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ book: string; chapter: string }>;
}) {
  const { book: bookId, chapter: chapterStr } = await params;
  const book = getBook(bookId);
  if (!book) notFound();
  const chapter = Number(chapterStr);
  if (Number.isNaN(chapter) || chapter < 1 || chapter > book.chapters) notFound();

  const available = availableTranslations();

  // Read the Berean chapter now (the default view). Other translations are
  // fetched on-demand by the client component when the user switches to them.
  const page = await richChapter(book.id, chapter, DEFAULT_TRANSLATION);
  if (!page) {
    // The file could not be read. Throw so the error boundary retries —
    // never cache a soft-error page for 24h (the ISR window).
    throw new Error(`No text for ${book.id} ${chapter}`);
  }
  const { verses, blocks, gaps, extras, speakers, features } = page;

  const around = neighbours(book.id, chapter);
  const named = (n: typeof around.next) => (n ? { ...n, bookName: getBook(n.book)!.name } : null);
  const prev = named(around.previous);
  const next = named(around.next);

  const genre = genreOf(book);

  return (
    <BibleChapter
      key={`${book.id}:${chapter}`}
      page={{ verses, blocks, gaps, extras, speakers, features }}
      bookId={book.id}
      bookName={book.name}
      bookAbbrev={book.abbrev}
      chapterNum={chapter}
      chapterCount={book.chapters}
      kicker={`${testamentName(book.testament)} · ${genre.name}`}
      available={available}
      prev={prev}
      next={next}
    >
      <PlanReadingBar bookId={book.id} chapter={chapter} />
    </BibleChapter>
  );
}
