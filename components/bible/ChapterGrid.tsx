"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { bookWindow, glass } from "@/lib/windows";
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
        className="chapter-glass"
        style={{ "--n5": Math.min(5, total), "--n8": Math.min(8, total), "--n10": Math.min(10, total) } as CSSProperties}
        onKeyDown={gridKeyNav}
        aria-label={`Chapters of ${bookName}`}
      >
        {/* The book's window lies behind the chapters. Each one read lets its light through. */}
        <li aria-hidden className="chapter-glass-pic" style={{ backgroundImage: `url(${glass(bookWindow(bookId))})` }} />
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
                data-read={isRead || undefined}
                data-here={isCurrent || undefined}
                className="chapter-pane tabular"
              >
                <span>{c}</span>
              </Link>
            </li>
          );
        })}
        {[5, 8, 10].map((most) => {
          const cols = Math.min(most, total);
          return Array.from({ length: (cols - (total % cols)) % cols }, (_, i) => (
            <li key={`${most}-${i}`} aria-hidden data-fill={most} className="chapter-pane" />
          ));
        })}
      </ul>

      {/* What the marks mean — shown only once there is something to explain. */}
      <div className="mt-4 flex min-h-[2.25rem] flex-wrap items-center gap-x-5 gap-y-2 text-[15px] text-ink-600">
        {current && (
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="h-3 w-3 border-2 border-flame-600" />
            You left off at chapter {current.chapter}
            {current.at ? ` · ${relativeTime(current.at)}` : ""}
          </span>
        )}
        {readCount > 0 && (
          <>
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className="h-3.5 w-3.5 bg-[rgb(var(--gold))]" />
              {readCount} of {total} lit on this device
            </span>
            <button
              type="button"
              onClick={clear}
              className="inline-flex min-h-[2.25rem] items-center px-2 text-ink-500 underline-offset-4 hover:text-ink-900 hover:underline"
            >
              Clear marks
            </button>
          </>
        )}
        {mounted && !current && readCount === 0 && (
          <span>
            Mark a chapter as read and its piece of the window lights up, on this device only.
          </span>
        )}
      </div>
    </div>
  );
}
