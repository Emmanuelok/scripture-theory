"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HighlightColor } from "@/components/bible/highlights";
import type { BundledId } from "@/data/bible/translations";
import { bundledTranslations } from "@/data/bible/translations";
import { SLOT_CHANGE_EVENT, slotKey } from "@/lib/slots";

/** A Bible somebody is writing in for somebody else. Kept on this device until it is handed over. */
export type MarginNote = { id: string; b: string; c: number; v: number; k: HighlightColor; t: string };
export type LeftBible = { id: string; to: string; from: string; bible: BundledId; glass: string; letter: string; sign: string; hint: string; notes: MarginNote[]; made?: string };

const KEY = "scripture-theory-leave";
export const COVERS = ["handed-down", "lamp-stand", "shepherd", "vine", "ark", "stars", "name-book", "sun-wings", "home-road", "parenting"];
export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const blank = (): LeftBible => ({ id: newId(), to: "", from: "", bible: "BSB", glass: COVERS[0], letter: "", sign: "", hint: "", notes: [] });

export function loadLeft(): LeftBible[] {
  try {
    const l = JSON.parse(localStorage.getItem(slotKey(KEY)) ?? "[]") as Partial<LeftBible>[];
    return Array.isArray(l) ? l.filter((x) => x && typeof x.id === "string").map((x) => ({
      ...blank(), ...x,
      bible: (bundledTranslations as string[]).includes(x.bible ?? "") ? (x.bible as BundledId) : "BSB",
      notes: Array.isArray(x.notes) ? x.notes : [],
    }) as LeftBible) : [];
  } catch {
    return [];
  }
}
/** False when this device has no room left: the page says so rather than losing words quietly. */
export function saveLeft(list: LeftBible[]): boolean {
  try {
    localStorage.setItem(slotKey(KEY), JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}
export function useLeft() {
  const [list, setList] = useState<LeftBible[] | null>(null);
  const [full, setFull] = useState(false);
  const now = useRef<LeftBible[]>([]);
  const wait = useRef<number | undefined>(undefined);
  /** Written down a moment after the typing pauses, and at once when the page is left. */
  const keep = useCallback(() => {
    if (wait.current === undefined) return;
    window.clearTimeout(wait.current);
    wait.current = undefined;
    setFull(!saveLeft(now.current));
  }, []);
  const put = useCallback((next: LeftBible[]) => {
    now.current = next;
    setList(next);
    window.clearTimeout(wait.current);
    wait.current = window.setTimeout(keep, 400);
  }, [keep]);
  useEffect(() => {
    const load = () => { if (wait.current === undefined) setList((now.current = loadLeft())); };
    const hide = () => { if (document.visibilityState === "hidden") keep(); };
    load();
    window.addEventListener(SLOT_CHANGE_EVENT, load);
    window.addEventListener("storage", load);
    window.addEventListener("pagehide", keep);
    document.addEventListener("visibilitychange", hide);
    return () => {
      keep();
      window.removeEventListener(SLOT_CHANGE_EVENT, load);
      window.removeEventListener("storage", load);
      window.removeEventListener("pagehide", keep);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [keep]);
  const change = useCallback((id: string, f: (b: LeftBible) => LeftBible | null) => put(now.current.flatMap((b) => (b.id === id ? f(b) ?? [] : b))), [put]);
  const add = useCallback((b: LeftBible) => put([b, ...now.current]), [put]);
  return { list, change, add, full };
}
