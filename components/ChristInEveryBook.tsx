"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { jesusInScripture, type CanonBookRevelation } from "@/data/jesus-in-scripture";
import { canon } from "@/data/bible/canon";
import RefLink from "@/components/library/RefLink";
import { ArrowIcon } from "@/components/library/icons";
import { bookWindow } from "@/lib/windows";

// ─── Christ in every book ──────────────────────────────────────
// The 66 windows of the Bible in one wall, and in front of it the one you
// have chosen: how that book shows Jesus, and where to read it.

type Division = CanonBookRevelation["division"];
const DIVISIONS: Division[] = [
  "Pentateuch",
  "History (OT)",
  "Wisdom & Poetry",
  "Major Prophets",
  "Minor Prophets",
  "Gospels",
  "Acts",
  "Pauline Epistles",
  "General Epistles",
  "Apocalypse",
];

const order = new Map(canon.map((c) => [c.id, c.order]));
const BOOKS = [...jesusInScripture].sort((a, b) => (order.get(a.bookId) ?? 999) - (order.get(b.bookId) ?? 999));

export default function ChristInEveryBook() {
  const [at, setAt] = useState(0);
  const [only, setOnly] = useState<Division | null>(null);
  const wall = useRef<HTMLDivElement>(null);
  const book = BOOKS[at];

  const pick = (i: number, focus = false) => {
    const n = (i + BOOKS.length) % BOOKS.length;
    setAt(n);
    if (focus) wall.current?.querySelectorAll("button")[n]?.focus();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: BOOKS.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to, true);
  };

  return (
    <figure className="surface-night border p-4 md:p-8">
      <div className="story-stage">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={book.bookId} src={`/glass/${bookWindow(book.bookId)}.a.svg`} alt="" width={600} height={800} className="arch story-big" />
        <div className="story-words" aria-live="polite">
          <div className="text-[13px] font-medium text-[rgb(var(--gold))]">{book.division}</div>
          <div className="mt-1.5 font-display text-[1.75rem] leading-[1.1] text-white md:text-4xl">{book.name}</div>
          <p className="mt-3 text-lg leading-snug text-white md:text-xl">{book.headline}</p>
          {book.keyPassages.length > 0 && (
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[rgb(var(--gold))]">
              {book.keyPassages.slice(0, 4).map((r) => (
                <RefLink key={r} reference={r} className="underline" />
              ))}
            </p>
          )}
        </div>
        <div className="story-keys flex-wrap">
          <button type="button" onClick={() => pick(at - 1)} aria-label="Previous book" className="story-key">
            <ArrowIcon size={16} className="rotate-180" />
          </button>
          <span className="tabular min-w-[4.25rem] text-center text-[13px] text-white/70">{at + 1} of 66</span>
          <button type="button" onClick={() => pick(at + 1)} aria-label="Next book" className="story-key">
            <ArrowIcon size={16} />
          </button>
          <a href={`#${book.bookId}`} className="btn btn-primary btn-sm !h-11">
            His portrait here
          </a>
          <Link href={`/bible/${book.bookId}/1`} className="btn btn-night btn-sm !h-11">
            Read chapter 1
          </Link>
        </div>
      </div>

      <div role="group" aria-label="Show one part of the Bible" className="mask-fade-r -mx-4 mt-7 flex gap-1.5 overflow-x-auto px-4 pb-1 scrollbar-none md:mx-0 md:flex-wrap md:px-0 md:[mask-image:none]">
        {DIVISIONS.map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={only === d}
            onClick={() => {
              setOnly(only === d ? null : d);
              if (only !== d) pick(BOOKS.findIndex((b) => b.division === d));
            }}
            className={`min-h-[2.5rem] shrink-0 border px-3.5 text-[13px] ${only === d ? "border-[rgb(var(--gold))] bg-[rgb(var(--gold))] font-semibold text-[#1c1714]" : "border-white/25 text-white/85 hover:border-white/60"}`}
          >
            {d}
          </button>
        ))}
      </div>

      <div ref={wall} role="group" aria-label="The 66 books, in order. Use the left and right arrow keys." onKeyDown={onKeyDown} className="book-frieze">
        {BOOKS.map((b, i) => (
          <button
            key={b.bookId}
            type="button"
            tabIndex={i === at ? 0 : -1}
            aria-pressed={i === at}
            aria-label={`${b.name}: ${b.headline}`}
            title={b.name}
            onClick={() => pick(i)}
            data-on={i === at || undefined}
            data-dim={(only !== null && only !== b.division) || undefined}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/glass/${bookWindow(b.bookId)}.svg`} alt="" loading="lazy" decoding="async" width={600} height={800} className="arch" />
          </button>
        ))}
      </div>
    </figure>
  );
}
