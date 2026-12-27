"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { PageHero } from "@/components/ui/Tile";
import { EmptyState, LinkCard, NightPanel, Page, Reveal, ScriptureBand, Section } from "@/components/ui/kit";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import CountUp from "@/components/ui/CountUp";
import { openPalette } from "@/lib/shell";
import { referenceHref } from "@/lib/reference";
import SearchField from "@/components/library/SearchField";
import { Highlight, queryTerms } from "@/components/library/Highlight";
import MiniFigure, { type MiniFigureId } from "@/components/library/MiniFigure";
import { ArrowIcon, LockIcon } from "@/components/library/icons";
import quotations from "@/data/quotes/components-library-LibraryHub.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


/* ──────────────────────────────────────────────────────────────────
   /resources — the Library's front door.

   Four shelves (study tools · seen & drawn · voices · the household)
   and one filter that reaches inside them: type "grace" and you get the
   glossary term, the topic, the hymn and the diagram, each as a deep
   link to the exact entry.
────────────────────────────────────────────────────────────────── */

export type LibraryKind =
  | "Page"
  | "Topic"
  | "Term"
  | "Creed"
  | "Discipline"
  | "Figure"
  | "Hymn"
  | "Preacher"
  | "Story";

export type LibraryEntry = {
  kind: LibraryKind;
  title: string;
  desc: string;
  href: string;
  /** Extra words to match on (never shown). */
  extra?: string;
};

export type LibraryShelf = {
  counts: {
    topics: number;
    verses: number;
    terms: number;
    creeds: number;
    disciplines: number;
    figures: number;
    hymns: number;
    preachers: number;
    sermons: number;
    stories: number;
  };
  sampleTopics: { title: string; href: string }[];
  words: { slug: string; word: string; short: string; script: string; translit: string; lang: "Hebrew" | "Greek" }[];
  creeds: { name: string; era: string; href: string }[];
  disciplines: { name: string; href: string }[];
  hymnLine: { title: string; author: string; lines: string[]; href: string };
  preachers: { name: string; href: string }[];
  stories: { title: string; href: string }[];
};

const KINDS: { kind: LibraryKind; label: string; glyph: GlyphId }[] = [
  { kind: "Page", label: "Pages", glyph: "library" },
  { kind: "Topic", label: "Topics", glyph: "open-book" },
  { kind: "Term", label: "Glossary terms", glyph: "tablet" },
  { kind: "Creed", label: "Creeds", glyph: "wreath" },
  { kind: "Discipline", label: "Disciplines", glyph: "rule" },
  { kind: "Figure", label: "Diagrams", glyph: "figure" },
  { kind: "Hymn", label: "Hymns", glyph: "harp" },
  { kind: "Preacher", label: "Preachers", glyph: "megaphone" },
  { kind: "Story", label: "Kids’ stories", glyph: "sparkles" },
];

const PER_GROUP = 6;

/** Lower is better: title starts with the query, then title contains it, then anything else. */
function rank(entry: LibraryEntry, terms: string[]): number {
  const title = entry.title.toLowerCase();
  if (title.startsWith(terms[0])) return 0;
  if (terms.every((t) => title.includes(t))) return 1;
  return 2;
}

function dayOfYear(): number {
  const now = new Date();
  return Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86_400_000);
}

