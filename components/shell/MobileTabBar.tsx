"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { RoomWindow } from "@/components/ui/Glass";
import { useUI } from "@/lib/useUI";
import { getSection } from "@/lib/site-map";
import { ROOM_ORDER, roomFor } from "@/lib/windows";
import { closeMenu } from "@/lib/shell";

/* ──────────────────────────────────────────────────────────────────
   MobileTabBar — the seven windows, always under your thumb.

   One tab per room, in the order of the days of creation. The window
   you are standing under is lit; the others wait. Search and the full
   menu sit in the header, so nothing is more than two taps away.

   The bar reserves its own height through the --bottom-nav variable
   (globals.css); fixed bars elsewhere in the app sit on top of it.
   It steps aside while the on-screen keyboard is up.
────────────────────────────────────────────────────────────────── */

export default function MobileTabBar() {
  const pathname = usePathname() ?? "/";
  const { t } = useUI();
  const [typing, setTyping] = useState(false);
  const room = roomFor(pathname);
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

  return (
    <nav
      data-tabbar
      data-theme="dark"
      aria-label="Rooms"
      className={[
        "fixed inset-x-0 bottom-0 z-40 border-t border-ink-200 bg-night pb-safe text-ink-900 md:hidden",
        "transition-transform duration-300 ease-out",
        typing ? "translate-y-full" : "translate-y-0",
      ].join(" ")}
    >
      <ul className="mx-auto flex h-[4.75rem] max-w-md justify-between px-2">
        {ROOM_ORDER.map((id) => {
          const active = room === id;
          return (
            <li key={id} className="min-w-0 flex-auto">
              <Link
                href={getSection(id).href}
                aria-current={active ? "page" : undefined}
                onClick={() => closeMenu()}
                className="flex h-full w-full flex-col items-center justify-center gap-1.5"
              >
                <RoomWindow
                  room={id}
                  className={`lancet tab-lancet h-10 w-[20px] transition-opacity duration-300 ${active || !room ? "" : "opacity-50"}`}
                />
                <span
                  className={`whitespace-nowrap text-[0.8125rem] leading-none tracking-[-0.01em] ${active ? "font-semibold text-ink-900" : "font-medium text-ink-600"}`}
                >
                  {t.nav[id]}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
