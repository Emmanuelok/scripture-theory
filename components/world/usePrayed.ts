"use client";

import { useCallback, useEffect, useState } from "react";
import { localDayKey } from "@/lib/date-helpers";
import { toast } from "@/lib/shell";

const KEY = "scripture-theory-joined";
const read = (): string[] => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? "{}"); return v.day === localDayKey() && Array.isArray(v.what) ? v.what : []; } catch { return []; } };

/** What this device prayed for today, and how many people everywhere did. Our server keeps only the number. */
export function usePrayed(joined?: Record<string, number>, ask?: string) {
  const [mine, setMine] = useState<string[]>([]), [more, setMore] = useState<Record<string, number>>({});
  useEffect(() => { setMine(read()); }, []);
  useEffect(() => { if (ask) fetch(`/api/prayed?what=${ask}`).then((r) => (r.ok ? r.json() : {})).then((n: Record<string, number>) => setMore((m) => ({ ...m, ...n })), () => {}); }, [ask]);
  const pray = useCallback((what: string) => {
    const next = [...new Set([...read(), what])]; setMine(next);
    try { localStorage.setItem(KEY, JSON.stringify({ day: localDayKey(), what: next })); } catch { /* a private window */ }
    fetch("/api/prayed", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ what }) })
      .then((r) => r.json()).then((r: { ok?: boolean; n?: number }) => { if (r.ok && r.n) setMore((m) => ({ ...m, [what]: r.n! })); }, () => toast("You are offline, so this was not counted"));
  }, []);
  return { pray, done: (what: string) => mine.includes(what), count: (what: string) => Math.max(more[what] ?? 0, joined?.[what] ?? 0) };
}
