"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import { Segmented } from "@/components/practice/parts";
import { useDevicePref, useLocalHour } from "@/components/practice/useDevicePref";

/* ──────────────────────────────────────────────────────────────────
   PracticesHub — the directory of practices.

   One suggestion for this hour, then every practice: searchable as you
   type, filterable by kind, with the last filter remembered on this
   device.
────────────────────────────────────────────────────────────────── */

type Practice = {
  href: string;
  eyebrow: string;
  title: string;
  sub: string;
  category: CategoryId;
  glyph: GlyphId;
};

type CategoryId = "prayer" | "rhythms" | "household" | "worship" | "formation" | "world";
type Filter = "all" | CategoryId;

const CATEGORIES: { id: CategoryId; label: string; short: string; tagline: string }[] = [
  { id: "prayer", label: "Prayer & listening", short: "Prayer", tagline: "How we speak to Him and how we hear Him." },
  { id: "rhythms", label: "Rhythms of life", short: "Rhythms", tagline: "Regular habits of rest, fasting, and discipline that give your life its shape." },
  { id: "household", label: "Household", short: "Household", tagline: "Your home is the first congregation." },
  { id: "worship", label: "Worship & Word", short: "Worship & Word", tagline: "Practices around Scripture, the Lord's table, and song." },
  { id: "formation", label: "Formation & discernment", short: "Formation", tagline: "How He shapes you and shows you the way." },
  { id: "world", label: "The wider Church", short: "Wider Church", tagline: "Remember the prisoners and pray for the nations." },
];

const FILTERS: readonly Filter[] = ["all", ...CATEGORIES.map((c) => c.id)];
const FILTER_KEY = "scripture-theory-practices-filter";

const PRACTICES: Practice[] = [
  { href: "/secret-place", eyebrow: "Matthew 6:6", title: "The Secret Place", sub: "A private journal for your prayers, gratitudes, and confessions, kept only on this device.", category: "prayer", glyph: "door" },
  { href: "/hours", eyebrow: "Psalm 119:164", title: "The Daily Office", sub: "Four short prayer offices for morning, midday, evening, and night. Each takes five minutes and follows an ancient pattern built from Scripture.", category: "prayer", glyph: "hours" },
  { href: "/listen", eyebrow: "Hearing God", title: "Listening prayer", sub: "Seven steps with Scripture, silence, and a journal for testing what you hear, as you learn His voice over a lifetime.", category: "prayer", glyph: "ear" },
  { href: "/examen", eyebrow: "Five minutes", title: "Daily Examen", sub: "End the day with Him: thanksgiving, encounter, repentance, longing for tomorrow.", category: "prayer", glyph: "examen" },
  { href: "/lament", eyebrow: "The Psalms", title: "Lament", sub: "Five movements for grief, anger, and unanswered prayer: turn, complaint, ask, trust, and vow.", category: "prayer", glyph: "lament" },
  { href: "/forgive", eyebrow: "Seventy times seven", title: "Forgiveness walk", sub: "A pastoral, scriptural release, whether for someone else, for yourself, or before God.", category: "prayer", glyph: "forgive" },
  { href: "/heal", eyebrow: "James 5", title: "Healing prayer", sub: "Pray for the sick with confession, anointing, and the prayer of faith, and keep a private journal as you go.", category: "prayer", glyph: "heal" },

  { href: "/rule", eyebrow: "John 15", title: "Rule of Life", sub: "Daily, weekly, and monthly disciplines you choose and keep, like a trellis for the vine.", category: "rhythms", glyph: "rule" },
  { href: "/sabbath", eyebrow: "Exodus 20:8", title: "Sabbath planner", sub: "Plan a Sabbath you can actually keep: when it is, what you'll stop, and what you'll do instead.", category: "rhythms", glyph: "sabbath" },
  { href: "/fast", eyebrow: "Matthew 6:16", title: "Fasting", sub: "A biblical guide and private tracker for full, partial, Daniel, sundown, media, and custom fasts.", category: "rhythms", glyph: "fast" },

  { href: "/family", eyebrow: "Deuteronomy 6:7", title: "Family altar", sub: "Ten minutes of household worship for littles, kids, youth, and adults, with a different theme each day.", category: "household", glyph: "altar" },
  { href: "/marriage", eyebrow: "Ephesians 5:32", title: "Marriage rhythm", sub: "Seven daily prayer themes for your spouse, including words, repentance, joy, sabbath, and worship.", category: "household", glyph: "rings" },
  { href: "/parenting", eyebrow: "Psalm 78:4", title: "Parenting rhythm", sub: "Pray for your children by name through seven daily themes, with each child on your prayer list.", category: "household", glyph: "tree" },

  { href: "/communion", eyebrow: "1 Corinthians 11", title: "The Lord's Supper at home", sub: "A reverent, non-denominational liturgy for sickness, isolation, persecution, or family worship.", category: "worship", glyph: "bread" },
  { href: "/hymns", eyebrow: "Ephesians 5:19", title: "The hymns", sub: "Twenty-one public-domain hymns the global church has sung for centuries.", category: "worship", glyph: "harp" },
  { href: "/sermons", eyebrow: "Acts 17:11", title: "Sermon notes", sub: "Take notes on what your pastor preaches: the passage, big idea, outline, application, and prayer.", category: "worship", glyph: "scroll" },
  { href: "/memory", eyebrow: "Psalm 119:11", title: "Scripture memory", sub: "Read a verse, then work through first letters and blanks until you can recite it. Hide the Word in your heart.", category: "worship", glyph: "memory" },
  { href: "/catechism", eyebrow: "1563 · 52 weeks", title: "Heidelberg Catechism", sub: "129 questions and answers on your only comfort in life and in death, one Lord's Day each week.", category: "worship", glyph: "catechism" },

  { href: "/gifts", eyebrow: "1 Corinthians 12", title: "Spiritual gifts", sub: "Discern how the Spirit has gifted you to serve the body, with forty statements covering twenty gifts.", category: "formation", glyph: "dove" },
  { href: "/fruit", eyebrow: "Galatians 5:22-23", title: "Fruit of the Spirit check", sub: "A periodic, honest check on your growth in love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control.", category: "formation", glyph: "fruit" },
  { href: "/calling", eyebrow: "1 Thess 5:24", title: "Calling discernment", sub: "A seven-step walk through vocation and life direction: love, wiring, world, Word, wise, yes, next.", category: "formation", glyph: "compass" },
  { href: "/apologetics", eyebrow: "1 Peter 3:15", title: "Apologetics", sub: "Pastoral, honest answers to the hardest questions about God, the Bible, Jesus, suffering, science, and religion.", category: "formation", glyph: "shield" },

  { href: "/persecuted", eyebrow: "Hebrews 13:3", title: "The persecuted Church", sub: "Pray for twelve nations, one each month, with specific prayer points, and remember the prisoners.", category: "world", glyph: "chain" },
];

