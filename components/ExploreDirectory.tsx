"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Glyph } from "@/components/ui/Glyph";
import { EmptyState, LinkCard, Page } from "@/components/ui/kit";
import { ABOUT_LINKS, SECTIONS, allPages, type NavItem } from "@/lib/site-map";
import { useRecents } from "@/lib/recents";
import { openPalette } from "@/lib/shell";

/* ──────────────────────────────────────────────────────────────────
   /explore — the whole platform on one page.

   The mobile tab bar's fourth tab and the last link in every menu lead
   here. It is the site map made visible: every room, every group,
   every page, with a filter that narrows as you type.
────────────────────────────────────────────────────────────────── */

function matches(item: NavItem, q: string): boolean {
  if (!q) return true;
  const hay = `${item.title} ${item.desc} ${item.keywords ?? ""}`.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => hay.includes(term));
}

export default function ExploreDirectory() {
  const [q, setQ] = useState("");
  const recents = useRecents();
  const total = useMemo(() => allPages().length, []);
  const query = q.trim();

  const sections = useMemo(
    () =>
      SECTIONS.map((section) => ({
        section,
        groups: section.groups
          .map((group) => ({ group, items: group.items.filter((i) => matches(i, query)) }))
          .filter((g) => g.items.length > 0),
      })).filter((s) => s.groups.length > 0),
    [query],
  );
  const about = useMemo(() => ABOUT_LINKS.filter((i) => i.href !== "/explore" && matches(i, query)), [query]);
  const shown = sections.reduce((n, s) => n + s.groups.reduce((m, g) => m + g.items.length, 0), 0) + about.length;

  return (
    <Page>
      <header className="relative">
        <div className="eyebrow rise flex items-center gap-2.5">
          <span aria-hidden className="h-px w-7 bg-flame-500/70" />
          Explore
        </div>
        <h1 className="display rise mt-4" style={{ animationDelay: "60ms" }}>
          Browse everything
          <br />
          <span className="gradient-text">on the platform.</span>
        </h1>
        <p className="lede rise mt-6" style={{ animationDelay: "120ms" }}>
          All {total} pages are listed here, grouped into the seven sections. Type to narrow the list, or scroll
          through it.
        </p>

        <div className="rise mt-8 max-w-2xl" style={{ animationDelay: "180ms" }}>
          <label htmlFor="explore-filter" className="sr-only">
            Filter pages
          </label>
          <div className="relative">
            <Glyph
              id="search"
              size={19}
              strokeWidth={1.8}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              id="explore-filter"
              type="search"
              inputMode="search"
              autoComplete="off"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter: fasting, church, memory, kids…"
              className="input !rounded-full !py-3.5 !pl-12 !pr-28 text-base shadow-soft"
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-ink-500" aria-live="polite">
              {query ? `${shown} of ${total}` : `${total} pages`}
            </span>
          </div>
          <p className="mt-3 text-xs text-ink-500">
            Looking for a verse instead?{" "}
            <button type="button" onClick={() => openPalette(query)} className="font-medium text-flame-700 hover:text-flame-800">
              Search the whole Bible
            </button>
          </p>
        </div>
      </header>

      {/* Room jump rail */}
      {!query && (
        <nav
          aria-label="Sections"
          className="surface-glass sticky z-20 -mx-5 mt-10 border-y border-ink-200/70 px-5 py-2.5"
          style={{ top: "var(--header-h)" }}
        >
          <ul className="mask-fade-r flex gap-1.5 overflow-x-auto scrollbar-none">
            {SECTIONS.map((s) => (
              <li key={s.id} className="shrink-0">
                <a href={`#${s.id}`} className="chip">
                  <Glyph id={s.glyph} size={14} strokeWidth={1.7} className="text-flame-600" />
                  {s.title}
                </a>
              </li>
            ))}
            <li className="shrink-0">
              <a href="#about" className="chip">
                About
              </a>
            </li>
            <li aria-hidden className="w-8 shrink-0" />
          </ul>
        </nav>
      )}

      {/* Jump back in */}
      {!query && recents.length > 0 && (
        <section className="mt-10" aria-label="Recently opened">
          <div className="eyebrow">Jump back in</div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {recents.slice(0, 8).map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="chip !py-2 !text-[13px]">
                  <Glyph id="clock" size={14} strokeWidth={1.7} className="text-ink-400" />
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {sections.map(({ section, groups }) => (
        <section key={section.id} id={section.id} className="mt-14 scroll-mt-32">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink-200 pb-4">
            <div className="flex items-center gap-4">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ink-900 text-ink-50">
                <Glyph id={section.glyph} size={22} strokeWidth={1.6} />
              </span>
              <div>
                <h2 className="font-serif text-3xl leading-none text-ink-900">{section.title}</h2>
                <p className="mt-1.5 text-sm text-ink-600">{section.blurb}</p>
              </div>
            </div>
            <Link
              href={section.href}
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-flame-700 hover:text-flame-800"
            >
              <span className="link-underline">Open {section.title}</span>
              <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">
                →
              </span>
            </Link>
          </div>

          {groups.map(({ group, items }) => (
            <div key={group.id} className="mt-7">
              <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink-500">{group.title}</h3>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <li key={item.href}>
                    <LinkCard
                      href={item.href}
                      title={item.title}
                      desc={item.desc}
                      glyph={item.glyph}
                      badge={item.badge}
                      className="h-full"
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}

      {about.length > 0 && (
        <section id="about" className="mt-14 scroll-mt-32">
          <div className="border-b border-ink-200 pb-4">
            <h2 className="font-serif text-3xl leading-none text-ink-900">About</h2>
            <p className="mt-1.5 text-sm text-ink-600">Who we are, what we believe, and how the platform works.</p>
          </div>
          <ul className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {about.map((item) => (
              <li key={item.href}>
                <LinkCard href={item.href} title={item.title} desc={item.desc} glyph={item.glyph} className="h-full" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {query && shown === 0 && (
        <div className="mt-12">
          <EmptyState
            glyph="search"
            title={<>No page matches &ldquo;{query}&rdquo;</>}
            action={
              <>
                <Link href={`/search?q=${encodeURIComponent(query)}`} className="btn btn-primary">
                  Search the Bible for it
                </Link>
                <button type="button" onClick={() => setQ("")} className="btn btn-outline">
                  Clear the filter
                </button>
              </>
            }
          >
            It may still be in Scripture, the glossary or the topical index, and the full search looks through all
            of them.
          </EmptyState>
        </div>
      )}
    </Page>
  );
}
