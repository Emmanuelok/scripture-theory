"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { readPlace, type People, type Place, type Seen } from "@/lib/shared-reading";

export type Line = "joining" | "here" | "lost" | "over" | "none";

/** Follow a reading over one open line; ask again by hand when the line can't be held. */
export function useReading(code: string, bible: string | null): { place: Place | null; people: People; line: Line; setPlace: (p: Place, turn?: number) => void } {
  const [seen, setSeen] = useState<Seen | null>(null);
  const [people, setPeople] = useState<People>({ phones: 0, bibles: [] });
  const [line, setLine] = useState<Line>("joining");
  const turn = useRef(0);

  const take = useCallback((s: Seen) => {
    const place = readPlace(s.place);
    // An answer that left before the last move must not pull the verse back.
    if (!place || s.turn < turn.current) return;
    turn.current = s.turn;
    setSeen({ place, turn: s.turn });
    setLine("here");
  }, []);

  useEffect(() => {
    let live = true, held = false;
    let source: EventSource | null = null;
    let again = 0;
    const look = async () => {
      const r = await fetch(`/api/reading/${code}`, { cache: "no-store" }).catch(() => null);
      if (!live) return;
      if (r?.ok) take((await r.json()) as Seen);
      else if (r?.status === 404) { setLine((l) => (l === "joining" ? "none" : "over")); source?.close(); live = false; return; }
      else setLine((l) => (l === "none" || l === "over" ? l : "lost"));
      if (live && !held) again = window.setTimeout(look, 2500);
    };
    const open = () => {
      source?.close();
      source = new EventSource(`/api/reading/${code}/live${bible ? `?bible=${bible}` : ""}`);
      source.onopen = () => { held = true; window.clearTimeout(again); };
      source.addEventListener("place", (e) => take(JSON.parse((e as MessageEvent).data) as Seen));
      source.addEventListener("people", (e) => setPeople(JSON.parse((e as MessageEvent).data) as People));
      source.addEventListener("over", () => { source?.close(); live = false; setLine("over"); });
      source.onerror = () => {
        held = false;
        window.clearTimeout(again);
        again = window.setTimeout(look, 600);
        // a browser gives up for good when the first answer is an error
        if (source?.readyState === EventSource.CLOSED && live) window.setTimeout(() => live && open(), 6000);
      };
    };
    open();
    // A phone that slept comes back to a dead line that still looks open.
    const wake = () => { if (document.visibilityState === "visible" && live) { open(); void look(); } };
    document.addEventListener("visibilitychange", wake);
    return () => {
      live = false;
      window.clearTimeout(again);
      source?.close();
      document.removeEventListener("visibilitychange", wake);
    };
  }, [code, bible, take]);

  const setPlace = useCallback((place: Place, t?: number) => {
    if (t !== undefined) turn.current = Math.max(turn.current, t);
    setSeen((s) => ({ place, turn: t ?? s?.turn ?? 0 }));
  }, []);
  return { place: seen?.place ?? null, people, line, setPlace };
}

/* the leader's keys, on the leader's device */
const KEYS = "scripture-theory-reading-keys";
export function keyFor(code: string): string | null {
  try {
    return (JSON.parse(localStorage.getItem(KEYS) ?? "{}") as Record<string, string>)[code] ?? null;
  } catch {
    return null;
  }
}
export function rememberKey(code: string, key: string | null) {
  try {
    const all = JSON.parse(localStorage.getItem(KEYS) ?? "{}") as Record<string, string>;
    delete all[code];
    // only the last few: a reading lives for hours, not for years
    const kept = Object.entries(all).slice(-7);
    localStorage.setItem(KEYS, JSON.stringify(Object.fromEntries(key ? [...kept, [code, key]] : kept)));
  } catch {}
}
export const newKey = () => [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, "0")).join("");
