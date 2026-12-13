"use client";

import { useCallback, useMemo } from "react";
import { useProfile, type SavedItem } from "@/lib/profile";

/* ──────────────────────────────────────────────────────────────────
   Saved — keep any page or verse for later.

   Stored inside the on-device profile (so it rides along with the
   optional cloud sync and with device-to-device transfer). No counts,
   no badges for collecting — just a shelf.
────────────────────────────────────────────────────────────────── */

export function useSaved() {
  const { profile, update, mounted } = useProfile();
  const saved = useMemo(() => profile.saved ?? [], [profile.saved]);

  const isSaved = useCallback((id: string) => saved.some((s) => s.id === id), [saved]);

  const save = useCallback(
    (item: Omit<SavedItem, "savedAt">) => {
      if (saved.some((s) => s.id === item.id)) return;
      update({ saved: [{ ...item, savedAt: new Date().toISOString() }, ...saved] });
    },
    [saved, update],
  );

  const remove = useCallback(
    (id: string) => {
      update({ saved: saved.filter((s) => s.id !== id) });
    },
    [saved, update],
  );

  const toggle = useCallback(
    (item: Omit<SavedItem, "savedAt">): boolean => {
      if (saved.some((s) => s.id === item.id)) {
        update({ saved: saved.filter((s) => s.id !== item.id) });
        return false;
      }
      update({ saved: [{ ...item, savedAt: new Date().toISOString() }, ...saved] });
      return true;
    },
    [saved, update],
  );

  const setNote = useCallback(
    (id: string, note: string) => {
      update({ saved: saved.map((s) => (s.id === id ? { ...s, note: note.trim() || undefined } : s)) });
    },
    [saved, update],
  );

  return { saved, isSaved, save, remove, toggle, setNote, mounted };
}

/** The page title without the site suffix — what we store for a saved page. */
export function cleanTitle(raw: string): string {
  return raw
    .replace(/\s+[—–-]\s+Scripture Theory.*$/i, "")
    .replace(/^Scripture Theory\s+[—–-]\s+/i, "")
    .trim();
}