export default function LibraryHub({ index, shelf }: { index: LibraryEntry[]; shelf: LibraryShelf }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<LibraryKind | "all">("all");
  const [expanded, setExpanded] = useState<Set<LibraryKind>>(new Set());
  const resultsRef = useRef<HTMLDivElement>(null);

  // A shared link like /resources?q=grace opens with the filter applied.
  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q");
    if (initial) setQ(initial);
  }, []);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (q.trim()) url.searchParams.set("q", q.trim());
    else url.searchParams.delete("q");
    window.history.replaceState(window.history.state, "", url);
  }, [q]);

  const query = q.trim();
  const terms = useMemo(() => queryTerms(query), [query]);

  const hits = useMemo(() => {
    if (terms.length === 0) return [];
    return index
      .filter((e) => {
        const hay = `${e.title} ${e.desc} ${e.extra ?? ""}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      })
      .sort((a, b) => rank(a, terms) - rank(b, terms));
  }, [index, terms]);

  const groups = useMemo(
    () =>
      KINDS.map((k) => ({ ...k, items: hits.filter((h) => h.kind === k.kind) })).filter((g) => g.items.length > 0),
    [hits],
  );

  // A kind filter that no longer has results falls back to "all".
  useEffect(() => {
    if (kind !== "all" && !groups.some((g) => g.kind === kind)) setKind("all");
  }, [groups, kind]);
  useEffect(() => setExpanded(new Set()), [query]);

  const shownGroups = kind === "all" ? groups : groups.filter((g) => g.kind === kind);

  // Arrow keys walk the results; ↓ from the field enters the list.
  function onResultsKey(e: KeyboardEvent) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const links = Array.from(resultsRef.current?.querySelectorAll<HTMLElement>("a[data-result]") ?? []);
    if (links.length === 0) return;
    const i = links.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowUp" && i <= 0) {
      e.preventDefault();
      document.getElementById("library-filter")?.focus();
      return;
    }
    e.preventDefault();
    links[Math.max(0, Math.min(links.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus();
  }

  return (
    <Page>
      <PageHero
        eyebrow="Library"
        title="Tools for study and"
        titleAccent="spiritual growth"
        intro="Here you'll find Scripture arranged by life situation, the creeds the worldwide Church has confessed since the early centuries, plain-language definitions of theological terms and a guide to the spiritual disciplines that have formed believers throughout history. All of it is free, searchable and on your device."
        aside={<ShelfPanel shelf={shelf} />}
      >
        <div
          className="rise max-w-2xl"
          style={{ animationDelay: "180ms" }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" && query) {
              e.preventDefault();
              resultsRef.current?.querySelector<HTMLElement>("a[data-result]")?.focus();
            }
          }}
        >
          <SearchField
            id="library-filter"
            label="Filter the whole library"
            value={q}
            onChange={setQ}
            placeholder="Filter the shelves: grace, Nicene, Spurgeon…"
            count={query ? `${hits.length} found` : undefined}
            size="lg"
          />
          <p className="mt-3 text-xs leading-relaxed text-ink-500">
            Searches {index.length.toLocaleString("en-US")} entries, including topics, terms, creeds, hymns, diagrams
            and stories. Looking for a verse?{" "}
            <button
              type="button"
              onClick={() => openPalette(query)}
              className="font-medium text-flame-700 hover:text-flame-800"
            >
              Search the whole Bible
            </button>
          </p>
        </div>
      </PageHero>

      {query ? (
        <section aria-label="Filter results" className="mt-10 md:mt-14">
          {hits.length === 0 ? (
            <EmptyState
              glyph="search"
              title={<>Nothing on the shelves for &ldquo;{query}&rdquo;</>}
              action={
                <>
                  <Link href={`/search?q=${encodeURIComponent(query)}`} className="btn btn-primary">
                    <Glyph id="open-book" size={16} strokeWidth={1.8} />
                    Search the Bible for &ldquo;{query}&rdquo;
                  </Link>
                  <button type="button" onClick={() => setQ("")} className="btn btn-outline">
                    Clear the filter
                  </button>
                </>
              }
            >
              The filter looks through titles and one-line descriptions. Scripture has its own search, which covers
              every verse in every translation we serve.
            </EmptyState>
          ) : (
            <>
              <div
                role="toolbar"
                aria-label="Narrow by kind"
                className="mask-fade-r -mx-5 flex gap-1.5 overflow-x-auto px-5 scrollbar-none"
              >
                <button
                  type="button"
                  onClick={() => setKind("all")}
                  aria-pressed={kind === "all"}
                  className={`chip !py-2 ${kind === "all" ? "chip-active" : ""}`}
                >
                  Everything <span className="tabular font-normal">{hits.length}</span>
                </button>
                {groups.map((g) => (
                  <button
                    key={g.kind}
                    type="button"
                    onClick={() => setKind(g.kind)}
                    aria-pressed={kind === g.kind}
                    className={`chip !py-2 ${kind === g.kind ? "chip-active" : ""}`}
                  >
                    <Glyph id={g.glyph} size={14} strokeWidth={1.7} />
                    {g.label} <span className="tabular font-normal">{g.items.length}</span>
                  </button>
                ))}
                <span aria-hidden className="w-8 shrink-0" />
              </div>

              <div ref={resultsRef} onKeyDown={onResultsKey} className="mt-8 space-y-10">
                {shownGroups.map((g) => {
                  const all = kind !== "all" || expanded.has(g.kind);
                  const items = all ? g.items : g.items.slice(0, PER_GROUP);
                  return (
                    <div key={g.kind}>
                      <h2 className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-ink-500">
                        <Glyph id={g.glyph} size={15} strokeWidth={1.7} className="text-flame-600" />
                        {g.label}
                        <span className="tabular text-ink-500">{g.items.length}</span>
                      </h2>
                      <ul className="mt-3 grid gap-2.5 md:grid-cols-2">
                        {items.map((e) => (
                          <li key={`${e.kind}-${e.href}-${e.title}`}>
                            <Link
                              href={e.href}
                              data-result
                              className="card card-hover group flex h-full items-start gap-3 !rounded-2xl px-4 py-3.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25"
                            >
                              <span className="min-w-0 flex-1">
                                <span className="block font-serif text-lg leading-snug text-ink-900">
                                  <Highlight text={e.title} query={query} />
                                </span>
                                <span className="mt-0.5 line-clamp-2 block text-sm leading-relaxed text-ink-600">
                                  <Highlight text={e.desc} query={query} />
                                </span>
                              </span>
                              <ArrowIcon
                                size={15}
                                className="mt-1.5 shrink-0 text-ink-300 transition-all duration-300 group-hover:translate-x-1 group-hover:text-flame-600"
                              />
                            </Link>
                          </li>
                        ))}
                      </ul>
                      {!all && g.items.length > PER_GROUP && (
                        <button
                          type="button"
                          onClick={() => setExpanded((s) => new Set(s).add(g.kind))}
                          className="btn btn-ghost btn-sm mt-3"
                        >
                          Show all {g.items.length} {g.label.toLowerCase()}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <p className="mt-10 text-sm text-ink-600">
                Not what you were after?{" "}
                <Link href={`/search?q=${encodeURIComponent(query)}`} className="font-medium text-flame-700 hover:text-flame-800">
                  Search the Bible for &ldquo;{query}&rdquo; →
                </Link>
              </p>
            </>
          )}
        </section>
      ) : (
        <Shelves shelf={shelf} />
      )}

      <ScriptureBand
        text={<>&ldquo;{bible("Psalm 119:18")}&rdquo;</>}
        reference="Psalm 119:18"
      />
    </Page>
  );
}

/* ── Hero aside: what's on the shelf, by the numbers ─────────────── */

function ShelfPanel({ shelf }: { shelf: LibraryShelf }) {
  const c = shelf.counts;
  const stats: { n: number; label: string; href: string }[] = [
    { n: c.verses, label: "verses by topic", href: "/resources/topical-index" },
    { n: c.terms, label: "glossary terms", href: "/resources/glossary" },
    { n: c.figures, label: "diagrams", href: "/figures" },
    { n: c.hymns, label: "hymns", href: "/hymns" },
    { n: c.sermons, label: "classic sermons", href: "/sermon-library" },
    { n: c.stories, label: "kids’ stories", href: "/kids" },
  ];
  return (
    <NightPanel>
      <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
        On the shelves
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => (
          <li key={s.label}>
            <Link
              href={s.href}
              className="group block rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 transition-colors duration-200 hover:border-white/25 hover:bg-white/10"
            >
              <span className="tabular block font-serif text-3xl leading-none text-white">
                <CountUp value={s.n} />
              </span>
              <span className="mt-1.5 block text-[11px] leading-snug text-white/60 group-hover:text-white/80">
                {s.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <figure className="mt-6 border-t border-white/10 pt-5">
        <blockquote className="font-serif text-[1.05rem] italic leading-relaxed text-white/85">
          &ldquo;{bible("2 Timothy 2:15")}&rdquo;
        </blockquote>
        <figcaption className="mt-2 text-xs text-white/55">
          <Link href={referenceHref("2 Timothy 2:15") ?? "/bible"} className="link-underline hover:text-white">
            2 Timothy 2:15
          </Link>
        </figcaption>
      </figure>
    </NightPanel>
  );
}

/* ── The four shelves ─────────────────────────────────────────────── */

/** A card whose title is the link; chips inside stay separately clickable. */
function ShelfCard({
  href,
  eyebrow,
  title,
  sub,
  glyph,
  badge,
  tone = "light",
  className = "",
  children,
}: {
  href: string;
  eyebrow: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  glyph: GlyphId;
  badge?: ReactNode;
  tone?: "light" | "night";
  className?: string;
  children?: ReactNode;
}) {
  const night = tone === "night";
  return (
    <article
      className={[
        "group relative flex h-full flex-col overflow-hidden rounded-3xl border p-6 transition-[transform,box-shadow,border-color] duration-300 ease-out md:p-7",
        "hover:-translate-y-0.5 hover:shadow-lift focus-within:ring-4 focus-within:ring-flame-500/25",
        night ? "surface-night hover:border-white/30" : "border-ink-200 bg-card shadow-soft hover:border-flame-500/60",
        className,
      ].join(" ")}
    >
      {night && <span aria-hidden className="night-wash" />}
      <div className="relative flex items-start justify-between gap-4">
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl transition-colors duration-300 ${
            night
              ? "bg-white/10 text-[rgb(var(--gold-bright))]"
              : "bg-flame-50 text-flame-700 group-hover:bg-flame-600 group-hover:text-[rgb(var(--on-flame))]"
          }`}
        >
          <Glyph id={glyph} size={20} strokeWidth={1.6} />
        </span>
        {badge}
      </div>
      <div
        className={`relative mt-5 text-[11px] font-medium uppercase tracking-[0.2em] ${
          night ? "text-[rgb(var(--gold-bright))]" : "text-flame-700"
        }`}
      >
        {eyebrow}
      </div>
      <h3 className={`relative mt-1.5 font-serif text-2xl leading-tight ${night ? "text-white" : "text-ink-900"}`}>
        <Link href={href} className="outline-none after:absolute after:inset-0 after:content-['']">
          {title}
        </Link>
      </h3>
      {sub && (
        <p className={`relative mt-2.5 text-sm leading-relaxed ${night ? "text-white/70" : "text-ink-600"}`}>{sub}</p>
      )}
      {children && <div className="relative z-10 mt-5">{children}</div>}
      <div
        aria-hidden
        className={`relative mt-auto flex items-center gap-2 pt-6 text-xs font-medium ${
          night ? "text-[rgb(var(--gold-bright))]" : "text-flame-700"
        }`}
      >
        Open
        <ArrowIcon size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
      </div>
    </article>
  );
}

function ChipLink({ href, children, night }: { href: string; children: ReactNode; night?: boolean }) {
  return (
    <Link
      href={href}
      className={
        night
          ? "inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/85 transition-colors hover:border-white/35 hover:bg-white/15 hover:text-white"
          : "chip"
      }
    >
      {children}
    </Link>
  );
}

const DRAWN: { href: string; title: string; desc: string; sketch: MiniFigureId }[] = [
  { href: "/figures", title: "Visual diagrams", desc: "All the interactive figures on the platform, gathered into one gallery.", sketch: "orbit" },
  { href: "/apostles", title: "The Twelve", desc: "The apostles, as a constellation around Christ.", sketch: "twelve" },
  { href: "/beatitudes", title: "The Beatitudes", desc: "The ladder of the blessed life.", sketch: "ladder" },
  { href: "/armor", title: "The Armor of God", desc: "Ephesians 6, piece by piece.", sketch: "armor" },
  { href: "/seven-words", title: "The Seven Last Words", desc: "What Jesus said from the Cross.", sketch: "cross" },
];

function Shelves({ shelf }: { shelf: LibraryShelf }) {
  const c = shelf.counts;

  // One original-language word a day. Picked after mount so the server and
  // the first client render agree.
  const [wordIdx, setWordIdx] = useState(0);
  useEffect(() => {
    if (shelf.words.length) setWordIdx(dayOfYear() % shelf.words.length);
  }, [shelf.words.length]);
  const word = shelf.words[wordIdx];

  return (
    <>
      <Section
        id="study"
        eyebrow="Study"
        title="Tools for an open Bible"
        intro="Four reference works meant to sit beside Scripture, never above it."
      >
        <div className="grid gap-4 md:grid-cols-12">
          <Reveal className="md:col-span-7">
            <ShelfCard
              href="/resources/topical-index"
              glyph="open-book"
              eyebrow={`${c.topics} topics · ${c.verses} verses`}
              title="Topical Scripture by life situation"
              sub="What the Bible says when you're anxious, when you've sinned or when you're grieving."
            >
              <div className="flex flex-wrap gap-1.5">
                {shelf.sampleTopics.map((t) => (
                  <ChipLink key={t.href} href={t.href}>
                    {t.title}
                  </ChipLink>
                ))}
                <span className="inline-flex items-center px-1 text-xs text-ink-500">
                  + {c.topics - shelf.sampleTopics.length} more
                </span>
              </div>
            </ShelfCard>
          </Reveal>

          <Reveal delay={60} className="md:col-span-5">
            <ShelfCard
              href="/resources/glossary"
              glyph="tablet"
              tone="night"
              eyebrow={`${c.terms} terms`}
              title="Theological glossary"
              sub="Plain-language definitions of the words every Christian needs to know."
            >
              {word && (
                <Link
                  href={`/resources/glossary#${word.slug}`}
                  className="block rounded-2xl border border-white/10 bg-white/[0.05] p-4 transition-colors hover:border-white/30 hover:bg-white/10"
                >
                  <span className="text-[10px] uppercase tracking-[0.2em] text-white/50">
                    A word for today · {word.lang}
                  </span>
                  <span className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span
                      lang={word.lang === "Hebrew" ? "he" : "el"}
                      dir={word.lang === "Hebrew" ? "rtl" : "ltr"}
                      className="font-serif text-3xl leading-none text-white"
                    >
                      {word.script}
                    </span>
                    <span className="text-sm italic text-[rgb(var(--gold-bright))]">{word.translit}</span>
                  </span>
                  <span className="mt-2 block text-sm leading-relaxed text-white/75">
                    <span className="font-medium text-white">{word.word}.</span> {word.short}
                  </span>
                </Link>
              )}
            </ShelfCard>
          </Reveal>

          <Reveal className="md:col-span-5">
            <ShelfCard
              href="/resources/creeds"
              glyph="wreath"
              eyebrow={`${c.creeds} historic creeds`}
              title="The Church's creeds"
              sub="The confessions that have united the global Body since the early centuries."
            >
              <ul className="divide-y divide-ink-100 border-y border-ink-100">
                {shelf.creeds.map((creed) => (
                  <li key={creed.href}>
                    <Link
                      href={creed.href}
                      className="group/row flex min-h-[2.75rem] items-center justify-between gap-3 py-2 text-sm text-ink-800 hover:text-flame-700"
                    >
                      <span className="font-serif text-[1.05rem]">{creed.name}</span>
                      <ArrowIcon
                        size={13}
                        className="shrink-0 text-ink-300 transition-transform group-hover/row:translate-x-0.5 group-hover/row:text-flame-600"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </ShelfCard>
          </Reveal>

          <Reveal delay={60} className="md:col-span-7">
            <ShelfCard
              href="/resources/disciplines"
              glyph="rule"
              eyebrow={`${c.disciplines} disciplines`}
              title="Spiritual disciplines"
              sub="How the saints have grown: through Scripture, prayer, fasting, Sabbath, solitude, confession, generosity and service."
            >
              <div className="flex flex-wrap gap-1.5">
                {shelf.disciplines.map((d) => (
                  <ChipLink key={d.href} href={d.href}>
                    {d.name}
                  </ChipLink>
                ))}
              </div>
            </ShelfCard>
          </Reveal>
        </div>
      </Section>

      <Section
        id="visual"
        eyebrow="Seen & drawn"
        title="The faith in diagrams"
        intro={`There are ${c.figures} interactive diagrams across the platform, and four pages are each built around a single drawing.`}
      >
        <div className="surface-night reveal relative overflow-hidden rounded-[2rem] border p-4 md:p-6">
          <span aria-hidden className="night-wash" />
          <ul className="relative -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 scrollbar-none md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
            {DRAWN.map((d) => (
              <li key={d.href} className="w-[70%] shrink-0 snap-start sm:w-[44%] md:w-auto">
                <Link
                  href={d.href}
                  className="group flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-4 transition-[background-color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/[0.09]"
                >
                  <MiniFigure
                    id={d.sketch}
                    className="h-28 w-full text-white/80 transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="mt-3 font-serif text-lg leading-snug text-white">{d.title}</span>
                  <span className="mt-1 text-xs leading-relaxed text-white/60">{d.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section
        id="voices"
        eyebrow="Voices"
        title="Hymns, sermons and devotionals"
        intro="The songs and sermons of those who have gone before us, and a notebook for the sermon you'll hear this Sunday."
      >
        <div className="grid gap-4 md:grid-cols-12">
          <Reveal className="md:col-span-7">
            <ShelfCard
              href="/hymns"
              glyph="harp"
              eyebrow={`${c.hymns} hymns · public domain`}
              title="The hymns"
              sub="The full texts of songs the Church has sung for centuries, including hymns by Wesley, Watts, Luther, Spafford and Newton."
            >
              <Link
                href={shelf.hymnLine.href}
                className="block border-l-2 border-flame-300 pl-4 transition-colors hover:border-flame-500"
              >
                <span className="block font-serif text-lg italic leading-relaxed text-ink-800">
                  {shelf.hymnLine.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </span>
                <span className="mt-1.5 block text-xs text-ink-500">
                  {shelf.hymnLine.title} · {shelf.hymnLine.author}
                </span>
              </Link>
            </ShelfCard>
          </Reveal>

          <Reveal delay={60} className="md:col-span-5">
            <ShelfCard
              href="/sermon-library"
              glyph="megaphone"
              eyebrow={`${c.preachers} preachers · ${c.sermons} sermons`}
              title="Sit at the feet of the great preachers"
              sub="A selection of sermons by Chrysostom, Augustine, Luther, Calvin, Wesley, Whitefield, Edwards, Spurgeon, M'Cheyne and Moody, with links into the free archives that hold them."
            >
              <div className="flex flex-wrap gap-1.5">
                {shelf.preachers.map((p) => (
                  <ChipLink key={p.href} href={p.href}>
                    {p.name.replace(/^St\.\s+/, "")}
                  </ChipLink>
                ))}
              </div>
            </ShelfCard>
          </Reveal>

          <Reveal className="md:col-span-6">
            <ShelfCard
              href="/sermons"
              glyph="pen"
              eyebrow="Your notebook"
              title="My sermon notes"
              sub="Write down what your pastor preaches: the text, the main point and the one thing you'll do about it."
              badge={
                <span className="chip chip-flame !px-2.5 !py-1 text-[10px] uppercase tracking-wider">
                  <LockIcon size={11} /> Private
                </span>
              }
            />
          </Reveal>

          <Reveal delay={60} className="md:col-span-6">
            <ShelfCard
              href="/devotional"
              glyph="lamp"
              eyebrow="Every day"
              title="Devotionals"
              sub="A short, Christ-centred reflection for every day."
            />
          </Reveal>
        </div>
      </Section>

      <Section
        id="household"
        eyebrow="For the household"
        title="Hand it down"
        intro="Faith is passed on at tables and bedsides. Here are two places to start tonight."
      >
        <div className="grid gap-4 md:grid-cols-12">
          <Reveal className="md:col-span-7">
            <ShelfCard
              href="/kids"
              glyph="sparkles"
              eyebrow="Ages 3 to 10"
              title="Bible stories for kids"
              sub={`${c.stories} faithful read-aloud stories, including creation, Noah, Moses, David, Daniel, Christmas, the Cross, Easter and Pentecost. Each one comes with a big idea, a prayer and a question.`}
            >
              <div className="flex flex-wrap gap-1.5">
                {shelf.stories.map((s) => (
                  <ChipLink key={s.href} href={s.href}>
                    {s.title}
                  </ChipLink>
                ))}
              </div>
            </ShelfCard>
          </Reveal>
          <Reveal delay={60} className="md:col-span-5">
            <ShelfCard
              href="/family"
              glyph="altar"
              tone="night"
              eyebrow="Deuteronomy 6:7"
              title="The Family Altar"
              sub="Ten minutes of daily household worship in seven steps. Each day of the week has its own theme, and littles, kids, youth and adults take part together."
            />
          </Reveal>
        </div>
      </Section>

      <Section
        id="nearby"
        eyebrow="Elsewhere on the platform"
        title="Close at hand"
        intro="Study tools that sit in other sections."
      >
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {NEARBY.map((n, i) => (
            <Reveal as="li" key={n.href} delay={Math.min(i, 5) * 40}>
              <LinkCard href={n.href} title={n.title} desc={n.desc} glyph={n.glyph} className="h-full" />
            </Reveal>
          ))}
        </ul>
      </Section>
    </>
  );
}

const NEARBY: { href: string; title: string; desc: string; glyph: GlyphId }[] = [
  { href: "/jesus", title: "Jesus throughout the Scriptures", desc: "Christ in every book of the Bible, from Genesis to Revelation.", glyph: "cross" },
  { href: "/jesus#emphases", title: "How the Church hears Christ together", desc: "Six emphases on six of Scripture's most-loved passages.", glyph: "eye" },
  { href: "/bible/translations", title: "Translations catalog", desc: "Every translation we serve, and the people who made it.", glyph: "library" },
  { href: "/atlas", title: "Bible atlas", desc: "Places from Eden to Patmos, each linked to its verse.", glyph: "map" },
  { href: "/timeline", title: "Biblical timeline", desc: "Eleven eras of the one Story, from creation to His return.", glyph: "timeline" },
  { href: "/apologetics", title: "Apologetics", desc: "Pastoral, honest answers to the hardest questions.", glyph: "shield" },
];
