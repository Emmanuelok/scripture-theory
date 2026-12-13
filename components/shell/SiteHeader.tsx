"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Logo from "@/components/Logo";
import { Glyph } from "@/components/ui/Glyph";
import { useUI } from "@/lib/useUI";
import { useProfile } from "@/lib/profile";
import { useAuth } from "@/lib/auth";
import { SECTIONS, activeSection, getSection, type NavSection, type SectionId } from "@/lib/site-map";
import { openPalette, isApple, readTheme, resolveTheme, setTheme, THEME_EVENT } from "@/lib/shell";

/* ──────────────────────────────────────────────────────────────────
   SiteHeader — the one navigation bar.

   Desktop: six rooms, each opening a mega-panel generated from the
   site map; a search / command-palette trigger; a theme switch; and
   the personal menu. Mobile: logo + search — the rooms live in the
   bottom tab bar (MobileTabBar) and the menu sheet.

   The panel follows the WAI-ARIA disclosure pattern: each trigger is a
   button with aria-expanded; Escape closes and returns focus; arrow-down
   from a trigger moves into the panel.
────────────────────────────────────────────────────────────────── */

const MENU_ORDER: SectionId[] = ["today", "bible", "pray", "grow", "library", "together"];

export default function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const { t } = useUI();
  const { profile, mounted } = useProfile();
  const { configured, user } = useAuth();

  const [open, setOpen] = useState<SectionId | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [apple, setApple] = useState(false);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Partial<Record<SectionId, HTMLButtonElement | null>>>({});
  const focusPanelOnOpen = useRef(false);
  const progressRef = useRef<HTMLDivElement>(null);

  const current = activeSection(pathname);

  const label: Record<SectionId, string> = {
    today: t.nav.today,
    bible: t.nav.bible,
    pray: t.nav.pray,
    grow: t.nav.grow,
    library: t.nav.library,
    together: t.nav.together,
    me: t.nav.me,
  };

  const clearTimers = useCallback(() => {
    if (openTimer.current) clearTimeout(openTimer.current);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);

  const close = useCallback(() => {
    clearTimers();
    setOpen(null);
  }, [clearTimers]);

  // Close on navigation.
  useEffect(() => {
    close();
  }, [pathname, close]);

  useEffect(() => {
    setApple(isApple());
    return clearTimers;
  }, [clearTimers]);

  // Header shadow + reading progress.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 8);
      const el = progressRef.current;
      if (el) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        // Only worth showing on long pages.
        const p = max > window.innerHeight * 1.2 ? Math.min(1, Math.max(0, y / max)) : 0;
        el.style.transform = `scaleX(${p})`;
        el.style.opacity = p > 0.005 ? "1" : "0";
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);

  // Escape + click-away.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const trigger = triggerRefs.current[open];
        close();
        trigger?.focus();
      }
    };
    const onDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) close();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, [open, close]);

  // When opened from the keyboard, move focus into the panel.
  useEffect(() => {
    if (!open || !focusPanelOnOpen.current) return;
    focusPanelOnOpen.current = false;
    const first = panelRef.current?.querySelector<HTMLElement>("a[href]");
    first?.focus();
  }, [open]);

  const canHover = () =>
    typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function hoverOpen(id: SectionId) {
    if (!canHover()) return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
    if (open) {
      setOpen(id); // already browsing the menu — switch instantly
      return;
    }
    if (openTimer.current) clearTimeout(openTimer.current);
    openTimer.current = setTimeout(() => setOpen(id), 90);
  }

  function scheduleClose() {
    if (!canHover()) return;
    if (openTimer.current) clearTimeout(openTimer.current);
    openTimer.current = null;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(null), 200);
  }

  function onTriggerClick(e: React.MouseEvent, section: NavSection) {
    clearTimers();
    const fromKeyboard = e.detail === 0;
    if (fromKeyboard || !canHover()) {
      // Keyboard and touch: the button is a plain disclosure toggle.
      if (fromKeyboard && open !== section.id) focusPanelOnOpen.current = true;
      setOpen((o) => (o === section.id ? null : section.id));
      return;
    }
    // Mouse: hovering already shows the panel, so a click goes to the hub.
    close();
    router.push(section.href);
  }

  function onTriggerKey(e: React.KeyboardEvent, id: SectionId) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusPanelOnOpen.current = true;
      if (open === id) {
        const first = panelRef.current?.querySelector<HTMLElement>("a[href]");
        first?.focus();
      } else {
        setOpen(id);
      }
    }
  }

  const panelSection = open ? getSection(open) : null;
  const initial = mounted && profile.name ? profile.name.trim().charAt(0).toUpperCase() : null;

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40"
      onBlur={(e) => {
        // Tabbing out of the header closes the panel.
        if (open && !e.currentTarget.contains(e.relatedTarget as Node | null)) close();
      }}
    >
      <div
        className={[
          "surface-glass relative border-b transition-[border-color,box-shadow] duration-300",
          scrolled || open ? "border-ink-200 shadow-soft" : "border-transparent",
        ].join(" ")}
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 md:h-16 md:px-5"
        >
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5"
            aria-label="Scripture Theory home"
          >
            <Logo
              size={34}
              className="shrink-0 transition-transform duration-500 ease-out group-hover:rotate-[30deg]"
            />
            <span className="font-serif text-[1.18rem] tracking-tight text-ink-900 transition-colors group-hover:text-flame-700 md:hidden lg:inline">
              Scripture Theory
            </span>
          </Link>

          {/* Desktop rooms */}
          <ul className="ml-2 hidden items-center md:flex lg:ml-5">
            {MENU_ORDER.map((id) => {
              const section = getSection(id);
              const isActive = current === id;
              const isOpen = open === id;
              const base =
                "relative inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm transition-colors duration-150";
              const tone = isOpen
                ? "bg-ink-100 text-ink-900"
                : isActive
                  ? "text-ink-900"
                  : "text-ink-600 hover:text-ink-900";
              return (
                <li key={id} onMouseEnter={() => hoverOpen(id)} onMouseLeave={scheduleClose}>
                  <button
                    ref={(el) => {
                      triggerRefs.current[id] = el;
                    }}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls="mega-panel"
                    aria-current={isActive ? "true" : undefined}
                    onClick={(e) => onTriggerClick(e, section)}
                    onKeyDown={(e) => onTriggerKey(e, id)}
                    className={`${base} ${tone}`}
                  >
                    {label[id]}
                    <svg
                      viewBox="0 0 12 12"
                      aria-hidden
                      className={`h-2.5 w-2.5 opacity-50 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m2.5 4.5 3.5 3.5 3.500-3.500" />
                    </svg>
                    {isActive && (
                      <span
                        aria-hidden
                        className="absolute inset-x-3 -bottom-[7px] h-[2px] rounded-full bg-flame-500 md:-bottom-[11px]"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            {/* Search / command palette */}
            <button
              type="button"
              onClick={() => openPalette()}
              className="hidden h-9 items-center gap-2 rounded-full border border-ink-200 bg-card/70 pl-3 pr-2 text-sm text-ink-500 transition-colors hover:border-ink-400 hover:text-ink-800 xl:inline-flex"
              aria-label={t.nav.search}
            >
              <Glyph id="search" size={15} strokeWidth={1.8} />
              <span className="w-36 truncate text-left">{t.nav.jump}</span>
              <span className="kbd">{apple ? "⌘" : "Ctrl"} K</span>
            </button>
            <button
              type="button"
              onClick={() => openPalette()}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-ink-100 hover:text-ink-900 xl:hidden"
              aria-label={t.nav.search}
              title={t.nav.search}
            >
              <Glyph id="search" size={19} strokeWidth={1.8} />
            </button>

            <ThemeSwitch />

            {mounted && !profile.stage && (
              <Link href="/start" className="btn btn-primary btn-sm hidden h-9 px-4 text-sm md:inline-flex">
                {t.nav.start}
              </Link>
            )}

            {/* Personal menu */}
            <div className="hidden md:block" onMouseEnter={() => hoverOpen("me")} onMouseLeave={scheduleClose}>
              <button
                ref={(el) => {
                  triggerRefs.current.me = el;
                }}
                type="button"
                aria-expanded={open === "me"}
                aria-controls="mega-panel"
                aria-label={`${label.me}: ${getSection("me").tagline}`}
                onClick={(e) => onTriggerClick(e, getSection("me"))}
                onKeyDown={(e) => onTriggerKey(e, "me")}
                className={[
                  "relative inline-flex h-9 w-9 items-center justify-center rounded-full border text-sm font-medium transition-colors",
                  current === "me" || open === "me"
                    ? "border-flame-500 bg-flame-50 text-flame-700"
                    : "border-ink-200 bg-card/70 text-ink-700 hover:border-ink-400 hover:text-ink-900",
                ].join(" ")}
              >
                {initial ?? <Glyph id="user" size={18} strokeWidth={1.6} />}
                {configured && user && (
                  <span
                    aria-hidden
                    className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-ink-50 bg-flame-500"
                    title="Signed in"
                  />
                )}
              </button>
            </div>
          </div>
        </nav>

        {/* Reading progress */}
        <div
          ref={progressRef}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] origin-left bg-gradient-to-r from-flame-500 to-flame-300 opacity-0 transition-opacity duration-300"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Mega panel */}
      {panelSection && (
        <div
          id="mega-panel"
          ref={panelRef}
          className="absolute inset-x-0 top-full hidden md:block"
          onMouseEnter={() => {
            if (closeTimer.current) clearTimeout(closeTimer.current);
            closeTimer.current = null;
          }}
          onMouseLeave={scheduleClose}
        >
          <div className="mx-auto max-w-6xl px-5 pt-2">
            <MegaPanel
              section={panelSection}
              pathname={pathname}
              title={label[panelSection.id]}
              greetingName={panelSection.id === "me" && mounted ? profile.name : undefined}
              needsStart={panelSection.id === "me" && mounted && !profile.stage}
              signedIn={Boolean(configured && user)}
              startLabel={t.nav.start}
            />
          </div>
        </div>
      )}
    </header>
  );
}

/* ──────────────────────────────────────────────────────────────────
   The panel
────────────────────────────────────────────────────────────────── */

function MegaPanel({
  section,
  pathname,
  title,
  greetingName,
  needsStart,
  signedIn,
  startLabel,
}: {
  section: NavSection;
  pathname: string;
  title: string;
  greetingName?: string;
  needsStart?: boolean;
  signedIn?: boolean;
  startLabel: string;
}) {
  const cols = Math.min(section.groups.length, 4);
  return (
    <div className="animate-drop-in overflow-hidden rounded-[1.75rem] border border-ink-200 bg-card shadow-lift">
      <div key={section.id} className="grid animate-fade-in grid-cols-12">
        {/* Intro column */}
        <div className="surface-night relative col-span-4 flex flex-col overflow-hidden p-6 lg:col-span-3">
          <span aria-hidden className="night-wash" />
          <Glyph
            id={section.glyph}
            size={150}
            strokeWidth={0.6}
            aria-hidden
            className="pointer-events-none absolute -bottom-6 -right-6 text-flame-300/15"
          />
          <div className="relative">
            <div className="text-[10px] uppercase tracking-[0.2em] text-flame-300">{section.tagline}</div>
            <div className="mt-1.5 font-serif text-3xl leading-tight text-white">
              {greetingName ? `Peace, ${greetingName}.` : title}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-300">{section.blurb}</p>
          </div>
          <div className="relative mt-auto flex flex-wrap gap-2 pt-6">
            <Link href={section.href} className="btn btn-primary btn-sm">
              Open {section.title} <span aria-hidden>→</span>
            </Link>
            {needsStart && (
              <Link href="/start" className="btn btn-night btn-sm">
                {startLabel}
              </Link>
            )}
            {section.id === "me" && !needsStart && (
              <Link href="/account" className="btn btn-night btn-sm">
                {signedIn ? "Account & sync" : "Sync across devices"}
              </Link>
            )}
          </div>
        </div>

        {/* Link columns */}
        <div
          className="col-span-8 grid gap-x-5 gap-y-6 p-6 lg:col-span-9"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {section.groups.map((group) => (
            <div key={group.id} className="min-w-0">
              <div className="mb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-ink-400">
                {group.title}
              </div>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const here = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={here ? "page" : undefined}
                        className={[
                          "group/item -mx-2 flex items-start gap-3 rounded-xl p-2 transition-colors",
                          here ? "bg-flame-50" : "hover:bg-ink-100/70 focus-visible:bg-ink-100/70",
                        ].join(" ")}
                      >
                        <span
                          className={[
                            "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors",
                            here
                              ? "bg-flame-600 text-[rgb(var(--on-flame))]"
                              : "bg-ink-100 text-ink-600 group-hover/item:bg-flame-100 group-hover/item:text-flame-700",
                          ].join(" ")}
                        >
                          <Glyph id={item.glyph} size={17} strokeWidth={1.5} />
                        </span>
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5 text-sm font-medium leading-tight text-ink-900">
                            <span className="truncate">{item.title}</span>
                            {item.badge && (
                              <span className="shrink-0 rounded-full bg-flame-50 px-1.5 py-px text-[9px] font-medium uppercase tracking-wider text-flame-700">
                                {item.badge}
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-ink-500" title={item.desc}>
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
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-ink-200 bg-card-subtle px-6 py-2.5 text-xs text-ink-500">
        <span className="truncate">
          {SECTIONS.reduce((n, s) => n + s.groups.reduce((m, g) => m + g.items.filter((i) => !i.alias).length, 0), 0)}{" "}
          pages in seven sections.
        </span>
        <span className="flex shrink-0 items-center gap-4">
          <button type="button" onClick={() => openPalette()} className="hover:text-ink-900">
            Search everything
          </button>
          <Link href="/explore" className="text-flame-700 hover:underline">
            Explore the whole platform →
          </Link>
        </span>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────
   Theme switch — one tap between light and dark. (The three-way
   light / system / dark control lives in the footer and the menu.)
────────────────────────────────────────────────────────────────── */

export function ThemeSwitch({ className = "" }: { className?: string }) {
  const [resolved, setResolved] = useState<"light" | "dark" | null>(null);

  useEffect(() => {
    const read = () => setResolved(resolveTheme(readTheme()));
    read();
    window.addEventListener(THEME_EVENT, read);
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    mql.addEventListener?.("change", read);
    return () => {
      window.removeEventListener(THEME_EVENT, read);
      mql.removeEventListener?.("change", read);
    };
  }, []);

  const next = resolved === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-ink-100 hover:text-ink-900 ${className}`}
      aria-label={resolved ? `Switch to ${next} theme` : "Switch theme"}
      title={resolved ? `Switch to ${next} theme` : "Switch theme"}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className="h-[19px] w-[19px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {resolved === "dark" ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2.5v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800" />
          </>
        ) : (
          <path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500Z" />
        )}
      </svg>
    </button>
  );
}
