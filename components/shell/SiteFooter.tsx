"use client";

import Link from "next/link";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import { Glyph } from "@/components/ui/Glyph";
import { ABOUT_LINKS, SECTIONS, type NavItem, type NavSection } from "@/lib/site-map";
import { openPalette, openShortcuts } from "@/lib/shell";
import quotations from "@/data/quotes/components-shell-SiteFooter.json";
import { QUOTATION_NOTICE, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


/* ──────────────────────────────────────────────────────────────────
   SiteFooter — the whole platform at a glance, generated from the
   site map (the header, the directory and the palette read the same
   list, so the four can never disagree again).

   Desktop: a column per room. Mobile: one collapsible row per room so
   the footer is a compact index rather than a forty-link scroll.
────────────────────────────────────────────────────────────────── */

const PER_COLUMN = 7;

function columnItems(section: NavSection): NavItem[] {
  const seen = new Set<string>();
  const out: NavItem[] = [];
  for (const group of section.groups) {
    for (const item of group.items) {
      if (item.alias || seen.has(item.href) || item.href === section.href) continue;
      seen.add(item.href);
      out.push(item);
    }
  }
  return out.slice(0, PER_COLUMN);
}

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print mt-24 border-t border-ink-200 bg-ink-100/50">
      {/* Closing line */}
      <div className="border-b border-ink-200/80">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-10 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <Logo size={48} className="shrink-0 rounded-2xl shadow-soft" />
            <div>
              <div className="font-serif text-xl text-ink-900">Scripture Theory</div>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-ink-600">
                We keep JESUS at the centre and the ONE Gospel as our message. The Word is our food,
                and the Body is our home.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => openPalette()} className="btn btn-outline btn-sm">
              <Glyph id="search" size={15} strokeWidth={1.8} />
              Search everything
            </button>
            <Link href="/explore" className="btn btn-dark btn-sm">
              <Glyph id="grid" size={15} strokeWidth={1.8} />
              Explore every page
            </Link>
          </div>
        </div>
      </div>

      {/* Desktop — a column per room */}
      <div className="mx-auto hidden max-w-6xl grid-cols-4 gap-x-8 gap-y-10 px-5 py-12 md:grid lg:grid-cols-7">
        {SECTIONS.map((section) => (
          <div key={section.id}>
            <Link
              href={section.href}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-ink-900 hover:text-flame-700"
            >
              <Glyph id={section.glyph} size={16} strokeWidth={1.7} className="text-flame-600" />
              {section.title}
            </Link>
            <ul className="mt-3 space-y-2 text-[13px]">
              {columnItems(section).map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-ink-600 transition-colors hover:text-ink-900">
                    {item.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={section.href} className="font-medium text-flame-700 hover:text-flame-800">
                  All of {section.title} →
                </Link>
              </li>
            </ul>
          </div>
        ))}
      </div>

      {/* Mobile — one collapsible row per room */}
      <div className="px-5 py-4 md:hidden">
        {SECTIONS.map((section) => (
          <details key={section.id} className="group border-b border-ink-200/80">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3.5 text-[15px] font-medium text-ink-900 [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-3">
                <Glyph id={section.glyph} size={18} strokeWidth={1.7} className="text-flame-600" />
                {section.title}
              </span>
              <svg
                viewBox="0 0 24 24"
                aria-hidden
                className="h-4 w-4 text-ink-400 transition-transform duration-200 group-open:rotate-180"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </summary>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 pb-4 pl-[30px] text-sm">
              {columnItems(section).map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-ink-600 hover:text-ink-900">
                    {item.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={section.href} className="font-medium text-flame-700">
                  All of {section.title} →
                </Link>
              </li>
            </ul>
          </details>
        ))}
      </div>

      {/* About + device */}
      <div className="border-t border-ink-200/80">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-6 lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-ink-600">
            {ABOUT_LINKS.filter((l) => l.href !== "/explore").map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-ink-900">
                  {l.title}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/new-believer" className="hover:text-ink-900">
                Just said yes?
              </Link>
            </li>
            <li>
              <Link href="/feedback" className="hover:text-ink-900">
                Send feedback
              </Link>
            </li>
            <li>
              <a href="/feed/votd.xml" className="hover:text-ink-900" title="Verse-of-the-day RSS feed">
                Verse of the day (RSS)
              </a>
            </li>
            <li className="hidden md:block">
              <button type="button" onClick={() => openShortcuts()} className="hover:text-ink-900">
                Keyboard shortcuts
              </button>
            </li>
          </ul>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-ink-500">
            <div className="flex items-center gap-2">
              <span>Language</span>
              <LocaleSwitcher direction="up" />
            </div>
            <div className="flex items-center gap-2">
              <span>Appearance</span>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-ink-200/80">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-5 text-center text-xs text-ink-500 sm:flex-row sm:text-left">
          <span>© {year} Scripture Theory · Always free, with no ads and no tracking.</span>
          <span className="font-serif italic text-ink-600">
            &ldquo;{bible("Hebrews 13:8")}&rdquo; — Hebrews 13:8
          </span>
        </div>
        <p className="mx-auto max-w-6xl px-5 pb-5 text-center text-xs text-ink-500 sm:text-left">
          {QUOTATION_NOTICE}{" "}
          <Link href="/bible/translations" className="underline hover:text-ink-900">
            The Bibles we use
          </Link>
        </p>
      </div>
    </footer>
  );
}
