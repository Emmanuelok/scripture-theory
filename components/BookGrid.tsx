"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { canon, type BookMeta } from "@/data/bible/canon";
import { GENRES, booksIn, genreOf, testamentName, type Genre } from "@/components/bible/books";
import { gridKeyNav } from "@/components/bible/grid-nav";
import { Icon } from "@/components/bible/icons";
import { Glyph } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import { matchBooks, resolveReference, useBibleReading } from "@/lib/bible-reading";

/* ──────────────────────────────────────────────────────────────────
   BookGrid — find any of the 66 books.

   Type a few letters ("rom" → Romans) and the grid narrows as you type;
   Enter opens the first match. The chips narrow by testament or by the
   traditional groupings. A reference ("rom 8") is offered as a jump.
   Books you have been reading show how far you have marked.
────────────────────────────────────────────────────────────────── */

type Scope = "all" | "OT" | "NT";

export default function BookGrid() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<Scope>("all");
  const [genreId, setGenreId] = useState<string | null>(null);
  const { read, last, mounted } = useBibleReading();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const q = query.trim();
  const genre = genreId ? (GENRES.find((g) => g.id === genreId) ?? null) : null;

  const inScope = (b: BookMeta) =>
    (scope === "all" || b.testament === scope) && (!genre || genreOf(b).id === genre.id);

  // Trailing numbers belong to a reference ("rom 8"), not to the book name.
  const bookPart = q.replace(/[\s:.,\d–-]+$/u, "");
  // Sixty-six names: cheap enough to match on every render.
  const matches = bookPart ? matchBooks(bookPart) : canon;
  const scoped = matches.filter(inScope);
  // A typed name that only exists outside the chosen chips still finds its book.
  const widened = Boolean(q) && scoped.length === 0 && matches.length > 0;
  const visible = widened ? matches : scoped;
  const jump = q && /\d/.test(q) ? resolveReference(q) : null;

  function pickScope(s: Scope) {
    setScope(s);
    if (s === "all" || (genre && genre.testament !== s)) setGenreId(null);
  }

  function pickGenre(g: Genre) {
    if (genreId === g.id) {
      setGenreId(null);
      return;
    }
    setGenreId(g.id);
    if (scope !== "all" && scope !== g.testament) setScope(g.testament);
  }

  function reset() {
    setQuery("");
    setScope("all");
    setGenreId(null);
    inputRef.current?.focus();
  }

  function onInputKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (jump) router.push(jump.href);
      else if (q && visible[0]) router.push(`/bible/${visible[0].id}`);
    } else if (e.key === "Escape" && query) {
      e.preventDefault();
      setQuery("");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      listRef.current?.querySelector<HTMLElement>("[data-cell]")?.focus();
    }
  }

  const card = (b: BookMeta) => (
    <BookCard
      key={b.id}
      book={b}
      readCount={mounted ? (read[b.id]?.length ?? 0) : 0}
      current={mounted && last?.bookId === b.id ? last.chapter : null}
    />
  );

  const grid = "grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6";
  const groups = q ? [] : GENRES.filter((g) => booksIn(g).some(inScope));

  return (
    <div>
      {/* Filter box */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative block min-w-0 flex-1 md:max-w-md">
          <span className="sr-only">Filter the 66 books</span>
          <Glyph
            id="search"
            size={18}
            strokeWidth={1.8}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400"
          />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKey}
            placeholder="Type a book — rom, 1 cor, psalms…"
            className="input !rounded-full !py-3 !pl-11 !pr-11 text-[16px]"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            aria-controls="book-results"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear"
              className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-ink-400 hover:bg-ink-100 hover:text-ink-900"
            >
              <Icon id="close" size={16} />
            </button>
          )}
        </label>
        <p className="tabular text-sm text-ink-500" aria-live="polite">
          {visible.length === canon.length
            ? "All 66 books"
            : `${visible.length} ${visible.length === 1 ? "book" : "books"}`}
          {q && visible.length > 0 && (
            <span className="hidden md:inline">
              {" "}
              · <span className="kbd">Enter</span> opens {jump ? jump.label : visible[0].name}
            </span>
          )}
        </p>
      </div>

      {/* Testament + grouping chips */}
      <div
        className="mask-fade-r -mx-5 mt-4 flex items-center gap-1.5 overflow-x-auto px-5 pb-1 scrollbar-none md:mx-0 md:flex-wrap md:px-0 md:[mask-image:none]"
        role="group"
        aria-label="Narrow the list"
      >
        {(["all", "OT", "NT"] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={scope === s}
            onClick={() => pickScope(s)}
            className={`chip h-10 shrink-0 !px-4 !text-[13px] ${scope === s ? "chip-active" : ""}`}
          >
            {s === "all" ? "All" : testamentName(s)}
            <span className={`tabular text-[11px] ${scope === s ? "opacity-70" : "text-ink-400"}`}>
              {s === "all" ? 66 : s === "OT" ? 39 : 27}
            </span>
          </button>
        ))}
        <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-ink-200" />
        {GENRES.filter((g) => scope === "all" || g.testament === scope).map((g) => (
          <button
            key={g.id}
            type="button"
            aria-pressed={genreId === g.id}
            onClick={() => pickGenre(g)}
            className={`chip h-10 shrink-0 !px-3.5 !text-[13px] ${genreId === g.id ? "chip-flame" : ""}`}
          >
            <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: g.color }} />
            {g.short}
          </button>
        ))}
        <span aria-hidden className="w-6 shrink-0 md:hidden" />
      </div>

      {/* Results */}
      <div id="book-results" ref={listRef} className="mt-6">
        {jump && (
          <Link
            href={jump.href}
            className="group mb-4 flex items-center gap-3 rounded-2xl border border-flame-300 bg-flame-50 px-4 py-3 transition-colors hover:border-flame-500"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-flame-600 text-[rgb(var(--on-flame))]">
              <Icon id="arrow-right" size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-lg leading-tight text-ink-900">Go to {jump.label}</span>
              <span className="block text-xs text-ink-600">
                {jump.verse !== undefined ? "Open the verse" : "Open the chapter"}
              </span>
            </span>
          </Link>
        )}

        {widened && (
          <p className="mb-3 text-sm text-ink-500">
            Nothing by that name in {genre ? genre.name : testamentName(scope === "NT" ? "NT" : "OT")}, so we&apos;re
            showing every book that matches.
          </p>
        )}

        {visible.length === 0 ? (
          <EmptyState
            glyph="search"
            title={q ? `No book matches “${q}”.` : "Nothing in that combination."}
            action={
              <>
                <button type="button" onClick={reset} className="btn btn-outline">
                  Show all 66 books
                </button>
                {q.length >= 3 && (
                  <Link href={`/search?q=${encodeURIComponent(q)}`} className="btn btn-primary">
                    Search the Bible for “{q}”
                  </Link>
                )}
              </>
            }
          >
            Try the first few letters of a book, such as “rom”, “1 cor” or “ps”, or look for these words in the
            text of Scripture instead.
          </EmptyState>
        ) : q ? (
          <div className={grid} onKeyDown={gridKeyNav}>
            {visible.map(card)}
          </div>
        ) : (
          <div className="space-y-7">
            {groups.map((g, i) => {
              const books = booksIn(g).filter(inScope);
              const firstOfTestament = i === 0 || groups[i - 1].testament !== g.testament;
              return (
                <div key={g.id}>
                  {firstOfTestament && scope === "all" && !genre && (
                    <div className="mb-4 flex items-center gap-3">
                      <h3 className="font-serif text-2xl text-ink-900">{testamentName(g.testament)}</h3>
                      <span aria-hidden className="hairline flex-1" />
                      <span className="tabular text-xs text-ink-500">{g.testament === "OT" ? 39 : 27} books</span>
                    </div>
                  )}
                  <div className="mb-2 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ink-500">
                    <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: g.color }} />
                    {g.name}
                    <span className="tabular font-normal tracking-normal text-ink-400">· {books.length}</span>
                  </div>
                  <div className={grid} onKeyDown={gridKeyNav}>
                    {books.map(card)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function BookCard({
  book,
  readCount,
  current,
}: {
  book: BookMeta;
  readCount: number;
  /** The chapter last open on this device, when it was in this book. */
  current: number | null;
}) {
  const pct = Math.min(100, Math.round((readCount / book.chapters) * 100));
  return (
    <Link
      href={`/bible/${book.id}`}
      data-cell
      className="group relative flex min-h-[4.25rem] flex-col justify-center overflow-hidden rounded-2xl border border-ink-200 bg-card px-3.5 py-3 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-flame-500/70 hover:shadow-lift focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25"
    >
      <span className="flex items-baseline justify-between gap-2">
        <span className="truncate font-serif text-[1.05rem] leading-tight text-ink-900 transition-colors group-hover:text-flame-700">
          {book.name}
        </span>
        {current !== null && (
          <span className="chip chip-flame shrink-0 !px-1.5 !py-0 text-[10px]" title="Where you were reading">
            ch {current}
          </span>
        )}
      </span>
      <span className="tabular mt-0.5 text-[11px] text-ink-500">
        {book.chapters} {book.chapters === 1 ? "chapter" : "chapters"}
        {readCount > 0 && <span className="text-flame-700"> · {readCount} read</span>}
      </span>
      {readCount > 0 && (
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-ink-100">
          <span className="block h-full bg-flame-500" style={{ width: `${pct}%` }} />
        </span>
      )}
    </Link>
  );
}
