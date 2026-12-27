"use client";

import { useEffect, useMemo, useState } from "react";
import type { TranslationId } from "@/data/bible/translations";
import { richChapter } from "@/lib/bible-study";
import { chaptersOf, type ChapterRef } from "@/lib/plan-schedule";
import { parseReference } from "@/lib/reference";
import { slotKey } from "@/lib/slots";
import { gospelsFrom, lay, PACE, piecesOf, psalmFor, shapeOf, type Minutes, type Piece, type Walk } from "@/lib/walk";

const PLACE = "scripture-theory-walk-place";
const CHOICE = "scripture-theory-walk";

/** Where the plan's reading goes on, when a short time ended before it did. */
export type PlacePlan = { plan: string; day: number; book: string; chapter: number; verse: number };
const read = <T,>(key: string): T | null => { try { return JSON.parse(localStorage.getItem(slotKey(key)) ?? "null") as T | null; } catch { return null; } };
const write = (key: string, v: unknown) => { try { if (v === null) localStorage.removeItem(slotKey(key)); else localStorage.setItem(slotKey(key), JSON.stringify(v)); } catch {} };
export const loadPlace = (plan: string, day: number) => { const p = read<PlacePlan>(PLACE); return p && p.plan === plan && p.day === day ? p : null; };
export const savePlace = (p: PlacePlan | null) => write(PLACE, p);
export const loadChoice = () => read<{ minutes: Minutes; aloud: boolean }>(CHOICE) ?? { minutes: 15 as Minutes, aloud: false };
export const saveChoice = (c: { minutes: Minutes; aloud: boolean }) => write(CHOICE, c);

/** The verses of one chapter that a plan's reference asks for: "John 1:19–51" is not all of John 1. */
export function spanIn(reference: string, c: ChapterRef): [number, number] {
  for (const part of reference.split(/[;+]/)) {
    const p = parseReference(part.trim());
    if (!p?.verse || p.bookId !== c.bookId) continue;
    const m = /:(\d+)\s*[–—-]\s*(?:(\d+):)?(\d+)\s*$/.exec(part);
    const last = m?.[2] ? Number(m[2]) : p.chapter;
    const to = m ? Number(m[3]) : p.verse;
    if (c.chapter === p.chapter && c.chapter === last) return [p.verse, to];
    if (c.chapter === p.chapter) return [p.verse, 200];
    if (c.chapter === last) return [1, to];
  }
  return [1, 200];
}

export type WalkWants = { bible: TranslationId; plan: string; day: number; reference: string; dayOfMonth: number; month: number; dayOfYear: number; verse: boolean; people: { id: string; name: string; note?: string }[] };

/** Fetches only as many chapters as the minutes can hold, then lays them out. Chapters already read here come back without a connection. */
export function useWalk(want: WalkWants | null, minutes: Minutes, aloud: boolean): { walk: Walk | null; place: PlacePlan | null } {
  const [text, setText] = useState<{ key: string; psalm: Piece[]; word: Piece[]; gospel: Piece[] } | null>(null);
  const place = useMemo(() => (want ? loadPlace(want.plan, want.day) : null), [want]);
  const key = want ? [want.bible, want.reference, want.plan, want.day, minutes, aloud, place?.chapter, place?.verse, want.dayOfYear].join("|") : "";
  useEffect(() => {
    if (!want) return;
    const ctl = new AbortController();
    const pace = aloud ? PACE.aloud : PACE.quiet, s = shapeOf(minutes);
    const get = async (list: { book: string; chapter: number; from?: number; to?: number }[], words: number) => {
      const out: Piece[] = [];
      for (const c of list) {
        if (out.reduce((n, p) => n + p.words, 0) > words) break;
        const r = await richChapter(want.bible, c.book, c.chapter, ctl.signal);
        if (!r) break;
        out.push(...piecesOf(c.book, c.chapter, r.blocks, c.from, c.to));
      }
      return out;
    };
    const plan = chaptersOf(want.reference);
    const asked = plan.map((c) => { const [from, to] = spanIn(want.reference, c); return { book: c.bookId, chapter: c.chapter, from, to }; });
    const at = place ? asked.findIndex((c) => c.book === place.book && c.chapter === place.chapter) : -1;
    const left = at < 0 || !place ? asked : asked.slice(at).map((c, i) => (i ? c : { ...c, from: Math.max(c.from, place.verse) }));
    const wordMost = (s.word + s.psalm) * pace;
    void Promise.all([
      s.psalm ? get([{ book: "psalms", chapter: psalmFor(want.dayOfMonth, want.month) }], 1) : [],
      get(left, wordMost),
      s.gospel ? get(gospelsFrom(want.dayOfYear, (s.gospel + s.word) * pace, plan.map((c) => ({ book: c.bookId, chapter: c.chapter }))), (s.gospel + s.word) * pace) : [],
    ]).then(([psalm, word, gospel]) => { if (!ctl.signal.aborted) setText({ key, psalm, word, gospel }); });
    return () => ctl.abort();
    // everything it depends on is in the key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const walk = useMemo(() => (text && want && text.key === key ? lay({ minutes, aloud, ...text, verse: want.verse, people: want.people }) : null), [text, want, key, minutes, aloud]);
  return { walk, place };
}
