"use client";

import { useEffect } from "react";
import { maybeShowVerseNotification } from "@/lib/verse-reminder";

/**
 * Shows the verse of the day on the first visit of a new day, for
 * readers who turned it on. Silent otherwise. Also checks again when
 * the tab comes back into view, so a tab left open overnight catches
 * the new verse.
 */
export default function DailyVerseNotifier() {
  useEffect(() => {
    const check = () => {
      if (document.visibilityState === "visible") void maybeShowVerseNotification();
    };
    check();
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, []);
  return null;
}
