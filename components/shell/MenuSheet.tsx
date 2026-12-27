"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Glyph } from "@/components/ui/Glyph";
import { Pane } from "@/components/ui/Glass";
import ThemeToggle from "@/components/ThemeToggle";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import { useUI } from "@/lib/useUI";
import { useRecents } from "@/lib/recents";
import { ABOUT_LINKS, SECTIONS, activeSection, type SectionId } from "@/lib/site-map";
import { ROOM_ORDER } from "@/lib/windows";
import { CLOSE_MENU, MENU_CLOSED, OPEN_MENU, lockScroll, openPalette } from "@/lib/shell";

/* ──────────────────────────────────────────────────────────────────
   MenuSheet — the menu on phones and tablets.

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
      const wanted = (e as CustomEvent<{ section?: string }>).detail?.section as
        SectionId | undefined;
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
      data-theme="dark"
      className="fixed inset-x-0 z-30 animate-sheet-up overflow-y-auto overscroll-contain bg-night text-ink-900 outline-none lg:hidden"
      style={{ top: "var(--header-h)", bottom: "var(--bottom-nav)" }}
    >
      <div className="mx-auto max-w-2xl px-5 pb-10 pt-4">
        {/* Search */}
        <button
          type="button"
          onClick={() => {
            close();
            openPalette();
          }}
          className="flex h-12 w-full items-center gap-3 border border-ink-300 px-4 text-left text-[15px] text-ink-600"
        >
          <Glyph id="search" size={19} strokeWidth={1.8} className="text-flame-700" />
          <span className="flex-1 truncate">{t.nav.jump}</span>
        </button>

        {/* Jump back in */}
        {recents.length > 0 && (
          <div className="mt-5">
            <div className="text-[15px] text-ink-600">Jump back in</div>
            <div className="-mx-5 mt-2 flex gap-2 overflow-x-auto px-5 pb-1 scrollbar-none">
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
        <div className="mt-5 border-t border-ink-200">
          {ROOM_ORDER.map((id) => SECTIONS.find((s) => s.id === id)!).map((section) => {
            const isOpen = expanded === section.id;
            const count = section.groups.reduce((n, g) => n + g.items.length, 0);
            return (
              <section key={section.id} className="border-b border-ink-200">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`menu-${section.id}`}
                  onClick={() => setExpanded(isOpen ? null : section.id)}
                  className="flex w-full items-stretch gap-4 text-left"
                >
                  <Pane
                    name={`room-${section.id}`}
                    className={`w-[74px] shrink-0 transition-[height] duration-300 [&_img]:!object-[50%_24%] ${isOpen ? "h-28" : "h-[84px]"}`}
                  />
                  <span className="flex min-w-0 flex-1 flex-col justify-center py-3">
                    <span className="font-display text-[1.65rem] leading-none">
                      {sectionLabel[section.id]}
                    </span>
                    <span className="mt-1.5 text-[14px] leading-snug text-ink-600">
                      {section.blurb}
                    </span>
                  </span>
                  <span className="tabular self-center font-display text-2xl text-gold">
                    {count}
                  </span>
                </button>

                {isOpen && (
                  <div id={`menu-${section.id}`} className="animate-fade-in pb-6 pt-3">
                    <Link href={section.href} className="btn btn-primary mb-3 w-full">
                      Open {sectionLabel[section.id]}
                    </Link>
                    {section.groups.map((group) => (
                      <div key={group.id} className="mt-3 first:mt-0">
                        {section.groups.length > 1 && (
                          <div className="pb-1 pt-1 text-[15px] font-semibold text-ink-900">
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
                                  className={`flex items-center gap-3 py-1.5 ${here ? "text-gold" : "text-ink-900"}`}
                                >
                                  <Pane href={item.href} className="h-12 w-12 shrink-0" />
                                  <span className="min-w-0 flex-1">
                                    <span className="flex items-center gap-1.5 text-base font-semibold leading-tight">
                                      <span className="truncate">{item.title}</span>
                                      {item.badge && (
                                        <span className="shrink-0 text-[13px] text-flame-700">
                                          {item.badge}
                                        </span>
                                      )}
                                    </span>
                                    <span className="block truncate text-[13px] text-ink-600">
                                      {item.desc}
                                    </span>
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
        <div className="mt-6">
          <div className="font-display text-xl">This device</div>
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
          </Link>
        </div>

        {/* About */}
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-3 text-[15px] text-ink-600">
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
