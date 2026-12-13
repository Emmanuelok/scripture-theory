import { notFound } from "next/navigation";
import { canon, getBook } from "@/data/bible/canon";
import { isLoaded, availableTranslations } from "@/lib/bible";
import { getChapterServer } from "@/lib/bible-corpus";
import BibleChapter from "@/components/BibleChapter";
import PlanReadingBar from "@/components/bible/PlanReadingBar";
import { genreOf, testamentName } from "@/components/bible/books";
import type { ChapterText } from "@/data/bible/seed";
import type { TranslationId } from "@/data/bible/translations";
import { translationOrder } from "@/data/bible/translations";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ book: string; chapter: string }>;
}) {
  const { book, chapter } = await params;
  const meta = getBook(book);
  return {
    title: meta ? `${meta.name} ${chapter} — Scripture Theory` : "The Bible — Scripture Theory",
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

  const available = availableTranslations(book.id, chapter);

  // Fetch the WEB chapter eagerly (the default view). Other translations are
  // fetched on-demand by the client component when the user switches to them.
  const initial = await getChapterServer(book.id, chapter, "WEB");
  if (!initial) {
    // Upstream fetch failed for a valid chapter. Throw so the error boundary
    // retries — never cache a soft-error page for 24h (the ISR window).
    throw new Error(`Upstream Bible fetch failed for ${book.id} ${chapter}`);
  }
  const chaptersByTranslation = {} as Record<TranslationId, ChapterText | undefined>;
  for (const t of translationOrder) {
    chaptersByTranslation[t] = t === "WEB" ? initial : undefined;
  }

  const prev = computeNeighbor(book.id, chapter, -1);
  const next = computeNeighbor(book.id, chapter, +1);

  const genre = genreOf(book);

  return (
    <section className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-5 md:pb-20 md:pt-10">
      <BibleChapter
        key={`${book.id}:${chapter}`}
        chapters={chaptersByTranslation}
        bookId={book.id}
        bookName={book.name}
        bookAbbrev={book.abbrev}
        chapterNum={chapter}
        chapterCount={book.chapters}
        kicker={`${testamentName(book.testament)} · ${genre.name}`}
        available={available}
        prev={prev}
        next={next}
      />
      <PlanReadingBar bookId={book.id} chapter={chapter} />
    </section>
  );
}

function computeNeighbor(
  bookId: string,
  chapter: number,
  step: 1 | -1
): { book: string; chapter: number; bookName: string } | null {
  const book = getBook(bookId);
  if (!book) return null;
  const targetCh = chapter + step;
  if (targetCh >= 1 && targetCh <= book.chapters && isLoaded(bookId, targetCh)) {
    return { book: bookId, chapter: targetCh, bookName: book.name };
  }
  const order = step > 0 ? canon : [...canon].reverse();
  const idx = order.findIndex((b) => b.id === bookId);
  for (let i = idx; i < order.length; i++) {
    const b = order[i];
    const start =
      b.id === bookId ? (step > 0 ? chapter + 1 : chapter - 1) : step > 0 ? 1 : b.chapters;
    if (step > 0) {
      for (let c = start; c <= b.chapters; c++)
        if (isLoaded(b.id, c)) return { book: b.id, chapter: c, bookName: b.name };
    } else {
      for (let c = start; c >= 1; c--)
        if (isLoaded(b.id, c)) return { book: b.id, chapter: c, bookName: b.name };
    }
  }
  return null;
}
