"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Glyph } from "@/components/ui/Glyph";
import ThemeToggle from "@/components/ThemeToggle";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import { useUI } from "@/lib/useUI";
import { useRecents } from "@/lib/recents";
import { ABOUT_LINKS, SECTIONS, activeSection, type SectionId } from "@/lib/site-map";
import { CLOSE_MENU, MENU_CLOSED, OPEN_MENU, lockScroll, openPalette } from "@/lib/shell";

/* ──────────────────────────────────────────────────────────────────
   MenuSheet — the phone's "Explore" tab.

   Every room on the platform, the search box, the pages you opened
   last, and the device settings (theme, language, accessibility) in
   one sheet. It fills the space between the header and the tab bar,
   so both stay reachable while it is open.

   This replaces the old hamburger list (six links) AND the sixty-link
   footer as the way phones reach deep pages.
────────────────────────────────────────────────────────────────── */

export default function MenuSheet() {
  const pathname = usePathname() ?? "/";
  const { t } = useUI();
  const recents = useRecents();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<SectionId | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    window.dispatchEvent(new CustomEvent(MENU_CLOSED));
  }, []);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const wanted = (e as CustomEvent<{ section?: string }>).detail?.section as SectionId | undefined;
      setExpanded(wanted ?? activeSection(window.location.pathname) ?? null);
      setOpen(true);
    };
    const onClose = () => close();
    window.addEventListener(OPEN_MENU, onOpen);
    window.addEventListener(CLOSE_MENU, onClose);
    return () => {
      window.removeEventListener(OPEN_MENU, onOpen);
      window.removeEventListener(CLOSE_MENU, onClose);
    };
  }, [close]);

  // Navigation closes the sheet.
  useEffect(() => {
    if (open) close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const unlock = lockScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    sheetRef.current?.focus();
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  if (!open) return null;

  const sectionLabel: Record<SectionId, string> = {
    today: t.nav.today,
    bible: t.nav.bible,
    pray: t.nav.pray,
    grow: t.nav.grow,
    library: t.nav.library,
    together: t.nav.together,
    me: t.nav.me,
  };

  return (
    <div
      ref={sheetRef}
      role="dialog"
      aria-label={t.nav.menu}
      tabIndex={-1}
      className="fixed inset-x-0 z-30 animate-sheet-up overflow-y-auto overscroll-contain bg-ink-50 outline-none md:hidden"
      style={{ top: "var(--header-h)", bottom: "var(--bottom-nav)" }}
    >
      <div className="mx-auto max-w-md px-4 pb-10 pt-4">
        {/* Search */}
        <button
          type="button"
          onClick={() => {
            close();
            openPalette();
          }}
          className="flex h-12 w-full items-center gap-3 rounded-2xl border border-ink-200 bg-card px-4 text-left text-ink-500 shadow-soft"
        >
          <Glyph id="search" size={19} strokeWidth={1.8} className="text-flame-700" />
          <span className="flex-1 truncate">{t.nav.jump}</span>
        </button>

        {/* Jump back in */}
        {recents.length > 0 && (
          <div className="mt-5">
            <div className="eyebrow px-1">Jump back in</div>
            <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none">
              {recents.slice(0, 8).map((r) => (
                <Link key={r.href} href={r.href} className="chip max-w-[14rem] shrink-0 py-2">
                  <Glyph id="clock" size={13} strokeWidth={1.7} className="shrink-0 text-ink-400" />
                  <span className="truncate">{r.title}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Rooms */}
        <div className="mt-5 space-y-2.5">
          {SECTIONS.map((section) => {
            const isOpen = expanded === section.id;
            const count = section.groups.reduce((n, g) => n + g.items.length, 0);
            return (
              <section
                key={section.id}
                className={[
                  "overflow-hidden rounded-3xl border transition-colors",
                  isOpen ? "border-flame-300 bg-card shadow-soft" : "border-ink-200 bg-card",
                ].join(" ")}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`menu-${section.id}`}
                  onClick={() => setExpanded(isOpen ? null : section.id)}
                  className="flex w-full items-center gap-3.5 px-4 py-3.5 text-left"
                >
                  <span
                    className={[
                      "grid h-11 w-11 shrink-0 place-items-center rounded-2xl transition-colors",
                      isOpen ? "bg-flame-600 text-[rgb(var(--on-flame))]" : "bg-flame-50 text-flame-700",
                    ].join(" ")}
                  >
                    <Glyph id={section.glyph} size={22} strokeWidth={1.5} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif text-xl leading-tight text-ink-900">
                      {sectionLabel[section.id]}
                    </span>
                    <span className="block truncate text-xs text-ink-500">{section.tagline}</span>
                  </span>
                  <span className="text-[11px] tabular text-ink-400">{count}</span>
                  <svg
                    viewBox="0 0 12 12"
                    aria-hidden
                    className={`h-3 w-3 text-ink-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m2.5 4.5 3.5 3.5 3.5-3.5" />
                  </svg>
                </button>

                {isOpen && (
                  <div id={`menu-${section.id}`} className="animate-fade-in px-4 pb-4">
                    <Link
                      href={section.href}
                      className="mb-3 flex items-center justify-between rounded-2xl bg-ink-100 px-4 py-2.5 text-sm font-medium text-ink-900"
                    >
                      Open {section.title}
                      <span aria-hidden className="text-flame-700">
                        →
                      </span>
                    </Link>
                    {section.groups.map((group) => (
                      <div key={group.id} className="mt-3 first:mt-0">
                        {section.groups.length > 1 && (
                          <div className="px-1 pb-1 text-[10px] font-medium uppercase tracking-[0.2em] text-ink-400">
                            {group.title}
                          </div>
                        )}
                        <ul>
                          {group.items.map((item) => {
                            const here = pathname === item.href;
                            return (
                              <li key={item.href}>
                                <Link
                                  href={item.href}
                                  aria-current={here ? "page" : undefined}
                                  className={[
                                    "flex items-center gap-3 rounded-xl px-1 py-2",
                                    here ? "text-flame-700" : "text-ink-800",
                                  ].join(" ")}
                                >
                                  <span
                                    className={[
                                      "grid h-8 w-8 shrink-0 place-items-center rounded-lg",
                                      here ? "bg-flame-100 text-flame-700" : "bg-ink-100 text-ink-600",
                                    ].join(" ")}
                                  >
                                    <Glyph id={item.glyph} size={17} strokeWidth={1.5} />
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="flex items-center gap-1.5 text-[0.95rem] leading-tight">
                                      <span className="truncate">{item.title}</span>
                                      {item.badge && (
                                        <span className="shrink-0 rounded-full bg-flame-50 px-1.5 py-px text-[9px] font-medium uppercase tracking-wider text-flame-700">
                                          {item.badge}
                                        </span>
                                      )}
                                    </span>
                                    <span className="block truncate text-xs text-ink-500">{item.desc}</span>
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* This device */}
        <div className="mt-6 rounded-3xl border border-ink-200 bg-card-subtle p-4">
          <div className="eyebrow">This device</div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-sm text-ink-700">Appearance</span>
            <ThemeToggle />
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-sm text-ink-700">{t.nav.language}</span>
            <LocaleSwitcher direction="up" />
          </div>
          <Link
            href="/accessibility"
            className="mt-3 flex items-center justify-between gap-3 text-sm text-ink-700"
          >
            Text size, contrast &amp; motion
            <span aria-hidden className="text-flame-700">
              →
            </span>
          </Link>
        </div>

        {/* About */}
        <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 px-1 text-sm text-ink-500">
          {ABOUT_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="hover:text-ink-900">
                {l.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
