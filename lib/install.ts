"use client";

import { useEffect, useState } from "react";
import { localDayKey } from "@/lib/date-helpers";

/* ──────────────────────────────────────────────────────────────────
   Keeping ScriptureID on a home screen.

   It is offered once in all, to somebody who has come back on three days
   and opened a dozen pages, and only on a page where nothing is being read,
   prayed or said. After that it waits on /me for whoever wants it.
────────────────────────────────────────────────────────────────── */

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
export type Visits = { days: string[]; pages: number; asked?: string };

const VISITS_KEY = "scripture-theory-install-visits";
const OLD_KEY = "scripture-theory-install-dismissed";
const INSTALLED_KEY = "scripture-theory-installed";
const DAYS = 3;
const PAGES = 12;
/** The rooms where a person is only looking around. Everywhere else is left in peace. */
const CALM = new Set(["/", "/today", "/me", "/explore"]);

export function countVisit(v: Visits, day: string): Visits {
  return { ...v, pages: v.pages + 1, days: v.days.includes(day) ? v.days : [...v.days, day].slice(-DAYS) };
}
export const mayAsk = (v: Visits, path: string) => !v.asked && CALM.has(path) && v.days.length >= DAYS && v.pages >= PAGES;

export function loadVisits(): Visits {
  try {
    const v = JSON.parse(localStorage.getItem(VISITS_KEY) ?? "null") as Partial<Visits> | null;
    // somebody who said "not now" to the old box has been asked
    const asked = v?.asked ?? localStorage.getItem(OLD_KEY) ?? undefined;
    return { days: Array.isArray(v?.days) ? v.days : [], pages: Number(v?.pages) || 0, ...(asked ? { asked } : {}) };
  } catch {
    return { days: [], pages: 0, asked: "unknown" };
  }
}
export function saveVisits(v: Visits) {
  try { localStorage.setItem(VISITS_KEY, JSON.stringify(v)); } catch {}
}
export const visitToday = () => { const v = countVisit(loadVisits(), localDayKey()); saveVisits(v); return v; };

const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && "ontouchend" in document);
const standsAlone = () => window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as { standalone?: boolean }).standalone);

// The browser offers its event once per page load, perhaps before anything asks for it.
let held: InstallEvent | null = null;
const HELD = "scripture-theory:install-ready";
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); held = e as InstallEvent; window.dispatchEvent(new Event(HELD)); });
  window.addEventListener("appinstalled", () => { held = null; try { localStorage.setItem(INSTALLED_KEY, "1"); } catch {} window.dispatchEvent(new Event(HELD)); });
}

/** "press": one press adds it. "share": an iPhone, where the reader does it from the Share button. null: not on this browser, or already there. */
export function useInstall(): { way: "press" | "share" | null; install: () => Promise<void> } {
  const [way, setWay] = useState<"press" | "share" | null>(null);
  useEffect(() => {
    const look = () => setWay(standsAlone() ? null : held ? "press" : isIos() ? "share" : null);
    look();
    window.addEventListener(HELD, look);
    return () => window.removeEventListener(HELD, look);
  }, []);
  const install = async () => {
    const e = held;
    if (!e) return;
    held = null;
    try { await e.prompt(); await e.userChoice; } catch {}
    window.dispatchEvent(new Event(HELD));
  };
  return { way, install };
}
