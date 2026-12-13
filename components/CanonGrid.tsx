"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { canon } from "@/data/bible/canon";
import { GENRES, genreOf, testamentName } from "@/components/bible/books";
import { Icon } from "@/components/bible/icons";

// ─── Canon panorama ────────────────────────────────────────────
// All 66 books at a glance, grouped by genre with a colour band. Each book is
// a thin block whose height is its chapter count — Genesis is tall, Obadiah
// is short. A miniature relief map of God's library.
//
// Point at a bar (or tap it, or walk the bars with ← →) to see the book;
// the panel underneath carries the doors into it.

const ordered = [...canon].sort((a, b) => a.order - b.order);
const maxCh = Math.max(...canon.map((b) => b.chapters));

export default function CanonGrid() {
  const [activeGenre, setActiveGenre] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string>("john");
  const barsRef = useRef<HTMLDivElement>(null);

  const activeBook = canon.find((b) => b.id === (hoverId ?? pinnedId)) ?? ordered[0];
  const activeBookGenre = genreOf(activeBook);

  function onKey(e: React.KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    const i = ordered.findIndex((b) => b.id === pinnedId);
    let n = i;
    if (e.key === "ArrowLeft") n = i - 1;
    else if (e.key === "ArrowRight") n = i + 1;
    else if (e.key === "Home") n = 0;
    else n = ordered.length - 1;
    n = Math.max(0, Math.min(ordered.length - 1, n));
    // Our own arrows — don't let the reader-wide shortcuts see them.
    e.preventDefault();
    e.stopPropagation();
    setPinnedId(ordered[n].id);
    setHoverId(null);
    barsRef.current?.querySelector<HTMLElement>(`[data-book="${ordered[n].id}"]`)?.focus();
  }

  return (
    <figure className="surface-night relative overflow-hidden rounded-[2rem] border p-5 shadow-lift md:p-8">
      <span aria-hidden className="night-wash" />
      <div className="relative">
        <figcaption className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-[rgb(var(--gold-bright))]">
              The shape of the library
            </div>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-white/70">
              Sixty-six books by more than forty authors tell one Story. Each bar is a book, and its height is the number of
              chapters.
            </p>
          </div>
          <p className="hidden text-xs text-white/50 md:block">
            <span className="kbd">←</span> <span className="kbd">→</span> walk the shelf
          </p>
        </figcaption>

        {/* Genre legend / filter chips */}
        <div
          className="-mx-5 mt-5 flex gap-1.5 overflow-x-auto px-5 pb-1 scrollbar-none md:mx-0 md:flex-wrap md:px-0"
          role="group"
          aria-label="Highlight a group of books"
        >
          {GENRES.map((g) => {
            const isOn = activeGenre === g.id;
            return (
              <button
                key={g.id}
                type="button"
                aria-pressed={isOn}
                onClick={() => setActiveGenre(isOn ? null : g.id)}
                className={[
                  "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3 text-xs transition-colors",
                  isOn
                    ? "border-white bg-white text-[rgb(var(--night))]"
                    : "border-white/15 bg-white/[0.06] text-white/80 hover:border-white/40",
                ].join(" ")}
              >
                <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: g.color }} aria-hidden />
                {g.name}
                <span className={`tabular text-[10px] ${isOn ? "opacity-60" : "text-white/45"}`}>
                  {g.range[1] - g.range[0] + 1}
                </span>
              </button>
            );
          })}
        </div>

        {/* The relief: 66 vertical bars, height proportional to chapter count */}
        <div className="-mx-5 mt-6 overflow-x-auto px-5 scrollbar-none md:mx-0 md:px-0">
          <div className="min-w-[640px]">
            <div
              ref={barsRef}
              role="group"
              aria-label="The 66 books, in order"
              onKeyDown={onKey}
              onMouseLeave={() => setHoverId(null)}
              className="flex h-[150px] items-end gap-[2px] md:h-[190px]"
            >
              {ordered.map((b) => {
                const g = genreOf(b);
                const dimmed = activeGenre !== null && activeGenre !== g.id;
                const isActive = activeBook.id === b.id;
                const heightPct = 14 + (b.chapters / maxCh) * 86;
                return (
                  <button
                    key={b.id}
                    type="button"
                    data-book={b.id}
                    tabIndex={pinnedId === b.id ? 0 : -1}
                    aria-pressed={pinnedId === b.id}
                    aria-label={`${b.name}, ${b.chapters} chapter${b.chapters === 1 ? "" : "s"}, ${g.name}`}
                    onMouseEnter={() => setHoverId(b.id)}
                    onFocus={() => setPinnedId(b.id)}
                    onClick={() => {
                      setPinnedId(b.id);
                      setHoverId(null);
                    }}
                    className="group relative h-full min-w-[7px] flex-1 focus-visible:outline-none"
                  >
                    <span
                      className="absolute inset-x-0 bottom-0 rounded-t-[3px] transition-all duration-200 group-focus-visible:ring-2 group-focus-visible:ring-white"
                      style={{
                        height: `${heightPct}%`,
                        background: g.color,
                        opacity: dimmed ? 0.16 : isActive ? 1 : 0.78,
                        boxShadow: isActive ? `0 -10px 26px -4px ${g.color}` : undefined,
                        transform: isActive ? "translateY(-4px)" : undefined,
                      }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Genre band + labels */}
            <div className="mt-2 flex gap-[2px]" aria-hidden>
              {GENRES.map((g) => {
                const count = g.range[1] - g.range[0] + 1;
                const dimmed = activeGenre !== null && activeGenre !== g.id;
                return (
                  <div key={g.id} style={{ flex: count, opacity: dimmed ? 0.3 : 1 }} className="min-w-0 transition-opacity">
                    <div className="h-1.5 rounded-full" style={{ background: g.color }} />
                    <div className="mt-1.5 truncate text-center text-[9px] uppercase tracking-[0.14em] text-white/50">
                      {count > 3 ? g.short : ""}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-2 flex text-[10px] uppercase tracking-[0.16em] text-white/45" aria-hidden>
              <div style={{ flex: 39 }} className="border-t border-white/15 pt-1.5">
                Old Testament · 39 books
              </div>
              <div style={{ flex: 27 }} className="border-t border-white/15 pt-1.5 text-right">
                New Testament · 27 books
              </div>
            </div>
          </div>
        </div>

        {/* The book you are pointing at */}
        <div
          className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-white/12 bg-white/[0.06] p-4"
          aria-live="polite"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-white/60">
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm"
                style={{ background: activeBookGenre.color }}
                aria-hidden
              />
              {testamentName(activeBook.testament)} · {activeBookGenre.name}
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-3">
              <span className="font-serif text-2xl leading-tight text-white md:text-3xl">{activeBook.name}</span>
              <span className="tabular text-sm text-white/60">
                book {activeBook.order} of 66 · {activeBook.chapters} chapter{activeBook.chapters === 1 ? "" : "s"}
              </span>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link href={`/bible/${activeBook.id}/1`} className="btn btn-primary btn-sm !h-10 !px-4 !text-sm">
              Read chapter 1 <Icon id="arrow-right" size={14} />
            </Link>
            <Link href={`/bible/${activeBook.id}`} className="btn btn-night btn-sm !h-10 !px-4 !text-sm">
              All chapters
            </Link>
          </div>
        </div>
      </div>
    </figure>
  );
}
