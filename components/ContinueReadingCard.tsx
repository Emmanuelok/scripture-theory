"use client";

import Link from "next/link";
import { getBook } from "@/data/bible/canon";
import { Icon } from "@/components/bible/icons";
import { Glyph } from "@/components/ui/Glyph";
import { relativeTime, useBibleReading } from "@/lib/bible-reading";

/**
 * "Continue reading" — the last chapter opened on this device (written by
 * the reader). Before anything has been read it offers a gentle first door
 * instead, so the slot is never empty.
 *
 * Styled for a night surface (the Bible hub's hero panel).
 */
export default function ContinueReadingCard() {
  const { last, read, mounted } = useBibleReading();

  // Same footprint while loading, so the hero does not jump.
  if (!mounted) {
    return <div aria-hidden className="h-[5.25rem] rounded-2xl border border-white/10 bg-white/[0.04]" />;
  }

  const book = last ? getBook(last.bookId) : undefined;

  if (!last || !book) {
    return (
      <Link
        href="/bible/john/1"
        className="group flex min-h-[5.25rem] items-center gap-4 rounded-2xl border border-white/12 bg-white/[0.06] p-4 transition-colors hover:border-white/30 hover:bg-white/10"
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 text-[rgb(var(--gold-bright))]">
          <Glyph id="open-book" size={20} strokeWidth={1.6} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-white/60">New here? Begin with the Gospel of</span>
          <span className="block font-serif text-xl leading-tight text-white">John 1</span>
        </span>
        <Icon id="arrow-right" className="shrink-0 text-white/50 transition-all duration-300 group-hover:translate-x-1 group-hover:text-white" />
      </Link>
    );
  }

  const done = read[last.bookId]?.length ?? 0;
  const when = relativeTime(last.at);
  const nextChapter = last.chapter < book.chapters ? last.chapter + 1 : null;

  return (
    <div>
      <Link
        href={`/bible/${last.bookId}/${last.chapter}`}
        className="group flex min-h-[5.25rem] items-center gap-4 rounded-2xl border border-white/12 bg-white/[0.06] p-4 transition-colors hover:border-white/30 hover:bg-white/10"
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-flame-600 text-white">
          <Glyph id="open-book" size={20} strokeWidth={1.6} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs text-white/60">
            Continue reading{when ? ` · ${when}` : ""} · {last.translation}
          </span>
          <span className="block truncate font-serif text-xl leading-tight text-white">
            {last.bookName} {last.chapter}
          </span>
        </span>
        <Icon id="arrow-right" className="shrink-0 text-white/50 transition-all duration-300 group-hover:translate-x-1 group-hover:text-white" />
      </Link>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 px-1 text-xs text-white/60">
        {nextChapter && (
          <Link
            href={`/bible/${last.bookId}/${nextChapter}`}
            className="inline-flex min-h-[2.25rem] items-center gap-1 hover:text-white"
          >
            Or go on to {last.bookName} {nextChapter} <Icon id="chevron-right" size={12} />
          </Link>
        )}
        {done > 0 && (
          <span className="tabular ml-auto">
            {done} of {book.chapters} chapters of {book.name} read
          </span>
        )}
      </div>
    </div>
  );
}
