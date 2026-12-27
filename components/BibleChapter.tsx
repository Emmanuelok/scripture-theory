"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChapterText } from "@/data/bible/seed";
import { passages as lensPassages } from "@/data/lens";
import { DEFAULT_TRANSLATION, translations, type TranslationId } from "@/data/bible/translations";
import { verseLabel } from "@/lib/bible-text";
import { crossRefsFor } from "@/data/bible/cross-refs";
import { referenceHref } from "@/lib/reference";
import { studyLinksFor } from "@/lib/study-tools";
import VerseCardModal from "@/components/VerseCardModal";
import NeuralAudioPlayer, { type NarrationSegment } from "@/components/NeuralAudioPlayer";
import ChapterPicker from "@/components/bible/ChapterPicker";
import VerseDock, { type DockLink } from "@/components/bible/VerseDock";
import { HIGHLIGHT_COLORS, highlightBg, type HighlightColor } from "@/components/bible/highlights";
import { Icon } from "@/components/bible/icons";
import { useChapterNav } from "@/components/bible/useChapterNav";
import { Glyph } from "@/components/ui/Glyph";
import { chapterRecording } from "@/lib/tts/bible-audio";
import { humanReadings } from "@/lib/tts/recordings";
import { chosenTranslation, saveLastRead, TRANSLATION_PREF, useBibleReading } from "@/lib/bible-reading";
import { toast } from "@/lib/shell";
import { slotKey } from "@/lib/slots";
import quotations from "@/data/quotes/components-BibleChapter.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

type Marks = {
  /** Map of verseKey -> color. (Migrated from older string[] shape on load.) */
  highlights: Record<string, HighlightColor>;
  bookmarks: string[];
  notes: Record<string, string>;
};

type VerseLayout = "flow" | "line";

type ReaderPrefs = {
  fontScale: number; // 1 = base, 0.875 small, 1.125 comfortable, 1.25 large
  spacing: "compact" | "comfortable";
  layout: VerseLayout; // flow = continuous paragraph · line = each verse on its own line
  highlightColor: HighlightColor; // the colour last used
  typeface: "serif" | "sans";
};

const DEFAULT_PREFS: ReaderPrefs = {
  fontScale: 1,
  spacing: "comfortable",
  layout: "flow",
  highlightColor: "amber",
  typeface: "serif",
};

const MARKS_STORAGE_BASE = "scripture-theory-bible-marks";
function MARKS_STORAGE() {
  return slotKey(MARKS_STORAGE_BASE);
}
const READER_PREFS = "scripture-theory-reader";
const HINT_KEY = "scripture-theory-bible-hint";
const KEEP_LISTENING_KEY = "scripture-theory-listen-continue";

const FONT_SCALES = [
  { value: 0.875, label: "S" },
  { value: 1, label: "M" },
  { value: 1.125, label: "L" },
  { value: 1.25, label: "XL" },
];

function loadMarks(): Marks {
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

function saveMarks(m: Marks) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MARKS_STORAGE(), JSON.stringify(m));
  } catch {
    // Storage full / disabled (private mode). Highlights are best-effort —
    // never let a quota error thrown from a setState updater crash the reader.
  }
}

function loadPrefs(): ReaderPrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(READER_PREFS);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    return {
      fontScale: typeof parsed.fontScale === "number" ? parsed.fontScale : DEFAULT_PREFS.fontScale,
      spacing: parsed.spacing === "compact" ? "compact" : "comfortable",
      layout: parsed.layout === "line" ? "line" : "flow",
      highlightColor: HIGHLIGHT_COLORS.some((c) => c.id === parsed.highlightColor)
        ? parsed.highlightColor
        : "amber",
      typeface: parsed.typeface === "sans" ? "sans" : "serif",
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function savePrefs(p: ReaderPrefs) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(READER_PREFS, JSON.stringify(p));
  } catch {
    // Storage full / disabled — reader prefs are best-effort.
  }
}

function verseKey(translation: TranslationId, bookId: string, chapter: number, v: number) {
  return `${translation}:${bookId}:${chapter}:${v}`;
}

type Neighbour = { book: string; chapter: number; bookName: string } | null;

