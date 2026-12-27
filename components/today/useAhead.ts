"use client";

import { useEffect, useState } from "react";
import type { TranslationId } from "@/data/bible/translations";
import { richChapter } from "@/lib/bible-study";
import { chaptersOf } from "@/lib/plan-schedule";
import { slotKey } from "@/lib/slots";
import { psalmFor } from "@/lib/walk";

const KEY = "scripture-theory-ahead";
export const DAYS_AHEAD = 7;

/** The chapters the next days will ask for: the plan's coming readings and each evening's psalm. */
export function chaptersAhead(now: Date, coming: string[]): { book: string; chapter: number }[] {
  const seen = new Set<string>(), out: { book: string; chapter: number }[] = [];
  const add = (book: string, chapter: number) => { const k = `${book}/${chapter}`; if (!seen.has(k)) { seen.add(k); out.push({ book, chapter }); } };
  for (const ref of coming.slice(0, DAYS_AHEAD)) for (const c of chaptersOf(ref).slice(0, 5)) add(c.bookId, c.chapter);
  for (let i = 0; i < DAYS_AHEAD; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i); add("psalms", psalmFor(d.getDate(), d.getMonth())); }
  return out;
}

/** Quietly fetches the coming week once a day, so the service worker keeps it. True once the week is on this device. */
export function useAhead(bible: TranslationId, day: string, now: Date, coming: string[]): boolean {
  const [ready, setReady] = useState(false);
  const want = [bible, day, coming.slice(0, DAYS_AHEAD).join(";")].join("|");
  useEffect(() => {
    let live = true;
    const key = slotKey(KEY);
    try { if (localStorage.getItem(key) === want) { setReady(true); return; } } catch {}
    setReady(false);
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    // without a service worker in charge nothing would be kept, and a reader saving data didn't ask for this
    if (saver || !navigator.onLine || !navigator.serviceWorker?.controller) return;
    const t = window.setTimeout(async () => {
      for (const c of chaptersAhead(now, coming)) {
        if (!live || !(await richChapter(bible, c.book, c.chapter))) return;
      }
      try { localStorage.setItem(key, want); } catch {}
      if (live) setReady(true);
    }, 6000);
    return () => { live = false; window.clearTimeout(t); };
    // the day, the Bible and the coming readings are all in `want`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [want]);
  return ready;
}
