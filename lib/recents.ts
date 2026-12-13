"use client";

import { useEffect, useState } from "react";
import { slotKey, SLOT_CHANGE_EVENT } from "@/lib/slots";

/* ──────────────────────────────────────────────────────────────────
   Recents — "jump back in".

   The last pages a believer opened, kept on this device only (never
   synced: it's navigation convenience, not part of their walk). Shown
   in the command palette, the mobile menu and the home page.
────────────────────────────────────────────────────────────────── */

export type Recent = {
  href: string;
  title: string;
  at: string; // ISO
};

const BASE = "scripture-theory-recents";
const MAX = 12;
export const RECENTS_EVENT = "scripture-theory:recents-change";

/** Pages that are plumbing rather than destinations. */
const SKIP = [/^\/$/, /^\/search/, /^\/explore/, /^\/admin/, /^\/offline/, /^\/account/, /^\/saved/];

export function loadRecents(): Recent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(slotKey(BASE));
    const list = raw ? (JSON.parse(raw) as Recent[]) : [];
    return Array.isArray(list) ? list.filter((r) => r && typeof r.href === "string") : [];
  } catch {
    return [];
  }
}

export function recordRecent(href: string, title: string) {
  if (typeof window === "undefined") return;
  if (!title || SKIP.some((re) => re.test(href))) return;
  try {
    const list = loadRecents().filter((r) => r.href !== href);
    list.unshift({ href, title, at: new Date().toISOString() });
    window.localStorage.setItem(slotKey(BASE), JSON.stringify(list.slice(0, MAX)));
    window.dispatchEvent(new CustomEvent(RECENTS_EVENT));
  } catch {
    /* storage full or disabled — recents are a nicety, never an error */
  }
}

export function clearRecents() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(slotKey(BASE));
    window.dispatchEvent(new CustomEvent(RECENTS_EVENT));
  } catch {}
}

export function useRecents(): Recent[] {
  const [list, setList] = useState<Recent[]>([]);
  useEffect(() => {
    const read = () => setList(loadRecents());
    read();
    window.addEventListener(RECENTS_EVENT, read);
    window.addEventListener(SLOT_CHANGE_EVENT, read);
    return () => {
      window.removeEventListener(RECENTS_EVENT, read);
      window.removeEventListener(SLOT_CHANGE_EVENT, read);
    };
  }, []);
  return list;
}
