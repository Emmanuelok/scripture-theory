"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { canon, type BookMeta } from "@/data/bible/canon";
import { GENRES, booksIn, genreOf, testamentName, type Genre } from "@/components/bible/books";
import { gridKeyNav } from "@/components/bible/grid-nav";
import { Icon } from "@/components/bible/icons";
import BookPane from "@/components/bible/BookPane";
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
  const [byReading, setByReading] = useState(false);
  const chaptersRead = mounted ? Object.values(read).reduce((n, c) => n + (c?.length ?? 0), 0) : 0;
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
      byReading={byReading}
    />
  );

  const grid = "book-wall";
  const groups = q ? [] : GENRES.filter((g) => booksIn(g).some(inScope));

  return (
    <div className="nave book-room" data-theme="dark">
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
            className="input !!py-3 !pl-11 !pr-11 text-[16px]"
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

      <button type="button" aria-pressed={byReading} onClick={() => setByReading((v) => !v)} className={`chip mt-4 h-10 !px-4 !text-[13px] ${byReading ? "chip-active" : ""}`}>
        Light the windows by what I have read
        {chaptersRead > 0 && <span className="tabular opacity-70">{chaptersRead}</span>}
      </button>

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
            <span className={`tabular text-[13px] ${scope === s ? "opacity-70" : "text-ink-400"}`}>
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
            <span aria-hidden className="h-2.5 w-2.5" style={{ background: g.color }} />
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
          <div className="space-y-10">
            {groups.map((g, i) => {
              const books = booksIn(g).filter(inScope);
              const firstOfTestament = i === 0 || groups[i - 1].testament !== g.testament;
              return (
                <div key={g.id}>
                  {firstOfTestament && scope === "all" && !genre && (
                    <div className="mb-4 flex items-center gap-3">
                      <h3 className="font-display text-3xl text-white md:text-4xl">{testamentName(g.testament)}</h3>
                      <span aria-hidden className="hairline flex-1" />
                      <span className="tabular text-xs text-ink-500">{g.testament === "OT" ? 39 : 27} books</span>
                    </div>
                  )}
                  <div className="mb-3 flex items-center gap-2.5 text-[15px] font-medium text-white/85">
                    <span aria-hidden className="h-3 w-3" style={{ background: g.color }} />
                    {g.name}
                    <span className="tabular font-normal text-white/60">
                      {books.length} {books.length === 1 ? "book" : "books"}, {books.reduce((n, b) => n + b.chapters, 0)} chapters
                    </span>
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
  byReading,
}: {
  book: BookMeta;
  readCount: number;
  /** The chapter last open on this device, when it was in this book. */
  current: number | null;
  /** Light the window by what has been read, not all at once. */
  byReading: boolean;
}) {
  const share = Math.min(1, readCount / book.chapters);
  return (
    <Link href={`/bible/${book.id}`} data-cell className="book-window group">
      <BookPane book={book.id} lit={byReading ? share : 1} />
      <span className="mt-2 block text-center text-sm font-medium leading-tight text-white group-hover:text-[rgb(var(--gold))]">{book.name}</span>
      <span className="tabular block text-center text-[12px] leading-snug text-white/65">
        {current !== null ? `at chapter ${current}` : readCount > 0 ? `${readCount} of ${book.chapters} read` : `${book.chapters} ${book.chapters === 1 ? "chapter" : "chapters"}`}
      </span>
    </Link>
  );
}