export default function BibleChapter({
  chapters,
  bookId,
  bookName,
  bookAbbrev,
  chapterNum,
  chapterCount,
  kicker,
  available,
  prev,
  next,
}: {
  chapters: Partial<Record<TranslationId, ChapterText | undefined>>;
  bookId: string;
  bookName: string;
  /** Short form used where the full name will not fit ("1 Thess"). */
  bookAbbrev?: string;
  chapterNum: number;
  /** Chapters in this book. */
  chapterCount: number;
  /** Line above the title: "New Testament · The Gospels". */
  kicker?: string;
  available: TranslationId[];
  prev: Neighbour;
  next: Neighbour;
}) {
  const router = useRouter();
  const reading = useBibleReading();

  const [translationId, setTranslationId] = useState<TranslationId>(DEFAULT_TRANSLATION);
  const [marks, setMarks] = useState<Marks>({ highlights: {}, bookmarks: [], notes: {} });
  const [prefs, setPrefs] = useState<ReaderPrefs>(DEFAULT_PREFS);
  // Multi-verse selection. Tapping a verse toggles its membership.
  const [selection, setSelection] = useState<number[]>([]);
  const [shareVerse, setShareVerse] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<TranslationId[]>([]);
  const [fetched, setFetched] = useState<Partial<Record<TranslationId, ChapterText>>>({});
  const [failed, setFailed] = useState<Partial<Record<TranslationId, boolean>>>({});
  const [loadingTranslation, setLoadingTranslation] = useState<TranslationId | null>(null);
  const [hintDismissed, setHintDismissed] = useState(true);
  const [listenOpen, setListenOpen] = useState(false);
  const [listenReq, setListenReq] = useState<{ index: number; nonce: number }>({ index: 0, nonce: 0 });
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerAnchor, setPickerAnchor] = useState<{ left: number; bottom: number } | null>(null);
  const [displayOpen, setDisplayOpen] = useState(false);
  const [barHidden, setBarHidden] = useState(false);
  // Roving tab stop for the verse-number buttons (keyboard selection).
  const [rovingVerse, setRovingVerse] = useState(1);
  const [flashVerse, setFlashVerse] = useState<number | null>(null);
  const [dockHeight, setDockHeight] = useState(0);

  const articleRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const displayRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const compareRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const prevCueRef = useRef<HTMLDivElement>(null);
  const nextCueRef = useRef<HTMLDivElement>(null);
  const lastTapped = useRef<number | null>(null);

  useEffect(() => {
    setMarks(loadMarks());
    setPrefs(loadPrefs());
    try {
      setTranslationId(chosenTranslation(available));
      setHintDismissed(window.localStorage.getItem(HINT_KEY) === "1");
    } catch {
      setHintDismissed(false);
    }
    setMounted(true);
  }, [available]);

  // Listening carries on chapter to chapter unless the reader turns it off.
  const [keepListening, setKeepListening] = useState(true);
  useEffect(() => {
    try {
      setKeepListening(window.localStorage.getItem(KEEP_LISTENING_KEY) !== "0");
    } catch {}
    // Arrived here because the last chapter's reading ended: start this one.
    const url = new URL(window.location.href);
    if (url.searchParams.get("listen") === "1") {
      url.searchParams.delete("listen");
      window.history.replaceState(window.history.state, "", url);
      setListenOpen(true);
      setListenReq((p) => ({ index: 0, nonce: p.nonce + 1 }));
    }
  }, []);

  function changeKeepListening(on: boolean) {
    setKeepListening(on);
    try {
      window.localStorage.setItem(KEEP_LISTENING_KEY, on ? "1" : "0");
    } catch {}
  }

  function readingEnded() {
    if (!keepListening || !next) return;
    toast(`On to ${next.bookName} ${next.chapter}`);
    router.push(`/bible/${next.book}/${next.chapter}?listen=1`);
  }

  // Remember last-read position
  useEffect(() => {
    saveLastRead({ bookId, bookName, chapter: chapterNum, translation: translationId });
  }, [bookId, bookName, chapterNum, translationId]);

  // Fetch the active translation if not provided + not yet fetched.
  useEffect(() => {
    if (!mounted) return;
    if (chapters[translationId] || fetched[translationId] || failed[translationId]) return;
    let cancelled = false;
    setLoadingTranslation(translationId);
    fetch(`/api/bible/${translationId}/${bookId}/${chapterNum}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data && data.verses) {
          setFetched((p) => ({
            ...p,
            [translationId]: { book: bookId, chapter: chapterNum, translation: translationId, verses: data.verses },
          }));
        } else {
          setFailed((p) => ({ ...p, [translationId]: true }));
        }
      })
      .catch(() => {
        if (!cancelled) setFailed((p) => ({ ...p, [translationId]: true }));
      })
      .finally(() => {
        if (!cancelled) setLoadingTranslation((cur) => (cur === translationId ? null : cur));
      });
    return () => {
      cancelled = true;
    };
  }, [translationId, bookId, chapterNum, chapters, fetched, failed, mounted]);

  // Fetch any selected comparison translations.
  useEffect(() => {
    for (const id of compareIds) {
      if (chapters[id] || fetched[id] || failed[id]) continue;
      fetch(`/api/bible/${id}/${bookId}/${chapterNum}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.verses) {
            setFetched((p) => ({
              ...p,
              [id]: { book: bookId, chapter: chapterNum, translation: id, verses: data.verses },
            }));
          } else {
            setFailed((p) => ({ ...p, [id]: true }));
          }
        })
        .catch(() => setFailed((p) => ({ ...p, [id]: true })));
    }
  }, [compareIds, chapters, fetched, failed, bookId, chapterNum]);

  const prevHref = prev ? `/bible/${prev.book}/${prev.chapter}` : null;
  const nextHref = next ? `/bible/${next.book}/${next.chapter}` : null;

  // Have the neighbouring chapters ready so a page-turn feels instant.
  useEffect(() => {
    if (prevHref) router.prefetch(prevHref);
    if (nextHref) router.prefetch(nextHref);
  }, [router, prevHref, nextHref]);

  const goPrev = useCallback(() => {
    if (prevHref) router.push(prevHref);
  }, [router, prevHref]);
  const goNext = useCallback(() => {
    if (nextHref) router.push(nextHref);
  }, [router, nextHref]);

  // Swipe feedback: slide a cue in from the edge the finger is pulling from.
  const onDrag = useCallback((dx: number, armed: boolean) => {
    const cues: [HTMLDivElement | null, boolean][] = [
      [prevCueRef.current, dx > 0],
      [nextCueRef.current, dx < 0],
    ];
    for (const [el, active] of cues) {
      if (!el) continue;
      const amount = active ? Math.min(1, Math.abs(dx) / 72) : 0;
      el.style.opacity = String(amount);
      el.style.transform = `translate3d(${(el === prevCueRef.current ? -1 : 1) * (1 - amount) * 24}px, -50%, 0)`;
      el.dataset.armed = active && armed ? "true" : "false";
    }
  }, []);

  useChapterNav({
    onPrev: prevHref ? goPrev : undefined,
    onNext: nextHref ? goNext : undefined,
    swipeRef: articleRef,
    onDrag,
  });

  // Reading progress line + tuck the toolbar away while scrolling down (phones).
  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;
    const measure = () => {
      raf = 0;
      const el = textRef.current;
      if (el && progressRef.current) {
        const r = el.getBoundingClientRect();
        const span = Math.max(1, r.height - window.innerHeight * 0.6);
        const p = Math.max(0, Math.min(1, (window.innerHeight * 0.4 - r.top) / span));
        progressRef.current.style.transform = `scaleX(${p})`;
      }
      const y = window.scrollY;
      const dy = y - lastY;
      if (Math.abs(dy) > 8) {
        setBarHidden(dy > 0 && y > 360);
        lastY = y;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Arriving at /bible/john/3#v16 — settle on the verse and mark it briefly.
  useEffect(() => {
    if (!mounted) return;
    const m = window.location.hash.match(/^#v(\d+)$/);
    if (!m) return;
    const v = Number(m[1]);
    const el = document.getElementById(`v${v}`);
    if (!el) return;
    setFlashVerse(v);
    setRovingVerse(v);
    el.scrollIntoView({ block: "center" });
    const t = window.setTimeout(() => setFlashVerse(null), 2600);
    return () => window.clearTimeout(t);
  }, [mounted]);

  // The display popover closes on an outside press or Esc.
  useEffect(() => {
    if (!displayOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!displayRef.current?.contains(e.target as Node)) setDisplayOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDisplayOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [displayOpen]);

  // Esc lets go of the selected verses.
  useEffect(() => {
    if (selection.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      setSelection([]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selection.length]);

  // Keep the dock from covering the end of the chapter or the verse just tapped.
  useEffect(() => {
    const el = dockRef.current;
    if (selection.length === 0 || !el) {
      setDockHeight(0);
      return;
    }
    const apply = () => setDockHeight(el.offsetHeight);
    apply();
    const ro = "ResizeObserver" in window ? new ResizeObserver(apply) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [selection.length]);

  useEffect(() => {
    const v = lastTapped.current;
    if (v === null || dockHeight === 0 || !selection.includes(v)) return;
    const el = document.getElementById(`v${v}`);
    const dock = dockRef.current;
    if (!el || !dock) return;
    const limit = dock.getBoundingClientRect().top - 16;
    const over = el.getBoundingClientRect().bottom - limit;
    if (over > 0) window.scrollBy({ top: over, behavior: "smooth" });
  }, [dockHeight, selection]);

  function pickTranslation(t: TranslationId) {
    setTranslationId(t);
    setFailed((p) => ({ ...p, [t]: false }));
    try {
      window.localStorage.setItem(TRANSLATION_PREF, t);
    } catch {}
  }

  function toggleCompare(t: TranslationId) {
    setFailed((p) => ({ ...p, [t]: false }));
    setCompareIds((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));
  }

  function updatePrefs(patch: Partial<ReaderPrefs>) {
    setPrefs((cur) => {
      const nextPrefs = { ...cur, ...patch };
      savePrefs(nextPrefs);
      return nextPrefs;
    });
  }

  function dismissHint() {
    setHintDismissed(true);
    try {
      window.localStorage.setItem(HINT_KEY, "1");
    } catch {}
  }

  function openPicker(e: React.MouseEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    setPickerAnchor({ left: r.left, bottom: r.bottom });
    setDisplayOpen(false);
    setPickerOpen(true);
  }

  function toggleListen() {
    setListenOpen((open) => {
      if (!open) {
        window.setTimeout(() => playerRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }), 60);
      }
      return !open;
    });
  }

  function showCompare() {
    setCompareOpen(true);
    window.setTimeout(() => compareRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }), 60);
  }

  const chapter = chapters[translationId] ?? fetched[translationId];
  const meta = translations[translationId];

  // Narration segments for the Listen player — one per verse (verse numbers are
  // not spoken). Sentence-level chunking happens inside the neural engine.
  const narration: NarrationSegment[] = useMemo(
    () => (chapter ? chapter.verses.map((v) => ({ text: v.t })) : []),
    [chapter],
  );

  const minutes = useMemo(() => {
    if (!chapter) return 0;
    const words = chapter.verses.reduce((n, v) => n + v.t.split(/\s+/).length, 0);
    return Math.max(1, Math.round(words / 200));
  }, [chapter]);

  const lensMatch = useMemo(() => {
    const ref = `${bookName} ${chapterNum}:`.toLowerCase();
    return lensPassages.find((p) => p.reference.toLowerCase().startsWith(ref));
  }, [bookName, chapterNum]);

  function update(patch: Partial<Marks>) {
    setMarks((cur) => {
      const nextMarks = { ...cur, ...patch };
      saveMarks(nextMarks);
      return nextMarks;
    });
  }

  function toggleSelection(v: number) {
    lastTapped.current = v;
    setRovingVerse(v);
    setSelection((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v].sort((a, b) => a - b)));
    if (!hintDismissed) dismissHint();
  }

  function onVerseClick(v: number) {
    // Dragging to select text ends in a click too — that is not a tap.
    const sel = window.getSelection?.();
    if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) return;
    toggleSelection(v);
  }

  function onVerseKey(e: React.KeyboardEvent<HTMLButtonElement>, v: number) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    if (!chapter) return;
    const i = chapter.verses.findIndex((x) => x.v === v);
    const target = chapter.verses[i + (e.key === "ArrowDown" ? 1 : -1)];
    if (!target) return;
    e.preventDefault();
    setRovingVerse(target.v);
    document.getElementById(`v${target.v}`)?.querySelector<HTMLElement>("button")?.focus();
  }

  function clearSelection() {
    setSelection([]);
  }

  /** Open the Listen player and start reading from the first selected verse. */
  function listenFromSelection() {
    if (!chapter || selection.length === 0) return;
    const idx = chapter.verses.findIndex((x) => x.v === selection[0]);
    if (idx < 0) return;
    setListenOpen(true);
    setListenReq((p) => ({ index: idx, nonce: p.nonce + 1 }));
    toast(`Reading aloud from verse ${selection[0]}`);
  }

  /** Apply a color highlight to every verse currently in the selection. */
  function applyHighlight(color: HighlightColor) {
    if (selection.length === 0) return;
    const nextHighlights = { ...marks.highlights };
    for (const v of selection) {
      nextHighlights[verseKey(translationId, bookId, chapterNum, v)] = color;
    }
    update({ highlights: nextHighlights });
    updatePrefs({ highlightColor: color });
  }

  /** Remove any highlight from the currently-selected verses. */
  function clearHighlight() {
    if (selection.length === 0) return;
    const nextHighlights = { ...marks.highlights };
    for (const v of selection) {
      delete nextHighlights[verseKey(translationId, bookId, chapterNum, v)];
    }
    update({ highlights: nextHighlights });
  }

  /** Bookmark every verse in the selection (or unbookmark if all already bookmarked). */
  function toggleBookmarkSelection() {
    if (selection.length === 0) return;
    const keys = selection.map((v) => verseKey(translationId, bookId, chapterNum, v));
    const allOn = keys.every((k) => marks.bookmarks.includes(k));
    const bookmarks = allOn
      ? marks.bookmarks.filter((k) => !keys.includes(k))
      : Array.from(new Set([...marks.bookmarks, ...keys]));
    update({ bookmarks });
    toast(allOn ? "Bookmark removed" : "Bookmarked. You'll find it under My highlights & notes");
  }

  function saveNote(v: number, text: string) {
    const key = verseKey(translationId, bookId, chapterNum, v);
    const notes = { ...marks.notes };
    if (text.trim()) notes[key] = text.trim();
    else delete notes[key];
    update({ notes });
    toast(text.trim() ? "Note saved" : "Note deleted");
  }

  function selectionRef(): string {
    if (selection.length === 0) return "";
    const first = selection[0];
    const last = selection[selection.length - 1];
    return selection.length === 1
      ? `${bookName} ${chapterNum}:${first}`
      : `${bookName} ${chapterNum}:${first}–${last}`;
  }

  /** Compose selected verses' text into one string for copy/share. */
  function selectionText(): string {
    if (!chapter || selection.length === 0) return "";
    const lines = selection
      .map((v) => chapter.verses.find((x) => x.v === v))
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .map((x) => `${x.v} ${x.t}`)
      .join(" ");
    return `"${lines.trim()}" — ${selectionRef()} (${meta.abbrev})`;
  }

  async function copySelection() {
    const text = selectionText();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast(`Copied ${selectionRef()}`);
    } catch {
      toast("Couldn't copy. Select the text and copy it by hand");
    }
  }

  async function shareSelection() {
    const text = selectionText();
    if (!text) return;
    if (typeof navigator !== "undefined" && (navigator as Navigator).share) {
      try {
        await (navigator as Navigator).share({ text });
        return;
      } catch (e) {
        if ((e as Error)?.name === "AbortError") return;
      }
    }
    await copySelection();
  }

  const here = `:${bookId}:${chapterNum}:`;
  const totalHighlights = Object.keys(marks.highlights).filter((k) => k.includes(here)).length;
  const totalBookmarks = marks.bookmarks.filter((k) => k.includes(here)).length;
  const chapterNotes = Object.entries(marks.notes)
    .filter(([k]) => k.startsWith(`${translationId}${here}`))
    .map(([k, text]) => ({ v: Number(k.split(":")[3]), text }))
    .sort((a, b) => a.v - b.v);
  const totalNotes = Object.keys(marks.notes).filter((k) => k.includes(here)).length;
  const hasMarks = totalHighlights + totalBookmarks + totalNotes > 0;

  const fontScale = mounted ? prefs.fontScale : 1;
  const compact = mounted && prefs.spacing === "compact";
  const lineMode = mounted && prefs.layout === "line";
  const serif = !mounted || prefs.typeface === "serif";

  const isRead = reading.mounted && reading.isRead(bookId, chapterNum);
  const readInBook = reading.mounted ? (reading.read[bookId]?.length ?? 0) : 0;
  const shortTitle = `${bookAbbrev && bookName.length > 9 ? bookAbbrev : bookName} ${chapterNum}`;
  const isFailed = Boolean(failed[translationId]) && !chapter;

  function toggleRead() {
    const now = reading.toggle(bookId, chapterNum);
    toast(now ? `${bookName} ${chapterNum} marked as read` : "Marked as unread");
  }

  // ── The dock's inputs (only meaningful with a selection) ─────────────
  const single = selection.length === 1 ? selection[0] : null;
  const singleKey = single !== null ? verseKey(translationId, bookId, chapterNum, single) : null;
  const dockLinks: DockLink[] = [];
  if (single !== null) {
    dockLinks.push({ label: "Open verse page", href: `/verse/${bookId}/${chapterNum}/${single}` });
    dockLinks.push({
      label: "Memorize",
      href: `/memory?ref=${encodeURIComponent(`${bookName} ${chapterNum}:${single}`)}`,
      title: "Add to Scripture memory",
    });
  }
  dockLinks.push({ label: "Pray this", href: "/pray", title: "Open the prayer page to pray this passage" });
  if (lensMatch) dockLinks.push({ label: "Christ in this passage", href: "/jesus#emphases" });

  const navButton =
    "grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-700 transition-colors hover:bg-ink-100 hover:text-flame-700 active:scale-95";
  const toolButton =
    "inline-flex h-11 min-w-[2.75rem] shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-sm text-ink-700 transition-colors hover:bg-ink-100 hover:text-ink-900 active:scale-95";

  return (
    <article ref={articleRef} style={dockHeight ? { paddingBottom: dockHeight } : undefined}>
      {/* ── Title ─────────────────────────────────────────────── */}
      <header className="rise">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium uppercase tracking-[0.18em]">
          <Link href={`/bible/${bookId}`} className="text-flame-700 hover:underline">
            {bookName}
          </Link>
          {kicker && (
            <>
              <span aria-hidden className="text-ink-300">
                ·
              </span>
              <span className="text-ink-500">{kicker}</span>
            </>
          )}
        </div>
        <h1 className="mt-2 font-serif text-[2.6rem] leading-[1.05] tracking-tight text-ink-900 md:text-6xl">
          <button
            type="button"
            onClick={openPicker}
            aria-haspopup="dialog"
            aria-expanded={pickerOpen}
            title="Go to another book or chapter"
            className="group -mx-2 inline-flex max-w-full items-center gap-2 rounded-2xl px-2 py-1 text-left transition-colors hover:bg-ink-100"
          >
            <span className="min-w-0 text-balance">
              {bookName} {chapterNum}
            </span>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ink-200 bg-card text-ink-500 transition-colors group-hover:border-flame-500 group-hover:text-flame-700 md:h-9 md:w-9">
              <Icon id="chevron-down" size={16} />
            </span>
            <span className="sr-only">— choose another book or chapter</span>
          </button>
        </h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-500">
          <span>{meta.name}</span>
          {chapter && (
            <>
              <span aria-hidden>·</span>
              <span className="tabular">{chapter.verses.length} verses</span>
              <span aria-hidden>·</span>
              <span className="tabular">about {minutes} min</span>
            </>
          )}
          {isRead && (
            <span className="chip chip-flame !px-2 !py-0.5 text-[11px]">
              <Icon id="check" size={12} strokeWidth={2.4} /> Read
            </span>
          )}
        </p>
      </header>

      {/* ── Reader toolbar — follows you down the chapter ─────── */}
      <div
        className={[
          "no-print sticky z-30 -mx-3 mt-5 transition-[transform,opacity] duration-300 ease-out sm:mx-0",
          barHidden && !displayOpen ? "max-md:pointer-events-none max-md:-translate-y-[140%] max-md:opacity-0" : "",
        ].join(" ")}
        style={{ top: "calc(var(--header-h) + 0.4rem)" }}
      >
        <div className="relative flex items-center gap-0.5 rounded-full border border-ink-200 bg-ink-50/95 px-1.5 py-1 shadow-soft backdrop-blur-xl">
          {prev ? (
            <Link
              href={prevHref!}
              rel="prev"
              aria-label={`Previous chapter: ${prev.bookName} ${prev.chapter}`}
              title={`${prev.bookName} ${prev.chapter}  (←)`}
              className={navButton}
            >
              <Icon id="chevron-left" />
            </Link>
          ) : (
            <span aria-hidden className={`${navButton} pointer-events-none opacity-30`}>
              <Icon id="chevron-left" />
            </span>
          )}

          <button
            type="button"
            onClick={openPicker}
            aria-haspopup="dialog"
            aria-expanded={pickerOpen}
            aria-label={`${bookName} ${chapterNum} — choose another book or chapter`}
            className="inline-flex h-11 min-w-0 items-center gap-1 rounded-full px-2.5 font-serif text-[1.05rem] text-ink-900 transition-colors hover:bg-ink-100 sm:px-3"
          >
            <span className="truncate sm:hidden">{shortTitle}</span>
            <span className="hidden truncate sm:inline">
              {bookName} {chapterNum}
            </span>
            <Icon id="chevron-down" size={14} className="shrink-0 text-ink-400" />
          </button>

          {next ? (
            <Link
              href={nextHref!}
              rel="next"
              aria-label={`Next chapter: ${next.bookName} ${next.chapter}`}
              title={`${next.bookName} ${next.chapter}  (→)`}
              className={navButton}
            >
              <Icon id="chevron-right" />
            </Link>
          ) : (
            <span aria-hidden className={`${navButton} pointer-events-none opacity-30`}>
              <Icon id="chevron-right" />
            </span>
          )}

          <span className="flex-1" />

          {/* Translation — a native select under a compact face */}
          <label
            className={`${toolButton} relative cursor-pointer border border-ink-200 bg-card !px-3 font-medium text-ink-900 max-[380px]:hidden`}
            title="Translation"
          >
            <span className="sr-only">Translation</span>
            <span aria-hidden>{meta.abbrev}</span>
            <Icon id="chevron-down" size={13} className="text-ink-400" />
            <select
              value={translationId}
              onChange={(e) => pickTranslation(e.target.value as TranslationId)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            >
              {available.map((id) => {
                const t = translations[id];
                return (
                  <option key={id} value={id}>
                    {translationLabel(t)}
                  </option>
                );
              })}
            </select>
          </label>

          <button
            type="button"
            onClick={toggleListen}
            aria-pressed={listenOpen}
            title="Read this chapter aloud"
            className={`${toolButton} ${listenOpen ? "!bg-flame-50 !text-flame-700" : ""}`}
          >
            <Icon id="speaker" />
            <span className="hidden md:inline">Listen</span>
          </button>

          <div ref={displayRef} className="relative">
            <button
              type="button"
              onClick={() => setDisplayOpen((v) => !v)}
              aria-haspopup="dialog"
              aria-expanded={displayOpen}
              aria-label="Reading settings"
              title="Text size, spacing and layout"
              className={`${toolButton} ${displayOpen ? "!bg-ink-100 !text-ink-900" : ""}`}
            >
              <span aria-hidden className="font-serif text-[1.15rem] leading-none">
                A<span className="text-[0.78em]">a</span>
              </span>
            </button>

            {displayOpen && (
              <div
                role="dialog"
                aria-label="Reading settings"
                className="card absolute right-0 top-full z-40 mt-2 w-[min(21rem,calc(100vw-1.5rem))] animate-scale-in p-4"
              >
                <SettingRow label="Text size">
                  <Segmented
                    label="Text size"
                    value={String(fontScale)}
                    options={FONT_SCALES.map((s) => ({ value: String(s.value), label: s.label }))}
                    onChange={(v) => updatePrefs({ fontScale: Number(v) })}
                  />
                </SettingRow>
                <SettingRow label="Typeface">
                  <Segmented
                    label="Typeface"
                    value={prefs.typeface}
                    options={[
                      { value: "serif", label: "Serif" },
                      { value: "sans", label: "Sans" },
                    ]}
                    onChange={(v) => updatePrefs({ typeface: v as ReaderPrefs["typeface"] })}
                  />
                </SettingRow>
                <SettingRow label="Line spacing">
                  <Segmented
                    label="Line spacing"
                    value={prefs.spacing}
                    options={[
                      { value: "comfortable", label: "Roomy" },
                      { value: "compact", label: "Compact" },
                    ]}
                    onChange={(v) => updatePrefs({ spacing: v as ReaderPrefs["spacing"] })}
                  />
                </SettingRow>
                <SettingRow label="Verses">
                  <Segmented
                    label="Verse layout"
                    value={prefs.layout}
                    options={[
                      { value: "flow", label: "Paragraph" },
                      { value: "line", label: "One per line" },
                    ]}
                    onChange={(v) => updatePrefs({ layout: v as VerseLayout })}
                  />
                </SettingRow>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-ink-200 pt-3">
                  {available.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setDisplayOpen(false);
                        showCompare();
                      }}
                      className="chip h-9"
                    >
                      <Icon id="columns" size={14} /> Compare translations
                    </button>
                  )}
                  <Link href="/bible/my" className="chip h-9">
                    <Glyph id="bookmark" size={14} strokeWidth={1.8} /> My highlights &amp; notes
                  </Link>
                </div>
                {/* Phones narrower than 380px lose the translation pill above. */}
                <label className="mt-3 hidden text-xs text-ink-500 max-[380px]:block">
                  Translation
                  <select
                    value={translationId}
                    onChange={(e) => pickTranslation(e.target.value as TranslationId)}
                    className="input mt-1 !rounded-xl !px-3 !py-2 text-sm"
                  >
                    {available.map((id) => (
                      <option key={id} value={id}>
                        {translationLabel(translations[id])}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>

          {/* How far through the chapter you are */}
          <span aria-hidden className="pointer-events-none absolute inset-x-5 bottom-0 h-[2px] overflow-hidden rounded-full">
            <span
              ref={progressRef}
              className="block h-full origin-left bg-flame-500/80"
              style={{ transform: "scaleX(0)" }}
            />
          </span>
        </div>
      </div>

      {/* Listen — the current chapter read aloud */}
      {mounted && listenOpen && chapter && (
        <div ref={playerRef} className="mt-5 scroll-mt-36">
          <NeuralAudioPlayer
            key={`${translationId}:${bookId}:${chapterNum}`}
            title={`${bookName} ${chapterNum} · ${meta.abbrev}`}
            eyebrow="Listen"
            segments={narration}
            playRequest={listenReq}
            onComplete={readingEnded}
            resolveAudioUrl={() => chapterRecording(translationId, bookId, chapterNum)?.url ?? null}
            recordingLabel={chapterRecording(translationId, bookId, chapterNum)?.label}
          />
          {humanReadings(translationId, bookId, chapterNum).length > 0 && (
            <p className="mt-2 px-1 text-xs leading-relaxed text-ink-600">
              People have read this Bible aloud and given the recordings away:{" "}
              {humanReadings(translationId, bookId, chapterNum).map((r, i) => (
                <span key={r.id}>
                  {i > 0 && ", "}
                  <a href={r.seen && r.file ? r.file : r.page} target="_blank" rel="noopener noreferrer" className="link-underline text-flame-700">
                    {r.reader} ↗
                  </a>
                </span>
              ))}
              .
            </p>
          )}
          {next && (
            <label className="mt-2 flex items-center gap-2 px-1 text-xs text-ink-600">
              <input
                type="checkbox"
                checked={keepListening}
                onChange={(e) => changeKeepListening(e.target.checked)}
                className="accent-flame-600"
              />
              Keep listening into {next.bookName} {next.chapter}
            </label>
          )}
        </div>
      )}

      {/* One-time hint */}
      {mounted && !hintDismissed && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-flame-300/60 bg-flame-50 px-4 py-3 text-sm text-ink-800">
          <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-card text-flame-700">
            <Icon id="highlighter" size={15} />
          </span>
          <p className="min-w-0 flex-1 leading-relaxed">
            <strong className="font-medium">Tap any verse</strong> to highlight it, add a note, bookmark, copy or
            share. <span className="md:hidden">Swipe left or right to turn the page.</span>
            <span className="hidden md:inline">
              Use <span className="kbd">←</span> <span className="kbd">→</span> to turn the page.
            </span>
          </p>
          <button type="button" onClick={dismissHint} className="btn btn-ghost btn-sm -mr-2 shrink-0 text-flame-700">
            Got it
          </button>
        </div>
      )}

      {/* ── The chapter ───────────────────────────────────────── */}
      <div className="relative mt-5" style={{ touchAction: "pan-y pinch-zoom" }}>
        {/* Page-turn arrows beside the column on wide screens */}
        {prev && (
          <div className="pointer-events-none absolute inset-y-0 -left-[4.5rem] hidden w-12 xl:block">
            <Link
              href={prevHref!}
              aria-label={`Previous chapter: ${prev.bookName} ${prev.chapter}`}
              title={`${prev.bookName} ${prev.chapter}  (←)`}
              className="pointer-events-auto sticky top-[46vh] grid h-12 w-12 place-items-center rounded-full border border-ink-200 bg-card text-ink-500 shadow-soft transition-all hover:-translate-x-0.5 hover:border-flame-500 hover:text-flame-700"
            >
              <Icon id="chevron-left" size={20} />
            </Link>
          </div>
        )}
        {next && (
          <div className="pointer-events-none absolute inset-y-0 -right-[4.5rem] hidden w-12 xl:block">
            <Link
              href={nextHref!}
              aria-label={`Next chapter: ${next.bookName} ${next.chapter}`}
              title={`${next.bookName} ${next.chapter}  (→)`}
              className="pointer-events-auto sticky top-[46vh] grid h-12 w-12 place-items-center rounded-full border border-ink-200 bg-card text-ink-500 shadow-soft transition-all hover:translate-x-0.5 hover:border-flame-500 hover:text-flame-700"
            >
              <Icon id="chevron-right" size={20} />
            </Link>
          </div>
        )}

        <div
          className="card overflow-hidden px-5 py-7 sm:px-9 sm:py-10 md:px-12 md:py-12"
          lang={meta.iso}
          dir={meta.dir}
        >
          {chapter ? (
            <div
              ref={textRef}
              className={[
                "mx-auto max-w-[38rem] break-words text-ink-900",
                serif ? "font-serif" : "font-sans",
                lineMode ? "space-y-3" : "",
              ].join(" ")}
              style={{
                // A touch smaller on phones, where the measure is short.
                fontSize: serif
                  ? `calc(clamp(1.09rem, 0.98rem + 0.5vw, 1.2rem) * ${fontScale})`
                  : `calc(clamp(1rem, 0.93rem + 0.3vw, 1.0625rem) * ${fontScale})`,
                lineHeight: compact ? 1.6 : serif ? 1.85 : 1.9,
              }}
            >
              {/* A printed Bible's chapter numeral, in paragraph layout */}
              {!lineMode && (
                <span
                  aria-hidden
                  className="float-left mr-3 mt-[0.08em] select-none font-serif text-[3.4em] leading-[0.82] text-flame-700"
                >
                  {chapterNum}
                </span>
              )}
              {chapter.verses.map((verse, i) => {
                const key = verseKey(translationId, bookId, chapterNum, verse.v);
                const color = mounted ? marks.highlights[key] : undefined;
                const isBk = mounted && marks.bookmarks.includes(key);
                const hasNote = mounted && Boolean(marks.notes[key]);
                const isActive = mounted && selection.includes(verse.v);
                const Tag = lineMode ? "div" : "span";
                const hideNumber = !lineMode && i === 0;
                return (
                  <Tag
                    key={verse.v}
                    id={`v${verse.v}`}
                    data-verse={verse.v}
                    data-selected={isActive || undefined}
                    className={[
                      "group/verse cursor-pointer scroll-mt-40 rounded-[0.3em] transition-[background-color,box-shadow] duration-150",
                      "[-webkit-box-decoration-break:clone] [box-decoration-break:clone]",
                      color ? highlightBg(color) : "",
                      isActive
                        ? `underline decoration-flame-500 decoration-2 underline-offset-[0.28em] ${color ? "" : "bg-flame-100/70"}`
                        : color
                          ? ""
                          : "[@media(hover:hover)]:hover:bg-ink-100/80",
                      flashVerse === verse.v ? "bg-flame-100 shadow-[0_0_0_4px_rgb(var(--flame-100))]" : "",
                      lineMode ? "-mx-2 block px-2 py-0.5" : "py-[0.12em]",
                    ].join(" ")}
                    onClick={() => onVerseClick(verse.v)}
                  >
                    <sup
                      className={[
                        "mr-[0.12em] select-none align-super font-sans text-[0.58em] font-medium leading-none",
                        hideNumber ? "sr-only focus-within:not-sr-only" : "",
                      ].join(" ")}
                    >
                      <button
                        type="button"
                        tabIndex={rovingVerse === verse.v ? 0 : -1}
                        aria-pressed={isActive}
                        aria-label={`Verse ${verse.v}${isActive ? ", selected" : ""}`}
                        onFocus={() => setRovingVerse(verse.v)}
                        onKeyDown={(e) => onVerseKey(e, verse.v)}
                        className={[
                          "rounded px-[0.15em] transition-colors",
                          isActive ? "text-flame-700" : "text-ink-400 group-hover/verse:text-flame-700",
                        ].join(" ")}
                      >
                        {verseLabel(verse)}
                      </button>
                    </sup>
                    <span>{verse.t}</span>
                    {isBk && (
                      <span className="ml-1 inline-block select-none align-baseline text-flame-600" title="Bookmarked">
                        <Glyph id="bookmark" size={13} strokeWidth={2} fill="currentColor" className="inline" />
                        <span className="sr-only">bookmarked</span>
                      </span>
                    )}
                    {hasNote && (
                      <span className="ml-1 inline-block select-none align-baseline text-flame-700" title="Has a note">
                        <Icon id="note" size={13} className="inline" />
                        <span className="sr-only">has a note</span>
                      </span>
                    )}
                    {!lineMode && " "}
                  </Tag>
                );
              })}
            </div>
          ) : isFailed ? (
            <div className="mx-auto max-w-md py-6 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-flame-50 text-flame-700">
                <Glyph id="info" size={22} strokeWidth={1.6} />
              </span>
              <h2 className="mt-4 font-serif text-2xl text-ink-900">{meta.abbrev} didn&apos;t load.</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                {meta.bundled
                  ? "The connection dropped before the chapter arrived."
                  : `${meta.name} is read live from its own service, and that service didn’t answer just now.`}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setFailed((p) => ({ ...p, [translationId]: false }))}
                  className="btn btn-primary btn-sm !h-10 !px-4 !text-sm"
                >
                  Try again
                </button>
                {translationId !== DEFAULT_TRANSLATION && (
                  <button type="button" onClick={() => pickTranslation(DEFAULT_TRANSLATION)} className="btn btn-outline btn-sm !h-10 !px-4 !text-sm">
                    Read it in the {translations[DEFAULT_TRANSLATION].abbrev}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <ChapterSkeleton label={loadingTranslation ? `Loading ${translations[loadingTranslation].abbrev}…` : "Loading…"} />
          )}

          {/* Whose work this Bible is, in the words its makers ask for. */}
          {meta?.attribution && chapter && (
            <p className="mx-auto mt-8 max-w-[38rem] border-t border-ink-200 pt-4 text-[11px] italic leading-relaxed text-ink-500">
              {meta.attribution}
            </p>
          )}
        </div>

        {/* Swipe cues (phones) */}
        {prev && (
          <SwipeCue ref={prevCueRef} side="left" label={`${prev.bookName} ${prev.chapter}`} />
        )}
        {next && (
          <SwipeCue ref={nextCueRef} side="right" label={`${next.bookName} ${next.chapter}`} />
        )}
      </div>

      {/* ── Your marks in this chapter ────────────────────────── */}
      {mounted && hasMarks && (
        <section aria-label="Your marks in this chapter" className="card-subtle mt-4 p-4 md:p-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-600">
            <span className="font-medium uppercase tracking-[0.16em] text-ink-500">In this chapter</span>
            {totalHighlights > 0 && (
              <span className="tabular">
                {totalHighlights} highlight{totalHighlights > 1 && "s"}
              </span>
            )}
            {totalBookmarks > 0 && (
              <span className="tabular">
                {totalBookmarks} bookmark{totalBookmarks > 1 && "s"}
              </span>
            )}
            {totalNotes > 0 && (
              <span className="tabular">
                {totalNotes} note{totalNotes > 1 && "s"}
              </span>
            )}
            <Link href="/bible/my" className="ml-auto font-medium text-flame-700 hover:underline">
              All my marks →
            </Link>
          </div>
          {chapterNotes.length > 0 && (
            <ul className="mt-3 space-y-2">
              {chapterNotes.map((n) => (
                <li key={n.v}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelection([n.v]);
                      lastTapped.current = n.v;
                      document.getElementById(`v${n.v}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
                    }}
                    className="flex w-full items-start gap-3 rounded-xl border border-ink-200 bg-card px-3 py-2.5 text-left transition-colors hover:border-flame-500"
                  >
                    <span className="tabular mt-0.5 shrink-0 rounded-full bg-flame-50 px-2 py-0.5 text-[11px] font-medium text-flame-700">
                      v{n.v}
                    </span>
                    <span className="min-w-0 flex-1 whitespace-pre-line text-sm leading-relaxed text-ink-700">
                      {n.text}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* ── End of chapter ────────────────────────────────────── */}
      <section aria-label="End of chapter" className="mt-8">
        <div className="flex items-center gap-4">
          <span aria-hidden className="hairline flex-1" />
          <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-500">
            End of {bookName} {chapterNum}
          </span>
          <span aria-hidden className="hairline flex-1" />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={toggleRead}
            aria-pressed={isRead}
            className={[
              "group flex min-h-[4.5rem] items-center gap-3 rounded-3xl border px-5 py-4 text-left transition-colors",
              isRead
                ? "border-flame-300 bg-flame-50 text-flame-700"
                : "border-ink-200 bg-card text-ink-800 hover:border-flame-500",
            ].join(" ")}
          >
            <span
              className={[
                "grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors",
                isRead
                  ? "border-flame-600 bg-flame-600 text-[rgb(var(--on-flame))]"
                  : "border-ink-300 text-ink-300 group-hover:border-flame-500 group-hover:text-flame-600",
              ].join(" ")}
            >
              <Icon id="check" size={18} strokeWidth={2.4} />
            </span>
            <span className="min-w-0">
              <span className="block font-serif text-lg leading-tight text-ink-900">
                {isRead ? "Read" : "Mark as read"}
              </span>
              <span className="tabular block text-xs text-ink-500">
                {readInBook > 0
                  ? `${readInBook} of ${chapterCount} chapters of ${bookName} · kept on this device`
                  : "Kept on this device, for you alone"}
              </span>
            </span>
          </button>

          {next ? (
            <Link
              href={nextHref!}
              rel="next"
              className="surface-night group relative flex min-h-[4.5rem] items-center gap-3 overflow-hidden rounded-3xl border px-5 py-4 transition-shadow hover:shadow-glow"
            >
              <span aria-hidden className="night-wash" />
              <span className="relative min-w-0 flex-1">
                <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
                  {next.book === bookId ? "Next chapter" : "Next book"}
                </span>
                <span className="block truncate font-serif text-xl leading-tight text-white">
                  {next.bookName} {next.chapter}
                </span>
              </span>
              <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-white transition-transform duration-300 group-hover:translate-x-1">
                <Icon id="arrow-right" size={18} />
              </span>
            </Link>
          ) : (
            <div className="card-subtle flex min-h-[4.5rem] items-center px-5 py-4 text-sm text-ink-600">
              <span>
                This is the last page of Scripture. &ldquo;{bible("Revelation 22:20 | Amen. Come, Lord Jesus")}&rdquo;{" "}
                <Link href="/verse/revelation/22/20" className="whitespace-nowrap text-flame-700 hover:underline">
                  Revelation 22:20
                </Link>
              </span>
            </div>
          )}
        </div>

        {readInBook > 0 && (
          <div
            className="mt-4 h-1 overflow-hidden rounded-full bg-ink-100"
            role="progressbar"
            aria-label={`Chapters of ${bookName} marked as read`}
            aria-valuemin={0}
            aria-valuemax={chapterCount}
            aria-valuenow={readInBook}
          >
            <div
              className="h-full rounded-full bg-flame-500 transition-[width] duration-500"
              style={{ width: `${Math.min(100, (readInBook / chapterCount) * 100)}%` }}
            />
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
          {prev ? (
            <Link href={prevHref!} rel="prev" className="inline-flex min-h-[2.75rem] items-center gap-1.5 text-ink-600 hover:text-flame-700">
              <Icon id="arrow-left" size={15} />
              {prev.bookName} {prev.chapter}
            </Link>
          ) : (
            <span />
          )}
          <span className="hidden items-center gap-1.5 text-xs text-ink-500 md:inline-flex">
            <span className="kbd">←</span>
            <span className="kbd">→</span> turn the page
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-500 md:hidden">
            <Icon id="swipe" size={14} /> Swipe to turn the page
          </span>
        </div>
      </section>

      {/* ── Compare translations ──────────────────────────────── */}
      {available.length > 1 && (
        <section ref={compareRef} aria-label="Compare translations" className="card mt-8 scroll-mt-36 overflow-hidden">
          <button
            type="button"
            onClick={() => setCompareOpen((v) => !v)}
            aria-expanded={compareOpen}
            className="flex w-full items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-ink-100/60 md:px-6"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-flame-50 text-flame-700">
              <Icon id="columns" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-lg leading-tight text-ink-900">Compare translations</span>
              <span className="block text-xs text-ink-500">
                {available.length - 1} other {available.length - 1 === 1 ? "edition" : "editions"} of{" "}
                {bookName} {chapterNum}, side by side
              </span>
            </span>
            <Icon id={compareOpen ? "minus" : "plus"} className="shrink-0 text-flame-700" />
          </button>
          {compareOpen && (
            <div className="border-t border-ink-200 px-5 pb-5 pt-4 md:px-6">
              <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 scrollbar-none md:flex-wrap" data-no-swipe>
                {available
                  .filter((id) => id !== translationId)
                  .map((id) => {
                    const t = translations[id];
                    const on = compareIds.includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleCompare(id)}
                        aria-pressed={on}
                        title={t.name}
                        className={`chip h-9 shrink-0 ${on ? "chip-active" : ""}`}
                      >
                        {t.abbrev} <span className={on ? "opacity-70" : "text-ink-400"}>· {t.languageNative}</span>
                      </button>
                    );
                  })}
              </div>
              {compareIds.length === 0 ? (
                <p className="mt-4 text-sm text-ink-500">
                  Choose one or more editions above to read them beside the {meta.abbrev}.
                </p>
              ) : (
                <div className={`mt-4 grid gap-3 ${compareIds.length > 1 ? "lg:grid-cols-2" : ""}`}>
                  {compareIds.map((id) => {
                    const cText = chapters[id] ?? fetched[id];
                    const m = translations[id];
                    return (
                      <div
                        key={id}
                        className="card-subtle !rounded-2xl p-4"
                        lang={m.iso}
                        dir={m.dir}
                      >
                        <div className="eyebrow mb-2 !tracking-[0.16em]">
                          {m.name} · {m.year}
                        </div>
                        {cText ? (
                          <div className="font-serif text-[1.02rem] leading-[1.75] text-ink-800">
                            {cText.verses.map((v) => (
                              <span
                                key={v.v}
                                className={selection.includes(v.v) ? "rounded bg-flame-100/70" : undefined}
                              >
                                <sup className="mr-0.5 select-none font-sans text-[0.6em] text-ink-400">{verseLabel(v)}</sup>
                                <span>{v.t}</span>{" "}
                              </span>
                            ))}
                          </div>
                        ) : failed[id] ? (
                          <div className="flex flex-wrap items-center gap-3 text-sm text-ink-600">
                            <span>Couldn&apos;t load {m.abbrev} just now.</span>
                            <button
                              type="button"
                              onClick={() => setFailed((p) => ({ ...p, [id]: false }))}
                              className="font-medium text-flame-700 hover:underline"
                            >
                              Try again
                            </button>
                          </div>
                        ) : (
                          <ChapterSkeleton label={`Loading ${m.abbrev}…`} />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* ── Verse actions, docked under the thumb ─────────────── */}
      {mounted && selection.length > 0 && chapter && (
        <VerseDock
          ref={dockRef}
          reference={selectionRef()}
          count={selection.length}
          translationAbbrev={meta.abbrev}
          swatches={HIGHLIGHT_COLORS}
          activeSwatch={prefs.highlightColor}
          anyHighlighted={selection.some((v) =>
            Boolean(marks.highlights[verseKey(translationId, bookId, chapterNum, v)]),
          )}
          onHighlight={(id) => applyHighlight(id as HighlightColor)}
          onClearHighlight={clearHighlight}
          bookmarked={selection.every((v) =>
            marks.bookmarks.includes(verseKey(translationId, bookId, chapterNum, v)),
          )}
          onBookmark={toggleBookmarkSelection}
          note={
            single !== null && singleKey
              ? { text: marks.notes[singleKey] ?? "", onSave: (text) => saveNote(single, text) }
              : undefined
          }
          onCopy={copySelection}
          onShare={shareSelection}
          onListen={listenFromSelection}
          onShareImage={single !== null ? () => setShareVerse(single) : undefined}
          links={dockLinks}
          crossRefs={
            single !== null
              ? crossRefsFor(bookId, chapterNum, single).map((r) => ({ label: r, href: referenceHref(r) ?? "" }))
              : []
          }
          studyLinks={
            single !== null
              ? studyLinksFor(bookId, chapterNum, single).map((l) => ({
                  label: l.label,
                  href: l.href,
                  title: `${l.description} · ${l.source}`,
                }))
              : []
          }
          onClear={clearSelection}
        />
      )}

      <ChapterPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        bookId={bookId}
        chapter={chapterNum}
        read={reading.read}
        anchor={pickerAnchor}
      />

      {mounted && shareVerse !== null && chapter && (
        <VerseCardModal
          bookId={bookId}
          bookName={bookName}
          chapter={chapterNum}
          verse={shareVerse}
          verseText={chapter.verses.find((v) => v.v === shareVerse)?.t ?? ""}
          translation={translationId}
          translationAbbrev={meta.abbrev}
          onClose={() => setShareVerse(null)}
        />
      )}
    </article>
  );
}

/** Picker label, e.g. "KJV — King James Version". The abbreviation is left off
 *  when the name already begins with it ("Almeida — Corrigida", "Darby Bible"). */
function translationLabel(t: { abbrev: string; name: string }): string {
  return t.name.startsWith(t.abbrev) ? t.name : `${t.abbrev} — ${t.name}`;
}

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className="text-xs text-ink-600">{label}</span>
      {children}
    </div>
  );
}

function Segmented({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full border border-ink-200 bg-card-subtle p-0.5">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={[
              "h-9 min-w-[2.5rem] rounded-full px-3 text-xs transition-colors",
              on ? "bg-ink-900 font-medium text-ink-50" : "text-ink-600 hover:text-ink-900",
            ].join(" ")}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

const SwipeCue = forwardRef<HTMLDivElement, { side: "left" | "right"; label: string }>(function SwipeCue(
  { side, label },
  ref,
) {
  return (
    <div
      ref={ref}
      aria-hidden
      data-armed="false"
      className={[
        "pointer-events-none fixed top-1/2 z-30 flex items-center gap-1.5 rounded-full border border-ink-200 bg-card px-3 py-2 text-xs font-medium text-ink-700 opacity-0 shadow-lift md:hidden",
        "data-[armed=true]:border-flame-600 data-[armed=true]:bg-flame-600 data-[armed=true]:text-[rgb(var(--on-flame))]",
        side === "left" ? "left-2" : "right-2",
      ].join(" ")}
      style={{ transform: "translate3d(0, -50%, 0)" }}
    >
      {side === "left" && <Icon id="chevron-left" size={14} />}
      {label}
      {side === "right" && <Icon id="chevron-right" size={14} />}
    </div>
  );
});

function ChapterSkeleton({ label }: { label: string }) {
  return (
    <div className="mx-auto max-w-[38rem] space-y-3.5" role="status" aria-label={label}>
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-11/12" />
      <div className="skeleton h-4 w-10/12" />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-9/12" />
      <p className="pt-1 text-xs text-ink-500">{label}</p>
    </div>
  );
}
