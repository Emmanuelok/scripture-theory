"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/kit";
import MiniFigure from "@/components/library/MiniFigure";
import SearchField from "@/components/library/SearchField";
import { Highlight, matchesQuery } from "@/components/library/Highlight";
import { ArrowIcon } from "@/components/library/icons";
import {
  FIGURES,
  FIGURE_GROUPS,
  FIGURE_GROUP_NOTES,
  figureGroupSlug,
  type FigureGroup,
} from "@/components/library/figures";

/** The gallery of every diagram on the platform: instant filter, group chips, sketched tiles. */
export default function FiguresGallery() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<FigureGroup | "all">("all");

  const matched = useMemo(
    () => FIGURES.filter((f) => matchesQuery(`${f.title} ${f.blurb} ${f.group}`, query)),
    [query],
  );
  const shown = group === "all" ? matched : matched.filter((f) => f.group === group);
  const filtering = query.trim() !== "" || group !== "all";

  return (
    <div>
      <div className="sticky top-[var(--header-h)] z-20 -mx-5 border-y border-ink-200/70 bg-ink-50 px-5 py-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchField
            id="figure-search"
            label="Filter the diagrams"
            placeholder="trinity, timeline, prayer…"
            value={query}
            onChange={setQuery}
            count={filtering ? `${shown.length} of ${FIGURES.length}` : `${FIGURES.length} figures`}
            className="w-full lg:w-80 lg:shrink-0"
          />
          <div
            role="group"
            aria-label="Filter by group"
            className="mask-fade-r -mx-5 flex gap-2 overflow-x-auto px-5 scrollbar-none lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:[mask-image:none] lg:[-webkit-mask-image:none]"
          >
            {(["all", ...FIGURE_GROUPS] as const).map((g) => {
              const n = g === "all" ? matched.length : matched.filter((f) => f.group === g).length;
              const on = group === g;
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setGroup(g)}
                  className={`chip min-h-[2.5rem] shrink-0 ${on ? "chip-active" : ""}`}
                >
                  {g === "all" ? "All" : g}
                  <span className="tabular font-normal">{n}</span>
                </button>
              );
            })}
            <span aria-hidden className="w-4 shrink-0 lg:hidden" />
          </div>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            glyph="eye"
            title="No diagram matches that."
            action={
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setQuery("");
                  setGroup("all");
                }}
              >
                Show all {FIGURES.length}
              </button>
            }
          >
            Try a broader word, such as a doctrine, a book or a practice.
          </EmptyState>
        </div>
      ) : (
        <div className="mt-10 space-y-16">
          {FIGURE_GROUPS.map((g) => {
            const items = shown.filter((f) => f.group === g);
            if (items.length === 0) return null;
            const slug = figureGroupSlug(g);
            return (
              <section
                key={g}
                id={slug}
                aria-labelledby={`${slug}-h`}
                className="scroll-mt-[calc(var(--header-h)+5.5rem)]"
              >
                <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1 border-b border-ink-200 pb-3">
                  <div>
                    <h2 id={`${slug}-h`} className="font-serif text-3xl text-ink-900">
                      {g}
                    </h2>
                    <p className="mt-1 text-sm text-ink-600">{FIGURE_GROUP_NOTES[g]}</p>
                  </div>
                  <span className="eyebrow">
                    {items.length} {items.length === 1 ? "figure" : "figures"}
                  </span>
                </div>
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((f) => (
                    <li key={f.title}>
                      <Link
                        href={f.href}
                        className="card card-hover group flex h-full flex-col overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame-500"
                      >
                        <div className="surface-night relative grid h-32 place-items-center overflow-hidden border-b">
                          <span aria-hidden className="night-wash" />
                          <MiniFigure
                            id={f.sketch}
                            className="relative h-20 w-auto text-white/70 transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                          />
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                          <h3 className="font-serif text-xl leading-snug text-ink-900 transition-colors group-hover:text-flame-700">
                            <Highlight text={f.title} query={query} />
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-ink-700">
                            <Highlight text={f.blurb} query={query} />
                          </p>
                          <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-ink-500">
                            <span className="truncate">Opens on {f.href.split("#")[0]}</span>
                            <ArrowIcon
                              size={14}
                              className="shrink-0 text-flame-700 transition-transform group-hover:translate-x-0.5"
                            />
                          </div>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
