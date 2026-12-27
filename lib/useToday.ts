"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { localDayKey } from "@/lib/date-helpers";

/**
 * A reactive "now" for the user's wall clock. Re-renders when:
 *   • the reader's own day rolls over (a timer set for just after midnight)
 *   • the tab is re-foregrounded after being hidden (Page Visibility API)
 *   • the window regains focus
 *
 * Use this anywhere a component renders today-keyed content so the user
 * isn't frozen on whatever date the component first mounted with — the
 * common bug being `useMemo(() => new Date(), [])` returning stale data
 * to a user whose tab has been open for hours.
 *
 * The hook returns a fresh `Date` on every refresh. Day-of-year derived
 * content (today's verse, today's nation, today's devotional) updates
 * automatically as the date changes.
 */
export function useToday(): Date {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    function refresh() {
      if (!cancelled) setNow(new Date());
    }

    function scheduleNextDay() {
      const next = new Date();
      // 30 seconds into the reader's next day, to safely cross the boundary
      next.setHours(24, 0, 30, 0);
      const ms = Math.max(1000, next.getTime() - Date.now());
      timer = setTimeout(() => {
        refresh();
        scheduleNextDay();
      }, ms);
    }

    function onVisible() {
      if (document.visibilityState === "visible") refresh();
    }

    scheduleNextDay();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", refresh);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  return now;
}

/**
 * Same as useToday() but returns the YYYY-MM-DD of the reader's own day — useful
 * for comparing "is this today" without re-rendering on every minute tick.
 */
export function useTodayKey(): string {
  const now = useToday();
  return localDayKey(now);
}

/**
 * Polls the wall clock at a coarse interval (default 5 min) and re-renders
 * when the value passed through `derive` changes — for time-of-day
 * adaptive UI without re-rendering on every minute.
 */
export function useTimeBand<T>(derive: (d: Date) => T, intervalMs = 5 * 60_000): T {
  const today = useToday();
  const [band, setBand] = useState<T>(() => derive(today));

  useEffect(() => {
    setBand(derive(new Date()));
    const i = setInterval(() => {
      setBand((prev) => {
        const next = derive(new Date());
        return Object.is(prev, next) ? prev : next;
      });
    }, intervalMs);
    return () => clearInterval(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intervalMs]);

  // also refresh whenever the UTC day rolls over
  useEffect(() => {
    setBand(derive(today));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today]);

  return band;
}

function watchDay(changed: () => void) {
  const every = window.setInterval(changed, 60_000);
  document.addEventListener("visibilitychange", changed);
  return () => {
    window.clearInterval(every);
    document.removeEventListener("visibilitychange", changed);
  };
}

/**
 * The reader's own calendar day (noon, in UTC fields), for pages made on our
 * server. `made` is the day the server made the page: it stands until the
 * page is awake, and then the reader's own clock takes over.
 */
export function useReaderDay(made: string): Date {
  const key = useSyncExternalStore(watchDay, () => localDayKey(), () => made);
  return useMemo(() => new Date(`${key}T12:00:00Z`), [key]);
}
