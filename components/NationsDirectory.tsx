"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import NationFlag from "@/components/NationFlag";
import { Glyph } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import { Segmented } from "@/components/practice/parts";
import { useDevicePref } from "@/components/practice/useDevicePref";

export type DirectoryNation = { iso: string; name: string; native?: string; region: string };

/* The last region chosen is remembered on this device only. */
const REGION_KEY = "scripture-theory-nations-region";

/** Ignore case and accents, so "cote" finds Côte d'Ivoire. */
function fold(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/**
 * Every nation on the rotation — search by name as you type, or narrow
 * to one region. Each links to that nation's own prayer page.
 */
export default function NationsDirectory({
  items,
  regions,
  todayIso,
}: {
  items: DirectoryNation[];
  regions: { id: string; label: string }[];
  todayIso: string;
}) {
  const [query, setQuery] = useState("");
  const allowed = useMemo(() => ["all", ...regions.map((r) => r.id)], [regions]);
  const [region, setRegion] = useDevicePref<string>(REGION_KEY, "all", allowed);
  const listRef = useRef<HTMLDivElement>(null);

  const q = fold(query.trim());
  const matches = useMemo(
    () =>
      items.filter((n) => {
        if (region !== "all" && n.region !== region) return false;
        if (!q) return true;
        return fold(n.name).includes(q) || fold(n.native ?? "").includes(q) || n.iso.toLowerCase() === q;
      }),
    [items, region, q],
  );

  const counts = useMemo(() => {
    const by: Record<string, number> = {};
    for (const n of items) by[n.region] = (by[n.region] ?? 0) + 1;
    return by;
  }, [items]);

  const groups = regions
    .map((r) => ({ ...r, nations: matches.filter((n) => n.region === r.id) }))
    .filter((g) => g.nations.length > 0);

  const filtering = q.length > 0 || region !== "all";
  const firstResult = () => listRef.current?.querySelector<HTMLAnchorElement>("a[href]") ?? null;

  function clear() {
    setQuery("");
    setRegion("all");
  }

  return (
    <div>
      <div className="relative max-w-xl">
        <Glyph
          id="search"
          size={17}
          strokeWidth={1.8}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400"
        />
        <label htmlFor="nation-search" className="sr-only">
          Search nations
        </label>
        <input
          id="nation-search"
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
          placeholder="Search by name, e.g. Nigeria or Japan…"
          autoComplete="off"
          enterKeyHint="search"
          className="input !rounded-full !py-3 !pl-11 !pr-11 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink-500 hover:bg-ink-100 hover:text-ink-900"
          >
            ✕
          </button>
        )}
      </div>

      <Segmented<string>
        className="mt-4"
        label="Region"
        value={region}
        onChange={setRegion}
        items={[
          { id: "all", label: "All regions", count: items.length },
          ...regions.map((r) => ({ id: r.id, label: r.label, count: counts[r.id] ?? 0 })),
        ]}
      />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="text-sm text-ink-500" role="status" aria-live="polite">
          {filtering ? (
            <>
              <span className="tabular font-medium text-ink-900">{matches.length}</span> of {items.length} nations
              {region !== "all" && <> · {regions.find((r) => r.id === region)?.label}</>}
              {q && <> · “{query.trim()}”</>}
            </>
          ) : (
            <>
              <span className="tabular font-medium text-ink-900">{items.length}</span> nations, in{" "}
              {regions.length} regions
            </>
          )}
        </p>
        {filtering && (
          <button type="button" onClick={clear} className="btn btn-ghost btn-sm -mr-3 text-flame-700">
            Clear filters
          </button>
        )}
      </div>

      <div ref={listRef} className="mt-4">
        {matches.length === 0 ? (
          <EmptyState
            glyph="globe"
            title="No nation matches."
            action={
              <button type="button" onClick={clear} className="btn btn-outline">
                Show all nations
              </button>
            }
          >
            Check the spelling, or look in another region.
          </EmptyState>
        ) : (
          <div className="space-y-8">
            {groups.map((g) => (
              <section key={g.id} aria-label={g.label}>
                <h3 className="flex items-baseline gap-2 font-serif text-xl text-ink-900">
                  {g.label}
                  <span className="tabular font-sans text-xs text-ink-500">{g.nations.length}</span>
                </h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {g.nations.map((n) => {
                    const today = n.iso === todayIso;
                    return (
                      <li key={n.iso}>
                        <Link
                          href={`/pray/nations/${n.iso.toLowerCase()}`}
                          aria-current={today ? "date" : undefined}
                          className={`group flex min-h-[60px] items-center gap-3 rounded-2xl border p-2.5 pr-3 transition-colors hover:border-flame-500 ${
                            today ? "border-flame-500 bg-flame-50" : "border-ink-200 bg-card"
                          }`}
                        >
                          <NationFlag
                            iso={n.iso}
                            alt=""
                            width={160}
                            className="h-9 w-[3.25rem] shrink-0 rounded-md border border-ink-200"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="line-clamp-2 text-[15px] font-medium leading-snug text-ink-900 group-hover:text-flame-700">
                              {n.name}
                            </span>
                            {n.native && n.native !== n.name && (
                              <span className="block truncate text-xs text-ink-500">{n.native}</span>
                            )}
                          </span>
                          {today && (
                            <span className="shrink-0 rounded-full bg-flame-600 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[rgb(var(--on-flame))]">
                              Today
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
