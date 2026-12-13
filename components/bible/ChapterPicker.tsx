"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { getBook, type BookMeta } from "@/data/bible/canon";
import { GENRES, booksIn, genreOf, testamentName } from "@/components/bible/books";
import { gridKeyNav } from "@/components/bible/grid-nav";
import { Icon } from "@/components/bible/icons";
import { Glyph } from "@/components/ui/Glyph";
import { matchBooks, resolveReference, type ReadMap } from "@/lib/bible-reading";
import { lockScroll } from "@/lib/shell";

/* ──────────────────────────────────────────────────────────────────
   ChapterPicker — "take me to…".

   A bottom sheet on phones, a popover hung under its trigger on wider
   screens. Two panes: the chapters of one book, and the 66 books. The
   box at the top filters books as you type and understands references
   ("rom 8", "ps 23", "john 3:16") — Enter goes there.
────────────────────────────────────────────────────────────────── */

type Anchor = { left: number; bottom: number } | null;

export default function ChapterPicker({
  open,
  onClose,
  bookId,
  chapter,
  read,
  anchor = null,
}: {
  open: boolean;
  onClose: () => void;
  /** The book the reader is in — its chapters are shown first. */
  bookId: string;
  chapter?: number;
  read: ReadMap;
  /** Viewport position to hang the desktop popover from. */
  anchor?: Anchor;
}) {
  const router = useRouter();
  const [view, setView] = useState<"chapters" | "books">("chapters");
  const [picked, setPicked] = useState(bookId);
  const [query, setQuery] = useState("");
  const [testament, setTestament] = useState<"all" | "OT" | "NT">("all");
  const [desktop, setDesktop] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Fresh state every time it opens; lock the page; give focus back on close.
  useEffect(() => {
    if (!open) return;
    setView("chapters");
    setPicked(bookId);
    setQuery("");
    setTestament("all");
    const wide = window.matchMedia("(min-width: 768px)").matches;
    setDesktop(wide);
    const before = document.activeElement as HTMLElement | null;
    const unlock = lockScroll();
    // Typing straight away is natural with a keyboard; on touch an
    // auto-focused field would throw the on-screen keyboard over the sheet.
    const fine = window.matchMedia("(pointer: fine)").matches;
    const t = window.setTimeout(() => {
      if (fine) inputRef.current?.focus();
      else dialogRef.current?.focus();
    }, 30);
    return () => {
      window.clearTimeout(t);
      unlock();
      before?.focus?.({ preventScroll: true });
    };
  }, [open, bookId]);

  // Bring the current chapter into view inside long books (Psalms…).
  useEffect(() => {
    if (!open || view !== "chapters") return;
    const t = window.setTimeout(() => {
      bodyRef.current
        ?.querySelector<HTMLElement>('[aria-current="page"]')
        ?.scrollIntoView({ block: "center" });
    }, 60);
    return () => window.clearTimeout(t);
  }, [open, view, picked]);

  const book = getBook(picked) ?? getBook(bookId);
  const q = query.trim();
  const resolved = useMemo(() => (q ? resolveReference(q) : null), [q]);
  const matches = useMemo(() => (q ? matchBooks(q.replace(/[\d:.,\s-]+$/, "")) : []), [q]);

  if (!open || !book) return null;

  function go(href: string) {
    onClose();
    router.push(href);
  }

  function chooseBook(b: BookMeta) {
    if (b.chapters === 1) {
      go(`/bible/${b.id}/1`);
      return;
    }
    setPicked(b.id);
    setQuery("");
    setView("chapters");
    bodyRef.current?.scrollTo({ top: 0 });
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    // Keep focus inside the dialog.
    const focusables = Array.from(
      dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
      ) ?? [],
    ).filter((el) => el.offsetParent !== null);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function onInputKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (resolved && resolved.chapter !== undefined) go(resolved.href);
      else if (matches[0]) chooseBook(matches[0]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      bodyRef.current?.querySelector<HTMLElement>("[data-cell]")?.focus();
    }
  }

  const width = 480;
  const style =
    desktop && typeof window !== "undefined"
      ? {
          left: Math.max(16, Math.min((anchor?.left ?? (window.innerWidth - width) / 2), window.innerWidth - width - 16)),
          top: Math.max(72, Math.min(anchor?.bottom ?? 120, window.innerHeight - 420)) + 8,
          width,
        }
      : undefined;

  const readHere = read[book.id] ?? [];
  const chapters = Array.from({ length: book.chapters }, (_, i) => i + 1);
  const genre = genreOf(book);

  return (
    <div className="fixed inset-0 z-[60]" role="presentation">
      <div
        aria-hidden
        className="absolute inset-0 animate-fade-in bg-night/55 backdrop-blur-[2px] md:bg-night/30 md:backdrop-blur-none"
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Go to a book or chapter"
        tabIndex={-1}
        onKeyDown={onKeyDown}
        style={style}
        className={[
          "absolute flex flex-col border border-ink-200 bg-card outline-none",
          "bottom-0 left-0 right-0 max-h-[86dvh] animate-sheet-up rounded-t-[1.75rem] pb-safe shadow-sheet",
          "md:bottom-auto md:right-auto md:max-h-[min(34rem,calc(100dvh-9rem))] md:animate-scale-in md:rounded-3xl md:pb-0 md:shadow-lift",
        ].join(" ")}
      >
        <span aria-hidden className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-ink-200 md:hidden" />

        {/* Search + close */}
        <div className="flex items-center gap-2 px-4 pb-3 pt-3 md:px-5 md:pt-4">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Book or reference</span>
            <Glyph
              id="search"
              size={17}
              strokeWidth={1.8}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim()) setView("books");
              }}
              onKeyDown={onInputKey}
              placeholder="Book or reference — rom 8, ps 23…"
              className="input !rounded-full !py-2.5 !pl-10 text-[15px]"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="go"
            />
          </label>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-500 hover:bg-ink-100 hover:text-ink-900"
          >
            <Icon id="close" />
          </button>
        </div>

        {/* Pane switch */}
        {!q && (
          <div className="px-4 pb-3 md:px-5" role="tablist" aria-label="Pick by">
            <div className="grid grid-cols-2 rounded-full border border-ink-200 bg-card-subtle p-1">
              {(["chapters", "books"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={view === v}
                  onClick={() => setView(v)}
                  className={[
                    "h-9 truncate rounded-full px-3 text-sm transition-colors",
                    view === v ? "bg-ink-900 font-medium text-ink-50" : "text-ink-600 hover:text-ink-900",
                  ].join(" ")}
                >
                  {v === "chapters" ? book.name : "All books"}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-5 md:px-5">
          {q ? (
            /* ── Typed something: a reference, or matching books ── */
            <div>
              {resolved && resolved.chapter !== undefined && (
                <button
                  type="button"
                  data-cell
                  onClick={() => go(resolved.href)}
                  className="mb-3 flex w-full items-center gap-3 rounded-2xl border border-flame-300 bg-flame-50 px-4 py-3 text-left hover:border-flame-500"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-flame-600 text-[rgb(var(--on-flame))]">
                    <Icon id="arrow-right" size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif text-lg leading-tight text-ink-900">
                      Go to {resolved.label}
                    </span>
                    <span className="block text-xs text-ink-600">
                      {resolved.verse !== undefined ? "Open the verse" : "Open the chapter"} · press Enter
                    </span>
                  </span>
                </button>
              )}
              {matches.length > 0 ? (
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3" onKeyDown={gridKeyNav}>
                  {matches.slice(0, 18).map((b) => (
                    <BookButton key={b.id} book={b} current={b.id === bookId} onClick={() => chooseBook(b)} />
                  ))}
                </div>
              ) : (
                !resolved && (
                  <p className="px-1 py-8 text-center text-sm text-ink-500">
                    No book matches &ldquo;{q}&rdquo;. Try the first few letters, such as &ldquo;rom&rdquo;,
                    &ldquo;1 cor&rdquo; or &ldquo;ps&rdquo;.
                  </p>
                )
              )}
            </div>
          ) : view === "chapters" ? (
            /* ── Chapters of one book ── */
            <div role="tabpanel" aria-label={`Chapters of ${book.name}`}>
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <div className="min-w-0 text-xs text-ink-500">
                  {testamentName(book.testament)} · {genre.name} ·{" "}
                  <span className="tabular">
                    {book.chapters} chapter{book.chapters === 1 ? "" : "s"}
                  </span>
                </div>
                <Link
                  href={`/bible/${book.id}`}
                  onClick={onClose}
                  className="shrink-0 text-xs font-medium text-flame-700 hover:underline"
                >
                  About {book.name} →
                </Link>
              </div>
              <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8" onKeyDown={gridKeyNav}>
                {chapters.map((c) => {
                  const current = book.id === bookId && c === chapter;
                  const done = readHere.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      data-cell
                      aria-current={current ? "page" : undefined}
                      aria-label={`${book.name} ${c}${done ? " (read)" : ""}`}
                      onClick={() => go(`/bible/${book.id}/${c}`)}
                      className={[
                        "tabular relative grid h-11 place-items-center rounded-xl border text-sm transition-colors",
                        current
                          ? "border-flame-600 bg-flame-600 font-semibold text-[rgb(var(--on-flame))]"
                          : done
                            ? "border-flame-300 bg-flame-50 text-flame-700 hover:border-flame-500"
                            : "border-ink-200 bg-card text-ink-800 hover:border-flame-500 hover:text-flame-700",
                      ].join(" ")}
                    >
                      {c}
                      {done && !current && (
                        <span aria-hidden className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-flame-500" />
                      )}
                    </button>
                  );
                })}
              </div>
              {readHere.length > 0 && (
                <p className="mt-3 flex items-center gap-1.5 text-[11px] text-ink-500">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-flame-500" />
                  Marked as read on this device
                </p>
              )}
            </div>
          ) : (
            /* ── All 66 books ── */
            <div role="tabpanel" aria-label="All books">
              <div className="mb-3 flex gap-1.5">
                {(["all", "OT", "NT"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={testament === t}
                    onClick={() => setTestament(t)}
                    className={`chip h-9 ${testament === t ? "chip-active" : ""}`}
                  >
                    {t === "all" ? "All 66" : testamentName(t)}
                  </button>
                ))}
              </div>
              <div className="space-y-4">
                {GENRES.filter((g) => testament === "all" || g.testament === testament).map((g) => (
                  <div key={g.id}>
                    <div className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-ink-500">
                      {g.name}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3" onKeyDown={gridKeyNav}>
                      {booksIn(g).map((b) => (
                        <BookButton key={b.id} book={b} current={b.id === bookId} onClick={() => chooseBook(b)} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function BookButton({
  book,
  current,
  onClick,
}: {
  book: BookMeta;
  current: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      data-cell
      onClick={onClick}
      aria-current={current ? "true" : undefined}
      className={[
        "flex h-11 min-w-0 items-center justify-between gap-2 rounded-xl border px-3 text-left text-sm transition-colors",
        current
          ? "border-flame-500 bg-flame-50 text-flame-700"
          : "border-ink-200 bg-card text-ink-800 hover:border-flame-500 hover:text-flame-700",
      ].join(" ")}
    >
      <span className="truncate">{book.name}</span>
      <span className="tabular shrink-0 text-[11px] text-ink-400">{book.chapters}</span>
    </button>
  );
}
