"use client";

import Link from "next/link";
import { Icon } from "@/components/bible/icons";
import { gridKeyNav } from "@/components/bible/grid-nav";
import { clearBookRead, relativeTime, useBibleReading } from "@/lib/bible-reading";
import { toast } from "@/lib/shell";

type Props = {
  bookId: string;
  bookName: string;
  /** Verses in each chapter, in order; 0 where unknown. */
  verseCounts: number[];
};

/**
 * "Start reading" on a book's page — or "Continue" when this device
 * remembers a chapter of this book.
 */
export function BookStart({ bookId, bookName }: { bookId: string; bookName: string }) {
  const { last, mounted } = useBibleReading();
  const here = mounted && last?.bookId === bookId ? last : null;
  return (
    <>
      <Link href={`/bible/${bookId}/${here ? here.chapter : 1}`} className="btn btn-primary btn-lg">
        {here ? `Continue at chapter ${here.chapter}` : `Start ${bookName} 1`}
        <Icon id="arrow-right" size={16} />
      </Link>
      {here && here.chapter !== 1 && (
        <Link href={`/bible/${bookId}/1`} className="btn btn-outline btn-lg">
          From the beginning
        </Link>
      )}
    </>
  );
}

/** Every chapter of one book, one tap each, showing what you have read here. */
export default function ChapterGrid({ bookId, bookName, verseCounts }: Props) {
  const { read, last, mounted } = useBibleReading();
  const done = new Set(mounted ? (read[bookId] ?? []) : []);
  const current = mounted && last?.bookId === bookId ? last : null;
  const total = verseCounts.length;
  const readCount = Array.from(done).filter((c) => c >= 1 && c <= total).length;

  function clear() {
    clearBookRead(bookId);
    toast(`Read marks cleared for ${bookName}`);
  }

  return (
    <div>
      <ul
        className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10"
        onKeyDown={gridKeyNav}
        aria-label={`Chapters of ${bookName}`}
      >
        {verseCounts.map((verses, i) => {
          const c = i + 1;
          const isRead = done.has(c);
          const isCurrent = current?.chapter === c;
          const label = [
            `${bookName} chapter ${c}`,
            verses ? `${verses} verses` : "",
            isRead ? "read" : "",
            isCurrent ? "where you left off" : "",
          ]
            .filter(Boolean)
            .join(", ");
          return (
            <li key={c}>
              <Link
                data-cell
                href={`/bible/${bookId}/${c}`}
                aria-label={label}
                title={verses ? `${verses} verses` : undefined}
                className={[
                  "tabular relative flex aspect-square min-h-[2.75rem] items-center justify-center rounded-2xl border",
                  "font-serif text-lg transition-[border-color,background-color,transform,box-shadow] duration-200",
                  "hover:-translate-y-0.5 hover:border-flame-500 hover:shadow-soft",
                  "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25",
                  isRead
                    ? "border-flame-200 bg-flame-50 text-flame-800"
                    : "border-ink-200 bg-card text-ink-900",
                  isCurrent ? "!border-flame-600 ring-2 ring-flame-500/25" : "",
                ].join(" ")}
              >
                {c}
                {isRead && (
                  <span
                    aria-hidden
                    className="absolute right-1.5 top-1.5 grid h-3.5 w-3.5 place-items-center rounded-full bg-flame-600 text-[rgb(var(--on-flame))]"
                  >
                    <Icon id="check" size={9} strokeWidth={3} />
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>

      {/* What the marks mean — shown only once there is something to explain. */}
      <div className="mt-4 flex min-h-[2.25rem] flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-500">
        {current && (
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="h-3 w-3 rounded-[5px] border-2 border-flame-600" />
            You left off at chapter {current.chapter}
            {current.at ? ` · ${relativeTime(current.at)}` : ""}
          </span>
        )}
        {readCount > 0 && (
          <>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden
                className="grid h-3.5 w-3.5 place-items-center rounded-full bg-flame-600 text-[rgb(var(--on-flame))]"
              >
                <Icon id="check" size={9} strokeWidth={3} />
              </span>
              {readCount} of {total} marked read on this device
            </span>
            <button
              type="button"
              onClick={clear}
              className="inline-flex min-h-[2.25rem] items-center rounded-full px-2 text-ink-500 underline-offset-4 hover:text-ink-900 hover:underline"
            >
              Clear marks
            </button>
          </>
        )}
        {mounted && !current && readCount === 0 && (
          <span>
            When you finish a chapter and choose “Mark as read”, it will show here, on this device only.
          </span>
        )}
      </div>
    </div>
  );
}
