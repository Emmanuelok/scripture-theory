import type { TranslationId } from "@/data/bible/translations";
import { HIGHLIGHT_COLORS, type HighlightColor } from "@/components/bible/highlights";
import { slotKey } from "@/lib/slots";

/* ──────────────────────────────────────────────────────────────────
   What the reader keeps on this device: the marks a person makes in the
   text, and how they like the page to look.
────────────────────────────────────────────────────────────────── */

export type Marks = {
  /** Map of verseKey -> color. (Migrated from older string[] shape on load.) */
  highlights: Record<string, HighlightColor>;
  bookmarks: string[];
  notes: Record<string, string>;
};

/**
 *   page    paragraphs and lines of poetry, as the Bible in hand prints them
 *   line    every verse on a line of its own
 */
export type VerseLayout = "flow" | "line";

/**
 *   read    the page
 *   beside  several Bibles, verse by verse
 *   words   the Greek or Hebrew over each word
 */
export type ReaderView = "read" | "beside" | "words";

export type ReaderPrefs = {
  fontScale: number; // 1 = base, 0.875 small, 1.125 comfortable, 1.25 large
  spacing: "compact" | "comfortable";
  layout: VerseLayout;
  highlightColor: HighlightColor; // the colour last used
  typeface: "serif" | "sans";
  headings: boolean;
  numbers: boolean;
  footnotes: boolean;
  /** Jesus' words in red, where the edition marks them */
  red: boolean;
  /** Who is speaking, at each change of voice */
  voices: boolean;
};

export const DEFAULT_PREFS: ReaderPrefs = {
  fontScale: 1,
  spacing: "comfortable",
  layout: "flow",
  highlightColor: "amber",
  typeface: "serif",
  headings: true,
  numbers: true,
  footnotes: true,
  red: false,
  voices: false,
};

const MARKS_STORAGE = () => slotKey("scripture-theory-bible-marks");
const READER_PREFS = "scripture-theory-reader";
const BESIDE = "scripture-theory-beside";

export const FONT_SCALES = [
  { value: 0.875, label: "S" },
  { value: 1, label: "M" },
  { value: 1.125, label: "L" },
  { value: 1.25, label: "XL" },
  { value: 1.5, label: "2XL" },
];

export function loadMarks(): Marks {
  const empty: Marks = { highlights: {}, bookmarks: [], notes: {} };
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(MARKS_STORAGE());
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    // Migrate legacy string[] highlights to a Record keyed by verseKey
    let highlights: Record<string, HighlightColor> = {};
    if (Array.isArray(parsed.highlights)) {
      for (const k of parsed.highlights) highlights[k] = "amber";
    } else if (parsed.highlights && typeof parsed.highlights === "object") {
      highlights = parsed.highlights as Record<string, HighlightColor>;
    }
    return {
      highlights,
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      notes: parsed.notes ?? {},
    };
  } catch {
    return empty;
  }
}

export function saveMarks(m: Marks) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MARKS_STORAGE(), JSON.stringify(m));
  } catch {
    // Storage full / disabled (private mode). Highlights are best-effort —
    // never let a quota error thrown from a setState updater crash the reader.
  }
}

export function loadPrefs(): ReaderPrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(READER_PREFS);
    if (!raw) return DEFAULT_PREFS;
    const p = JSON.parse(raw);
    const flag = (k: "headings" | "numbers" | "footnotes" | "red" | "voices") =>
      typeof p[k] === "boolean" ? (p[k] as boolean) : DEFAULT_PREFS[k];
    return {
      fontScale: typeof p.fontScale === "number" ? p.fontScale : DEFAULT_PREFS.fontScale,
      spacing: p.spacing === "compact" ? "compact" : "comfortable",
      layout: p.layout === "line" ? "line" : "flow",
      highlightColor: HIGHLIGHT_COLORS.some((c) => c.id === p.highlightColor) ? p.highlightColor : "amber",
      typeface: p.typeface === "sans" ? "sans" : "serif",
      headings: flag("headings"),
      numbers: flag("numbers"),
      footnotes: flag("footnotes"),
      red: flag("red"),
      voices: flag("voices"),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(p: ReaderPrefs) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(READER_PREFS, JSON.stringify(p));
  } catch {
    // Storage full / disabled — reader prefs are best-effort.
  }
}

/** The Bibles this reader last set side by side. */
export function loadBeside(available: readonly TranslationId[]): TranslationId[] {
  try {
    const list = JSON.parse(window.localStorage.getItem(BESIDE) ?? "[]");
    return Array.isArray(list) ? list.filter((x): x is TranslationId => (available as readonly string[]).includes(x)).slice(0, 5) : [];
  } catch {
    return [];
  }
}
export function saveBeside(ids: TranslationId[]) {
  try {
    window.localStorage.setItem(BESIDE, JSON.stringify(ids));
  } catch {}
}

export function verseKey(translation: TranslationId, bookId: string, chapter: number, v: number) {
  return `${translation}:${bookId}:${chapter}:${v}`;
}