function pickFeatured(hour: number): Practice {
  // A pastoral, time-aware nudge.
  if (hour >= 4 && hour < 11) return PRACTICES.find((p) => p.href === "/hours")!;        // morning
  if (hour >= 11 && hour < 14) return PRACTICES.find((p) => p.href === "/secret-place")!; // midday
  if (hour >= 14 && hour < 19) return PRACTICES.find((p) => p.href === "/listen")!;      // afternoon
  if (hour >= 19 && hour < 23) return PRACTICES.find((p) => p.href === "/examen")!;      // evening
  return PRACTICES.find((p) => p.href === "/lament")!;                                    // late night
}

function timeBand(hour: number) {
  if (hour < 11) return "Morning";
  if (hour < 14) return "Midday";
  if (hour < 19) return "Afternoon";
  if (hour < 23) return "Evening";
  return "Late night";
}

export default function PracticesHub() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useDevicePref<Filter>(FILTER_KEY, "all", FILTERS);
  const hour = useLocalHour();
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const q = query.trim().toLowerCase();

  // What the search alone matches — the chips show these counts.
  const matched = useMemo(() => {
    if (!q) return PRACTICES;
    const label = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
    return PRACTICES.filter((p) =>
      [p.title, p.sub, p.eyebrow, label(p.category)].some((s) => s.toLowerCase().includes(q)),
    );
  }, [q]);

  const shown = useMemo(
    () => (filter === "all" ? matched : matched.filter((p) => p.category === filter)),
    [matched, filter],
  );

  const countFor = (id: Filter) =>
    id === "all" ? matched.length : matched.filter((p) => p.category === id).length;

  const filtering = q.length > 0 || filter !== "all";

  function clearAll() {
    setQuery("");
    setFilter("all");
    inputRef.current?.focus();
  }

  function firstResult() {
    return resultsRef.current?.querySelector<HTMLAnchorElement>("a[href]") ?? null;
  }

  return (
    <>
      {/* For this hour */}
      {hour === null ? (
        <div className="skeleton h-64 !rounded-[2rem]" aria-busy="true" />
      ) : (
        <FeaturedCard practice={pickFeatured(hour)} band={timeBand(hour)} />
      )}

      {/* Search + filter — stays within reach while the list scrolls */}
      <div
        className="surface-glass sticky z-20 -mx-5 mt-10 border-y border-ink-200/80 px-5 py-3"
        style={{ top: "var(--header-h)" }}
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative w-full lg:max-w-[15rem]">
            <Glyph
              id="search"
              size={16}
              strokeWidth={1.8}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <label htmlFor="practice-search" className="sr-only">
              Search practices
            </label>
            <input
              ref={inputRef}
              id="practice-search"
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
              placeholder="Search: fasting, lament, sabbath…"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              aria-controls="practice-results"
              className="input !rounded-full !py-2.5 !pl-10 !pr-10 text-sm [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-sm text-ink-500 hover:bg-ink-100 hover:text-ink-900"
              >
                ✕
              </button>
            )}
          </div>

          <Segmented<Filter>
            label="Kind of practice"
            value={filter}
            onChange={setFilter}
            className="lg:flex-1"
            items={[
              { id: "all", label: "All", count: countFor("all") },
              ...CATEGORIES.map((c) => ({ id: c.id as Filter, label: c.short, count: countFor(c.id) })),
            ]}
          />
        </div>
      </div>

      <div className="mt-5 flex min-h-[2rem] flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-500" role="status" aria-live="polite">
          {filtering ? (
            <>
              <span className="tabular font-medium text-ink-900">{shown.length}</span> of {PRACTICES.length}{" "}
              practices
              {filter !== "all" && <> · {CATEGORIES.find((c) => c.id === filter)?.label}</>}
              {q && <> · “{query.trim()}”</>}
            </>
          ) : (
            <>
              <span className="tabular font-medium text-ink-900">{PRACTICES.length}</span> practices, in{" "}
              {CATEGORIES.length} kinds
            </>
          )}
        </p>
        {filtering && (
          <button type="button" onClick={clearAll} className="btn btn-ghost btn-sm -mr-2">
            Clear filters
          </button>
        )}
      </div>

      {/* Results, by kind */}
      <div id="practice-results" ref={resultsRef} className="mt-6 space-y-14">
        {CATEGORIES.map((cat) => {
          const items = shown.filter((p) => p.category === cat.id);
          if (!items.length) return null;
          return (
            <section key={cat.id} aria-labelledby={`cat-${cat.id}`}>
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 border-b border-ink-200 pb-3">
                <h2 id={`cat-${cat.id}`} className="font-serif text-2xl text-ink-900 md:text-3xl">
                  {cat.label}
                  <span className="tabular ml-3 align-middle font-sans text-xs font-normal text-ink-400">
                    {String(items.length).padStart(2, "0")}
                  </span>
                </h2>
                <p className="max-w-md text-sm italic text-ink-500">{cat.tagline}</p>
              </div>

              <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((p) => (
                  <li key={p.href}>
                    <PracticeCard practice={p} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        {shown.length === 0 && (
          <EmptyState
            glyph="search"
            title={q ? <>No practice matches “{query.trim()}”.</> : "Nothing in this kind."}
            action={
              <button type="button" onClick={clearAll} className="btn btn-primary">
                Show all practices
              </button>
            }
          >
            Try fasting, examen, lament…
            {filter !== "all" && matched.length > 0 && (
              <>
                {" "}
                There {matched.length === 1 ? "is 1 match" : `are ${matched.length} matches`} in other kinds.
              </>
            )}
          </EmptyState>
        )}
      </div>
    </>
  );
}

/* ──────────────────────────────────────────────────────────────────
   FeaturedCard — the time-aware suggestion at the top.
────────────────────────────────────────────────────────────────── */

function FeaturedCard({ practice, band }: { practice: Practice; band: string }) {
  return (
    <Link
      href={practice.href}
      className="surface-night group relative block overflow-hidden rounded-[2rem] border p-7 shadow-lift transition-[border-color] duration-300 hover:border-[rgb(var(--gold)/0.6)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/30 md:p-10"
    >
      <span aria-hidden className="night-wash" />
      <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
            For this hour · {band}
          </div>
          <h2 className="mt-3 text-balance font-serif text-4xl leading-[1.08] text-white md:text-5xl">
            Start here: <span className="text-[rgb(var(--gold-bright))]">{practice.title}</span>.
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed text-white/75">{practice.sub}</p>
          <span className="btn btn-primary mt-7">
            Open {practice.title}
            <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">
              →
            </span>
          </span>
        </div>
        <div
          aria-hidden
          className="hidden text-white/15 transition-colors duration-500 group-hover:text-[rgb(var(--gold-bright)/0.45)] md:block"
        >
          <Glyph id={practice.glyph} size={150} strokeWidth={0.9} />
        </div>
      </div>
    </Link>
  );
}

/* ──────────────────────────────────────────────────────────────────
   PracticeCard — one practice in the directory.
────────────────────────────────────────────────────────────────── */

function PracticeCard({ practice }: { practice: Practice }) {
  return (
    <Link
      href={practice.href}
      className="card card-hover group flex h-full flex-col p-5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25 md:p-6"
    >
      <span className="flex items-start justify-between gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-flame-50 text-flame-700 transition-colors duration-300 group-hover:bg-flame-600 group-hover:text-[rgb(var(--on-flame))]">
          <Glyph id={practice.glyph} size={20} strokeWidth={1.6} />
        </span>
        <span className="pt-1 text-right text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">
          {practice.eyebrow}
        </span>
      </span>
      <h3 className="mt-4 font-serif text-xl leading-snug text-ink-900">{practice.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-600">{practice.sub}</p>
      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-400 transition-colors group-hover:text-flame-700">
        Open
        <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">
          →
        </span>
      </span>
    </Link>
  );
}
