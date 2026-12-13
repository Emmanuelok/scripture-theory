"use client";

import { useMemo, useState } from "react";
import { Glyph } from "@/components/ui/Glyph";

type JumpBook = { id: string; name: string; division: string };

function fold(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * Type a book, land on its portrait. The portraits live inside folded
 * division sections, so this pairs with OpenOnHash, which unfolds the right
 * one when the hash changes.
 */
export default function BookJump({ books }: { books: JumpBook[] }) {
  const [q, setQ] = useState("");

  const matches = useMemo(() => {
    const needle = fold(q);
    if (!needle) return [];
    const starts = books.filter((b) => fold(b.name).startsWith(needle));
    const rest = books.filter(
      (b) => !fold(b.name).startsWith(needle) && fold(b.name).includes(needle),
    );
    return [...starts, ...rest].slice(0, 8);
  }, [q, books]);

  function go(id: string) {
    // Assigning the same hash twice fires no hashchange, so clear it first.
    if (window.location.hash === `#${id}`) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.location.hash = id;
  }

  return (
    <form
      role="search"
      className="mt-4 border-t border-ink-200 pt-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (matches[0]) go(matches[0].id);
      }}
    >
      <label htmlFor="jesus-book-jump" className="eyebrow">
        Or go straight to a book
      </label>
      <div className="relative mt-2 max-w-sm">
        <Glyph
          id="search"
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
        />
        <input
          id="jesus-book-jump"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ruth, Isaiah, Hebrews…"
          autoComplete="off"
          spellCheck={false}
          className="input w-full pl-10"
        />
      </div>
      <div className="mt-3 min-h-[2.25rem]" aria-live="polite">
        {q.trim() && matches.length === 0 && (
          <p className="text-sm text-ink-500">No book by that name.</p>
        )}
        {matches.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {matches.map((b, i) => (
              <li key={b.id}>
                <a
                  href={`#${b.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(b.id);
                  }}
                  className={`chip ${i === 0 ? "chip-flame" : ""}`}
                >
                  {b.name}
                  <span className="text-ink-400">· {b.division}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </form>
  );
}
