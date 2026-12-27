"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Logo from "@/components/Logo";
import { Pane, RoomWindow } from "@/components/ui/Glass";
import { Glyph } from "@/components/ui/Glyph";
import { useUI } from "@/lib/useUI";
import { useProfile } from "@/lib/profile";
import { useAuth } from "@/lib/auth";
import {
  SECTIONS,
  activeSection,
  getSection,
  type NavSection,
  type SectionId,
} from "@/lib/site-map";
import { ROOM_ORDER } from "@/lib/windows";
import {
  openMenu,
  openPalette,
  isApple,
  readTheme,
  resolveTheme,
  setTheme,
  THEME_EVENT,
} from "@/lib/shell";

/* ──────────────────────────────────────────────────────────────────
   SiteHeader — the one navigation bar.

   Desktop: the rooms, each with its own window, opening a panel
   generated from the site map; a search / command-palette trigger; a theme switch; and
   the personal menu. Mobile: logo + search — the rooms live in the
   bottom tab bar (MobileTabBar) and the menu sheet.

   The panel follows the WAI-ARIA disclosure pattern: each trigger is a
   button with aria-expanded; Escape closes and returns focus; arrow-down
   from a trigger moves into the panel.
────────────────────────────────────────────────────────────────── */

const MENU_ORDER = ROOM_ORDER.filter((id) => id !== "me");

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
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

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
      data-theme="dark"
      className="sticky top-0 z-40 text-ink-900"
      onBlur={(e) => {
        // Tabbing out of the header closes the panel.
        if (open && !e.currentTarget.contains(e.relatedTarget as Node | null)) close();
      }}
    >
      <div
        className={[
          "relative border-b bg-night transition-colors duration-200",
          scrolled || open ? "border-ink-200" : "border-transparent",
        ].join(" ")}
      >
        <nav
          aria-label="Primary"
          className="flex h-14 items-center gap-2 px-5 md:h-16 md:px-[max(1.25rem,3.5vw)]"
        >
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5"
            aria-label="ScriptureID home"
          >
            <Logo size={32} className="shrink-0" />
            <span className="font-display text-[1.45rem] leading-none text-ink-900">
              ScriptureID
            </span>
          </Link>

          {/* Desktop rooms */}
          <ul className="ml-3 hidden items-center lg:flex xl:ml-8">
            {MENU_ORDER.map((id) => {
              const section = getSection(id);
              const isActive = current === id;
              const isOpen = open === id;
              const base =
                "relative inline-flex h-16 items-center gap-2 px-3 text-[15px] font-medium transition-colors duration-150";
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
                    <RoomWindow
                      room={id}
                      className={`lancet h-9 w-[13px] ${isOpen || isActive ? "" : "opacity-70"}`}
                    />
                    {label[id]}
                    {isActive && (
                      <span
                        aria-hidden
                        className="absolute inset-x-0 bottom-0 h-[3px] bg-flame-700"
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
              className="hidden h-10 items-center gap-2 border border-ink-300 pl-3 pr-2 text-sm text-ink-500 transition-colors hover:border-ink-900 hover:text-ink-900 2xl:inline-flex"
              aria-label={t.nav.search}
            >
              <Glyph id="search" size={15} strokeWidth={1.8} />
              <span className="w-36 truncate text-left">{t.nav.jump}</span>
              <span className="kbd">{apple ? "⌘" : "Ctrl"} K</span>
            </button>
            <button
              type="button"
              onClick={() => openPalette()}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-ink-100 hover:text-ink-900 2xl:hidden"
              aria-label={t.nav.search}
              title={t.nav.search}
            >
              <Glyph id="search" size={19} strokeWidth={1.8} />
            </button>

            <ThemeSwitch />

            {mounted && !profile.stage && (
              <Link
                href="/start"
                className="btn btn-primary btn-sm hidden h-9 px-4 text-sm md:inline-flex"
              >
                {t.nav.start}
              </Link>
            )}

            <button
              type="button"
              onClick={() => openMenu()}
              aria-label={t.nav.explore}
              aria-haspopup="dialog"
              className="inline-flex h-10 w-10 items-center justify-center text-ink-700 hover:bg-ink-100 hover:text-ink-900 lg:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M4 8h16M4 16h16" />
              </svg>
            </button>

            {/* Personal menu */}
            <div
              className="hidden lg:block"
              onMouseEnter={() => hoverOpen("me")}
              onMouseLeave={scheduleClose}
            >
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
          className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[3px] origin-left bg-flame-700 opacity-0 transition-opacity duration-300"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Mega panel */}
      {panelSection && (
        <div
          id="mega-panel"
          ref={panelRef}
          data-theme="light"
          className="absolute inset-x-0 top-full hidden text-ink-900 lg:block"
          onMouseEnter={() => {
            if (closeTimer.current) clearTimeout(closeTimer.current);
            closeTimer.current = null;
          }}
          onMouseLeave={scheduleClose}
        >
          <div className="mx-auto max-w-6xl px-5">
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
    <div className="animate-drop-in overflow-hidden border-2 border-t-0 border-ink-900 bg-card">
      <div key={section.id} className="grid animate-fade-in grid-cols-12">
        {/* The window of this room */}
        <div
          data-theme="dark"
          className="relative col-span-3 flex flex-col overflow-hidden bg-night text-ink-900"
        >
          <Pane name={`room-${section.id}`} className="h-40 [&_img]:!object-[50%_26%]" />
          <div className="flex flex-1 flex-col p-6">
            <div className="font-display text-3xl leading-tight">
              {greetingName ? `Peace, ${greetingName}.` : title}
            </div>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-600">{section.blurb}</p>
            <div className="mt-auto flex flex-wrap gap-2 pt-6">
              <Link href={section.href} className="btn btn-primary btn-sm">
                Open {section.title}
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
        </div>

        {/* Link columns */}
        <div
          className="col-span-9 grid gap-x-5 gap-y-6 p-6"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {section.groups.map((group) => (
            <div key={group.id} className="min-w-0">
              <div className="mb-2 text-sm font-semibold text-ink-500">{group.title}</div>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const here = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={here ? "page" : undefined}
                        className={[
                          "group/item -mx-2 flex items-center gap-3 p-1.5 transition-colors",
                          here ? "bg-flame-50" : "hover:bg-ink-100/70 focus-visible:bg-ink-100/70",
                        ].join(" ")}
                      >
                        <Pane href={item.href} className="h-11 w-11 shrink-0" />
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5 text-[15px] font-semibold leading-tight text-ink-900">
                            <span className="truncate">{item.title}</span>
                            {item.badge && (
                              <span className="shrink-0 text-xs font-normal text-flame-700">
                                {item.badge}
                              </span>
                            )}
                          </span>
                          <span
                            className="mt-0.5 block truncate text-[13px] text-ink-500"
                            title={item.desc}
                          >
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
          {SECTIONS.reduce(
            (n, s) => n + s.groups.reduce((m, g) => m + g.items.filter((i) => !i.alias).length, 0),
            0,
          )}{" "}
          pages in seven sections.
        </span>
        <span className="flex shrink-0 items-center gap-4">
          <button type="button" onClick={() => openPalette()} className="hover:text-ink-900">
            Search everything
          </button>
          <Link href="/explore" className="text-flame-700 hover:underline">
            Explore the whole platform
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
