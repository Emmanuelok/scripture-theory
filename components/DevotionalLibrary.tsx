"use client";

import { nested } from "@/lib/quote";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Glyph } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import { Segmented } from "@/components/practice/parts";
import { Pane } from "@/components/ui/Glass";
import { hang } from "@/lib/pictures";
import { todaysDevotional } from "@/data/devotional";
import { slugifyDevotional } from "@/lib/devotional-slug";
import { useReaderDay } from "@/lib/useToday";

export type LibraryMeditation = {
  slug: string;
  title: string;
  reference: string;
  verseText: string;
  body: string;
  /** Which part of the Bible the anchor verse comes from. */
  group: string;
};

/**
 * The whole devotional library — search as you type, or narrow it to one
 * part of the Bible. Today's meditation is marked wherever it appears.
 */
export default function DevotionalLibrary({
  items,
  groups,
  made,
}: {
  items: LibraryMeditation[];
  groups: { id: string; label: string }[];
  /** The day our server made the page. */
  made: string;
}) {
  const today = useReaderDay(made);
  const todaySlug = slugifyDevotional(todaysDevotional(today).title);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const listRef = useRef<HTMLUListElement>(null);

  const q = query.trim().toLowerCase();
  const matches = useMemo(
    () =>
      items.filter((d) => {
        if (group !== "all" && d.group !== group) return false;
        if (!q) return true;
        return [d.title, d.reference, d.verseText, d.body].some((s) => s.toLowerCase().includes(q));
      }),
    [items, group, q],
  );

  // Each meditation keeps its own window, however the list is filtered.
  const glassOf = useMemo(() => {
    const names = hang(items);
    return new Map(items.map((d, i) => [d.slug, names[i]]));
  }, [items]);

  const filtering = q.length > 0 || group !== "all";
  const firstResult = () => listRef.current?.querySelector<HTMLAnchorElement>("a[href]") ?? null;

  function clear() {
    setQuery("");
    setGroup("all");
  }

  return (
    <div>
      <div className="flex flex-col gap-3">
        <div className="relative w-full max-w-md">
          <Glyph
            id="search"
            size={16}
            strokeWidth={1.8}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
          />
          <label htmlFor="devotional-search" className="sr-only">
            Search the meditations
          </label>
          <input
            id="devotional-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.preventDefault();
                setQuery("");
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                firstResult()?.focus();
              } else if (e.key === "Enter") {
                firstResult()?.click();
              }
            }}
            placeholder="Search: rest, Psalm 23, shepherd…"
            autoComplete="off"
            enterKeyHint="search"
            className="input !!py-2.5 !pl-10 !pr-10 text-sm [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink-500 hover:bg-ink-100 hover:text-ink-900"
            >
              ✕
            </button>
          )}
        </div>
        <Segmented<string>
          label="Part of the Bible"
          value={group}
          onChange={setGroup}
          items={[
            { id: "all", label: "All", count: items.length },
            ...groups.map((g) => ({
              id: g.id,
              label: g.label,
              count: items.filter((d) => d.group === g.id).length,
            })),
          ]}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="text-sm text-ink-500" role="status" aria-live="polite">
          {filtering ? (
            <>
              <span className="tabular font-medium text-ink-900">{matches.length}</span> of {items.length}{" "}
              meditations
              {group !== "all" && <> · {groups.find((g) => g.id === group)?.label}</>}
              {q && <> · “{query.trim()}”</>}
            </>
          ) : (
            <>
              <span className="tabular font-medium text-ink-900">{items.length}</span> meditations
            </>
          )}
        </p>
        {filtering && (
          <button type="button" onClick={clear} className="btn btn-ghost btn-sm -mr-3 text-flame-700">
            Clear filters
          </button>
        )}
      </div>

      {matches.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            glyph="open-book"
            title="No meditation matches."
            action={
              <button type="button" onClick={clear} className="btn btn-outline">
                Show the whole library
              </button>
            }
          >
            Try another word, a book of the Bible, or a different part of Scripture.
          </EmptyState>
        </div>
      ) : (
        <ul ref={listRef} className="mt-4 grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {matches.map((d) => {
            const isToday = d.slug === todaySlug;
            return (
              <li key={d.slug}>
                <Link
                  href={`/devotional/${d.slug}`}
                  aria-current={isToday ? "date" : undefined}
                  className={`card card-hover group flex h-full flex-col ${
                    isToday ? "!border-flame-500 !bg-flame-50" : ""
                  }`}
                >
                  <Pane name={glassOf.get(d.slug) ?? "devotional"} className="aspect-[16/8]" />
                  <div className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate text-sm font-medium text-flame-700">
                      {d.reference}
                    </span>
                    {isToday && (
                      <span className="shrink-0 bg-flame-600 px-2 py-0.5 text-sm font-medium text-[rgb(var(--on-flame))]">
                        Today
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl leading-tight text-ink-900 transition-colors group-hover:text-flame-700">
                    {d.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 font-serif text-[1.05rem] italic leading-relaxed text-ink-700">
                    &ldquo;{nested(d.verseText)}&rdquo;
                  </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
