"use client";

import { useCallback, useEffect, useState } from "react";
import { canon, getBook, type BookMeta } from "@/data/bible/canon";
import { DEFAULT_TRANSLATION, type TranslationId } from "@/data/bible/translations";
import { parseReference } from "@/lib/reference";
import { slotKey, SLOT_CHANGE_EVENT } from "@/lib/slots";

/* ──────────────────────────────────────────────────────────────────
   Bible reading — what this device remembers about your reading.

     · last-read   the chapter you had open most recently (written by
                   the reader; the original key, unchanged)
     · read        chapters you chose to mark as read, per book

   Both are per-walk (slot) and never leave the device. There are no
   streaks or tallies here — only "where was I?" and "have I read this?".
────────────────────────────────────────────────────────────────── */

export type LastRead = {
  bookId: string;
  bookName: string;
  chapter: number;
  translation: string;
  at: string;
};

/** bookId → chapters marked as read (ascending). */
export type ReadMap = Record<string, number[]>;

const LAST_READ_BASE = "scripture-theory-last-read";
const READ_BASE = "scripture-theory-bible-read";
export const READ_EVENT = "scripture-theory:bible-read-change";

export function loadLastRead(): LastRead | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(slotKey(LAST_READ_BASE));
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<LastRead>;
    if (!p || typeof p.bookId !== "string" || typeof p.chapter !== "number") return null;
    const book = getBook(p.bookId);
    if (!book || p.chapter < 1 || p.chapter > book.chapters) return null;
    return {
      bookId: p.bookId,
      bookName: p.bookName || book.name,
      chapter: p.chapter,
      translation: p.translation || "WEB",
      at: p.at || "",
    };
  } catch {
    return null;
  }
}

export const TRANSLATION_PREF = "scripture-theory-translation";

/**
 * The Bible this reader opens. What they chose, else what they were last
 * reading, else the default — so somebody who has read the WEB here for a year
 * keeps it, and their highlights in it, though new readers begin with the BSB.
 */
export function chosenTranslation(available: readonly TranslationId[]): TranslationId {
  const can = (id: string | null | undefined): id is TranslationId => Boolean(id && (available as readonly string[]).includes(id));
  let pref: string | null = null;
  try {
    pref = window.localStorage.getItem(TRANSLATION_PREF);
  } catch {
    /* storage off: the default it is */
  }
  if (can(pref)) return pref;
  const last = loadLastRead()?.translation;
  return can(last) ? last : DEFAULT_TRANSLATION;
}

export function saveLastRead(entry: Omit<LastRead, "at">) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      slotKey(LAST_READ_BASE),
      JSON.stringify({ ...entry, at: new Date().toISOString() }),
    );
  } catch {
    /* storage full or disabled — remembering your place is a nicety */
  }
}

export function loadReadMap(): ReadMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(slotKey(READ_BASE));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: ReadMap = {};
    for (const [bookId, list] of Object.entries(parsed as Record<string, unknown>)) {
      if (!Array.isArray(list)) continue;
      const clean = list.filter((n): n is number => Number.isInteger(n) && n > 0);
      if (clean.length) out[bookId] = clean;
    }
    return out;
  } catch {
    return {};
  }
}

export function setChapterRead(bookId: string, chapter: number, read: boolean): ReadMap {
  const map = loadReadMap();
  const set = new Set(map[bookId] ?? []);
  if (read) set.add(chapter);
  else set.delete(chapter);
  if (set.size) map[bookId] = Array.from(set).sort((a, b) => a - b);
  else delete map[bookId];
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(slotKey(READ_BASE), JSON.stringify(map));
      window.dispatchEvent(new CustomEvent(READ_EVENT));
    } catch {
      /* best-effort */
    }
  }
  return map;
}

/** Forget every read mark for one book. */
export function clearBookRead(bookId: string): ReadMap {
  const map = loadReadMap();
  delete map[bookId];
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(slotKey(READ_BASE), JSON.stringify(map));
      window.dispatchEvent(new CustomEvent(READ_EVENT));
    } catch {
      /* best-effort */
    }
  }
  return map;
}

/** Live view of the on-device reading record. */
export function useBibleReading() {
  const [read, setRead] = useState<ReadMap>({});
  const [last, setLast] = useState<LastRead | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setRead(loadReadMap());
      setLast(loadLastRead());
    };
    refresh();
    setMounted(true);
    window.addEventListener(READ_EVENT, refresh);
    window.addEventListener(SLOT_CHANGE_EVENT, refresh);
    return () => {
      window.removeEventListener(READ_EVENT, refresh);
      window.removeEventListener(SLOT_CHANGE_EVENT, refresh);
    };
  }, []);

  const isRead = useCallback(
    (bookId: string, chapter: number) => Boolean(read[bookId]?.includes(chapter)),
    [read],
  );

  const toggle = useCallback((bookId: string, chapter: number): boolean => {
    const now = !loadReadMap()[bookId]?.includes(chapter);
    setRead(setChapterRead(bookId, chapter, now));
    return now;
  }, []);

  return { read, last, mounted, isRead, toggle };
}

