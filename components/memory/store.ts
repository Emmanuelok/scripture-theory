"use client";

import { useCallback, useMemo } from "react";
import { getBook } from "@/data/bible/canon";
import { translations, type TranslationId } from "@/data/bible/translations";
import { courseMemoryVerses } from "@/data/courseMemory";
import { memoryVerses, type MemoryVerse } from "@/data/memory";
import { keptVerse } from "@/lib/memorySchedule";
import { useProfile, type MemoryRecord } from "@/lib/profile";
import { formatReference } from "@/lib/reference";

/* The passages a reader is learning. They live in the profile, on this device, and in the account only with sync on. */

const inCatalog = new Set(memoryVerses.map((v) => v.id));
const ONCE = new Map<string, MemoryVerse>([...courseMemoryVerses, ...memoryVerses].map((v) => [v.id, v]));

export const slugOf = (ref: string) => `custom-${ref.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}`;
/** A verse that already has an id by the same name keeps it, so nobody learns one verse twice. */
export const idFor = (ref: string, known: MemoryVerse[] = []) => known.find((v) => v.ref === ref)?.id ?? [...ONCE.values()].find((v) => v.ref === ref)?.id ?? slugOf(ref);

export function useMemory(extra: MemoryVerse[] = []) {
  const { profile, update, mounted } = useProfile();
  const records = useMemo(() => (mounted ? profile.memory ?? [] : []), [mounted, profile.memory]);
  const byId = useMemo(() => new Map(records.map((r) => [r.verseId, r])), [records]);
  const known = useMemo(() => {
    const m = new Map(ONCE);
    for (const v of extra) if (!m.has(v.id)) m.set(v.id, v);
    // the reader's own copy wins: it may be in another Bible
    for (const r of records) { const v = keptVerse(r); if (v) m.set(r.verseId, { ...v, theme: m.get(r.verseId)?.theme ?? v.theme }); }
    return m;
  }, [extra, records]);
  const save = useCallback((...next: MemoryRecord[]) => { const ids = new Set(next.map((r) => r.verseId)); update({ memory: [...records.filter((r) => !ids.has(r.verseId)), ...next] }); }, [records, update]);
  const remove = useCallback((id: string) => update({ memory: records.filter((r) => r.verseId !== id) }), [records, update]);
  return { ready: mounted, records, byId, known, save, remove };
}

export const fresh = (v: MemoryVerse, now = new Date()): MemoryRecord => ({ verseId: v.id, startedAt: now.toISOString(), attempts: 0, level: "reading", ...(inCatalog.has(v.id) && v.translation === "WEB" ? {} : { ref: v.ref, text: v.text, from: v.translation || undefined }) });

type Read = { ok: boolean; error?: string; passages?: { reference: string; book: string; verses: { c: number; v: number; t: string }[] }[] };
/** Passages by reference, in one Bible: "Psalm 23; John 3:16-17". */
export async function fetchPassages(refs: string, bible: TranslationId): Promise<MemoryVerse[]> {
  const r = await fetch(`/api/bible/passage?ref=${encodeURIComponent(refs)}&version=${bible}`);
  const j = (await r.json().catch(() => ({ ok: false }))) as Read;
  if (!j.ok || !j.passages) throw new Error(j.error ?? "That passage was not found.");
  return j.passages.flatMap((p) => {
    const words = p.verses.map((x) => x.t).filter(Boolean).join(" ").trim(), first = p.verses[0], last = p.verses.at(-1);
    if (!words || !first || !last) return [];
    const whole = /^[^:]+$/.test(p.reference), ref = whole ? p.reference : formatReference(getBook(p.book)?.name ?? p.book, { chapter: first.c, verse: first.v }, { chapter: last.c, verse: last.v });
    return [{ id: idFor(ref), ref, text: words, translation: bible, theme: "discipleship" as const, why: "" }];
  });
}

/** Every Bible that may be kept, by language: English first, then in order of the alphabet. */
export const BIBLES = (() => {
  const by = new Map<string, TranslationId[]>();
  for (const t of Object.values(translations)) if (t.bundled) by.set(t.language, [...(by.get(t.language) ?? []), t.id]);
  return [...by].sort(([a], [b]) => (a === "English" ? -1 : b === "English" ? 1 : a.localeCompare(b)));
})();
export const bibleOf = (v: MemoryVerse) => (v.translation ? translations[v.translation] : undefined);
export const langOf = (v: MemoryVerse) => ({ lang: bibleOf(v)?.iso ?? "en", dir: bibleOf(v)?.dir ?? ("ltr" as const) });
