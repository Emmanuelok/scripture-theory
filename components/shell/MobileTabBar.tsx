"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Glyph } from "@/components/ui/Glyph";
import { useUI } from "@/lib/useUI";
import { TAB_BAR, activeSection } from "@/lib/site-map";
import { MENU_CLOSED, OPEN_MENU, closeMenu, openMenu } from "@/lib/shell";

/* ──────────────────────────────────────────────────────────────────
   MobileTabBar — the phone's primary navigation.

   Five thumb-reachable destinations, always visible: Today · Bible ·
   Pray · Explore · Me. "Explore" opens the full menu sheet (every room,
   search, settings) instead of navigating, so nothing on the platform
   is more than two taps away.

   The bar reserves its own height through the --bottom-nav variable
   (globals.css); fixed bars elsewhere in the app sit on top of it.
   It steps aside while the on-screen keyboard is up.
────────────────────────────────────────────────────────────────── */

export default function MobileTabBar() {
  const pathname = usePathname() ?? "/";
  const { t } = useUI();
  const [typing, setTyping] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const section = activeSection(pathname);
  // Rooms without their own tab are reached through Explore.
  const activeTab =
    menuOpen || pathname === "/explore"
      ? "explore"
      : section === "today" || section === "bible" || section === "pray" || section === "me"
        ? section
        : section
          ? "explore"
          : null;

  const labels: Record<string, string> = {
    today: t.nav.today,
    bible: t.nav.bible,
    pray: t.nav.pray,
    explore: t.nav.explore,
    me: t.nav.me,
  };

  // Hide while typing so the bar never covers a field or rides the keyboard.
  useEffect(() => {
    const isField = (el: EventTarget | null) => {
      const n = el as HTMLElement | null;
      if (!n || !n.tagName) return false;
      if (n.isContentEditable) return true;
      if (n.tagName === "TEXTAREA" || n.tagName === "SELECT") return true;
      if (n.tagName !== "INPUT") return false;
      const type = (n as HTMLInputElement).type;
      return !["checkbox", "radio", "range", "button", "submit", "file", "color"].includes(type);
    };
    const onIn = (e: FocusEvent) => {
      if (isField(e.target)) setTyping(true);
    };
    const onOut = () => setTyping(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  // Light the Explore tab while the sheet is open.
  useEffect(() => {
    const onOpen = () => setMenuOpen(true);
    const onClose = () => setMenuOpen(false);
    window.addEventListener(OPEN_MENU, onOpen);
    window.addEventListener(MENU_CLOSED, onClose);
    return () => {
      window.removeEventListener(OPEN_MENU, onOpen);
      window.removeEventListener(MENU_CLOSED, onClose);
    };
  }, []);

  return (
    <nav
      data-tabbar
      aria-label="Primary"
      className={[
        "fixed inset-x-0 bottom-0 z-40 border-t border-ink-200 bg-ink-50/95 pb-safe backdrop-blur-xl md:hidden",
        "transition-transform duration-300 ease-out",
        typing ? "translate-y-full" : "translate-y-0",
      ].join(" ")}
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-5">
        {TAB_BAR.map((tab) => {
          const active = activeTab === tab.id;
          const inner = (
            <>
              <span
                className={[
                  "relative grid h-8 w-14 place-items-center rounded-full transition-all duration-300 ease-out",
                  active ? "bg-flame-100 text-flame-700" : "text-ink-500",
                ].join(" ")}
              >
                <Glyph id={tab.glyph} size={21} strokeWidth={active ? 1.9 : 1.5} />
              </span>
              <span
                className={[
                  "mt-0.5 text-[10.5px] leading-none transition-colors",
                  active ? "font-semibold text-ink-900" : "text-ink-500",
                ].join(" ")}
              >
                {labels[tab.id]}
              </span>
            </>
          );
          const cls =
            "flex h-full w-full flex-col items-center justify-center active:scale-95 transition-transform duration-150";
          return (
            <li key={tab.id} className="min-w-0">
              {tab.id === "explore" ? (
                <button
                  type="button"
                  onClick={() => (menuOpen ? closeMenu() : openMenu())}
                  aria-haspopup="dialog"
                  aria-expanded={menuOpen}
                  className={cls}
                >
                  {inner}
                </button>
              ) : (
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => menuOpen && closeMenu()}
                  className={cls}
                >
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