/** "3h ago", "2d ago" — short and quiet. Empty string when unknown. */
export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (!iso || Number.isNaN(then)) return "";
  const mins = Math.floor((Date.now() - then) / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

/* ──────────────────────────────────────────────────────────────────
   Forgiving reference lookup for "go to" boxes.

   lib/reference.ts needs a full book name or its standard abbreviation.
   People type less: "rom 8", "jn 3 16", "1thess 5", or just "ruth".
────────────────────────────────────────────────────────────────── */

const SHORTHAND: Record<string, string> = {
  gn: "genesis",
  ex: "exodus",
  lv: "leviticus",
  nm: "numbers",
  dt: "deuteronomy",
  jdg: "judges",
  psa: "psalms",
  pss: "psalms",
  prv: "proverbs",
  qoh: "ecclesiastes",
  sos: "songofsongs",
  songofsolomon: "songofsongs",
  canticles: "songofsongs",
  mt: "matthew",
  mk: "mark",
  mrk: "mark",
  lk: "luke",
  jn: "john",
  jhn: "john",
  rm: "romans",
  php: "philippians",
  phm: "philemon",
  jas: "james",
  jms: "james",
  rv: "revelation",
  revelations: "revelation",
  "1jn": "1john",
  "2jn": "2john",
  "3jn": "3john",
  "1pt": "1peter",
  "2pt": "2peter",
};

function squash(s: string): string {
  return s.toLowerCase().replace(/[.\s]+/g, "");
}

/** Books whose name, abbreviation or id starts with (or contains) the query. */
export function matchBooks(query: string): BookMeta[] {
  const q = squash(query);
  if (!q) return canon;
  const direct = SHORTHAND[q];
  const starts: BookMeta[] = [];
  const contains: BookMeta[] = [];
  for (const b of canon) {
    const name = squash(b.name);
    const abbrev = squash(b.abbrev);
    if (b.id === direct || name === q || abbrev === q || b.id === q) {
      starts.unshift(b);
    } else if (name.startsWith(q) || abbrev.startsWith(q) || b.id.startsWith(q)) {
      starts.push(b);
    } else if (q.length >= 2 && name.includes(q)) {
      contains.push(b);
    }
  }
  return [...starts, ...contains];
}

function fromStrict(input: string): ResolvedRef | null {
  const p = parseReference(input);
  const book = p && getBook(p.bookId);
  if (!p || !book) return null;
  return p.verse !== undefined
    ? {
        book,
        chapter: p.chapter,
        verse: p.verse,
        label: `${book.name} ${p.chapter}:${p.verse}`,
        href: `/verse/${book.id}/${p.chapter}/${p.verse}`,
      }
    : {
        book,
        chapter: p.chapter,
        label: `${book.name} ${p.chapter}`,
        href: `/bible/${book.id}/${p.chapter}`,
      };
}

export type ResolvedRef = {
  book: BookMeta;
  chapter?: number;
  verse?: number;
  /** Human label: "Romans 8", "John 3:16", "Ruth". */
  label: string;
  href: string;
};

/**
 * Turn loose input into a destination. A bare book goes to the book page,
 * "book chapter" to the reader, "book chapter:verse" to the verse page
 * (the same rule as referenceHref).
 */
export function resolveReference(input: string): ResolvedRef | null {
  const s = input.trim();
  if (!s) return null;
  const m = s.match(/^((?:[1-3]\s*)?[^\d:]+?)\s*(?:(\d{1,3})(?:\s*[:.,\s]\s*(\d{1,3}))?)?\s*(?:[-–—]\s*\d+)?$/u);
  if (!m) return fromStrict(s);
  const rawBook = m[1].trim();
  if (!rawBook) return null;
  const chapter = m[2] ? Number(m[2]) : undefined;
  const verse = m[3] ? Number(m[3]) : undefined;

  // Other-language names ("Salmos", "Jean") are known to the strict parser.
  const strict = parseReference(`${rawBook} 1`);
  const book = (strict && getBook(strict.bookId)) || matchBooks(rawBook)[0];
  if (!book) return null;
  // A lone letter is not a reference yet.
  if (squash(rawBook).length < 2 && chapter === undefined) return null;

  if (chapter === undefined) {
    return { book, label: book.name, href: `/bible/${book.id}` };
  }
  if (chapter < 1 || chapter > book.chapters) return null;
  if (verse === undefined || verse < 1) {
    return { book, chapter, label: `${book.name} ${chapter}`, href: `/bible/${book.id}/${chapter}` };
  }
  return {
    book,
    chapter,
    verse,
    label: `${book.name} ${chapter}:${verse}`,
    href: `/verse/${book.id}/${chapter}/${verse}`,
  };
}
