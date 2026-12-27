"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import NeuralAudioPlayer, { type NarrationSegment } from "@/components/NeuralAudioPlayer";
import VerseCardModal from "@/components/VerseCardModal";
import ChapterPicker from "@/components/bible/ChapterPicker";
import VerseDock, { type DockLink } from "@/components/bible/VerseDock";
import { HIGHLIGHT_COLORS, type HighlightColor } from "@/components/bible/highlights";
import { Icon } from "@/components/bible/icons";
import BiblePicker from "@/components/bible/reader/BiblePicker";
import LitWindow from "@/components/bible/reader/LitWindow";
import PageText, { type WordData } from "@/components/bible/reader/PageText";
import ReaderSettings from "@/components/bible/reader/ReaderSettings";
import SideBySide from "@/components/bible/reader/SideBySide";
import WordPanel from "@/components/bible/reader/WordPanel";
import {
  DEFAULT_PREFS, loadBeside, loadMarks, loadPrefs, saveBeside, saveMarks, savePrefs, verseKey,
  type Marks, type ReaderPrefs, type ReaderView,
} from "@/components/bible/reader/store";
import { useChapterNav } from "@/components/bible/useChapterNav";
import { useCrossReferences } from "@/components/bible/useCrossReferences";
import { Pane } from "@/components/ui/Glass";
import { Glyph } from "@/components/ui/Glyph";
import type { ChapterText, Verse } from "@/data/bible/seed";
import { DEFAULT_TRANSLATION, translations, type TranslationId } from "@/data/bible/translations";
import { passages as lensPassages } from "@/data/lens";
import quotations from "@/data/quotes/components-BibleChapter.json";
import { chosenTranslation, saveLastRead, TRANSLATION_PREF, useBibleReading } from "@/lib/bible-reading";
import { richChapter, wordsOf } from "@/lib/bible-study";
import { verseLabel, type Block } from "@/lib/bible-text";
import { pageLines } from "@/lib/page-text";
import { nested, quotesFrom } from "@/lib/quote";
import type { Gap, RichChapter } from "@/lib/server/bible/chapter";
import { toast } from "@/lib/shell";
import { studyLinksFor } from "@/lib/study-tools";
import { chapterRecording } from "@/lib/tts/bible-audio";
import { humanReadings } from "@/lib/tts/recordings";
import { bookWindow, glass } from "@/lib/windows";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

const HINT_KEY = "scripture-theory-bible-hint";
const KEEP_LISTENING_KEY = "scripture-theory-listen-continue";

type Neighbour = { book: string; chapter: number; bookName: string } | null;

/** What the page needs of a chapter, whichever way it came. */
export type ChapterPage = Pick<RichChapter, "verses" | "blocks" | "gaps" | "extras" | "speakers" | "features">;

/** A chapter that came as bare verses (kept on the device, or read live) made into a page. */
function pageOf(verses: Verse[]): ChapterPage {
  return {
    verses,
    blocks: verses.map((r): Block => ["p", [r.v, r.t]]),
    gaps: {}, extras: [], speakers: {},
    features: { paragraphs: false, headings: false, footnotes: false, wordsOfJesus: false, poetry: false },
  };
}

/** A psalm is called by its own name: Psalm 23, not Psalms 23. */
export const chapterName = (bookId: string, bookName: string, n: number) => `${bookId === "psalms" ? "Psalm" : bookName} ${n}`;

export default function BibleChapter({
  page: initial,
  bookId,
  bookName,
  bookAbbrev,
  chapterNum,
  chapterCount,
  kicker,
  available,
  prev,
  next,
  children,
}: {
  /** The chapter in the Bible the page is printed in. */
  page: ChapterPage;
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
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const reading = useBibleReading();

  const [chosenId, setTranslationId] = useState<TranslationId>(DEFAULT_TRANSLATION);
  const [view, setView] = useState<ReaderView>("read");
  // The Greek and Hebrew are tied to the words of the Berean Bible.
  const translationId: TranslationId = view === "words" ? "BSB" : chosenId;
  const [marks, setMarks] = useState<Marks>({ highlights: {}, bookmarks: [], notes: {} });
  const [prefs, setPrefs] = useState<ReaderPrefs>(DEFAULT_PREFS);
  // Multi-verse selection. Tapping a verse toggles its membership.
  const [selection, setSelection] = useState<number[]>([]);
  const [shareVerse, setShareVerse] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [beside, setBeside] = useState<TranslationId[]>([]);
  const [words, setWords] = useState<WordData | null>(null);
  const [word, setWord] = useState<{ strongs: string; verse: number; text: string } | null>(null);
  const [pages, setPages] = useState<Partial<Record<TranslationId, ChapterPage>>>({ [DEFAULT_TRANSLATION]: initial });
  const [failed, setFailed] = useState<Partial<Record<TranslationId, boolean>>>({});
  const [hintDismissed, setHintDismissed] = useState(true);
  const [listenOpen, setListenOpen] = useState(false);
  const [listenReq, setListenReq] = useState<{ index: number; nonce: number }>({ index: 0, nonce: 0 });
  const [speaking, setSpeaking] = useState<number | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerAnchor, setPickerAnchor] = useState<{ left: number; bottom: number } | null>(null);
  const [biblesOpen, setBiblesOpen] = useState(false);
  const [displayOpen, setDisplayOpen] = useState(false);
  const [barHidden, setBarHidden] = useState(false);
  // Roving tab stop for the verse-number buttons (keyboard selection).
  const [rovingVerse, setRovingVerse] = useState(1);
  const [flashVerse, setFlashVerse] = useState<number | null>(null);
  const [dockHeight, setDockHeight] = useState(0);

  const articleRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const displayRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const prevCueRef = useRef<HTMLDivElement>(null);
  const nextCueRef = useRef<HTMLDivElement>(null);
  const lastTapped = useRef<number | null>(null);

  const title = chapterName(bookId, bookName, chapterNum);
  const picture = bookWindow(bookId);
  const oldTestament = kicker?.startsWith("Old") ?? false;

  useEffect(() => {
    setMarks(loadMarks());
    setPrefs(loadPrefs());
    setBeside(loadBeside(available));
    try {
      setTranslationId(chosenTranslation(available));
      setHintDismissed(window.localStorage.getItem(HINT_KEY) === "1");
    } catch {
      setHintDismissed(false);
    }
    const url = new URL(window.location.href);
    const asked = url.searchParams.get("view");
    if (asked === "beside" || asked === "words") setView(asked);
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

  // The chapter in the Bible the reader chose. A chapter kept on the device
  // answers when the network does not.
  useEffect(() => {
    if (!mounted || pages[translationId] || failed[translationId]) return;
    const ctl = new AbortController();
    void (async () => {
      let page: ChapterPage | null = await richChapter(translationId, bookId, chapterNum, ctl.signal);
      if (!page && !ctl.signal.aborted) {
        const kept = await fetch(`/api/bible/${translationId}/${bookId}/${chapterNum}`, { signal: ctl.signal })
          .then((r) => (r.ok ? (r.json() as Promise<ChapterText>) : null))
          .catch(() => null);
        if (kept?.verses?.length) page = pageOf(kept.verses);
      }
      if (ctl.signal.aborted) return;
      if (page) setPages((p) => ({ ...p, [translationId]: page }));
      else setFailed((p) => ({ ...p, [translationId]: true }));
    })();
    return () => ctl.abort();
  }, [translationId, bookId, chapterNum, pages, failed, mounted]);

  // The Greek or Hebrew behind the words, once somebody asks to see it.
  const [wordsGone, setWordsGone] = useState(false);
  useEffect(() => {
    if (view !== "words" || words) return;
    const ctl = new AbortController();
    setWordsGone(false);
    void wordsOf(bookId, chapterNum, ctl.signal).then((r) => {
      if (ctl.signal.aborted) return;
      if (r) setWords({ lang: r.language === "Greek" ? "grc" : "he", verses: r.verses, words: r.words });
      else setWordsGone(true);
    });
    return () => ctl.abort();
  }, [view, words, bookId, chapterNum]);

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

  // Tuck the toolbar away while scrolling down (phones).
  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;
    const measure = () => {
      raf = 0;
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
    if (view === "words") setView("read");
    setFailed((p) => ({ ...p, [t]: false }));
    try {
      window.localStorage.setItem(TRANSLATION_PREF, t);
    } catch {}
  }

  function changeBeside(ids: TranslationId[]) {
    setBeside(ids);
    saveBeside(ids);
  }

  function changeView(v: ReaderView, scroll = false) {
    setView(v);
    setWord(null);
    setSelection([]);
    const url = new URL(window.location.href);
    if (v === "read") url.searchParams.delete("view");
    else url.searchParams.set("view", v);
    window.history.replaceState(window.history.state, "", url);
    if (scroll) window.setTimeout(() => topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }), 60);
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

  const chapter = pages[translationId];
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

  const lineMode = mounted && prefs.layout === "line";
  const lines = useMemo(
    () => (chapter ? pageLines(chapter.blocks, { paragraphs: chapter.features.paragraphs, byVerse: lineMode }) : []),
    [chapter, lineMode],
  );
  const labels = useMemo(() => Object.fromEntries((chapter?.verses ?? []).map((v) => [v.v, verseLabel(v)])), [chapter]);
  const mine = useMemo(() => {
    const at = `${translationId}:${bookId}:${chapterNum}:`;
    const of = (k: string) => (k.startsWith(at) ? Number(k.slice(at.length)) : 0);
    const colors: Record<number, HighlightColor> = {};
    for (const [k, c] of Object.entries(marks.highlights)) if (of(k)) colors[of(k)] = c;
    return { colors, bookmarked: new Set(marks.bookmarks.map(of)), noted: new Set(Object.keys(marks.notes).map(of)) };
  }, [marks, translationId, bookId, chapterNum]);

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
  const serif = !mounted || prefs.typeface === "serif";

  const isRead = reading.mounted && reading.isRead(bookId, chapterNum);
  const readInBook = reading.mounted ? (reading.read[bookId]?.length ?? 0) : 0;
  const shortTitle = bookAbbrev && bookName.length > 9 ? `${bookAbbrev} ${chapterNum}` : title;
  const isFailed = Boolean(failed[translationId]) && !chapter;
  const fontSize = serif
    ? `calc(clamp(1.2rem, 1.08rem + 0.5vw, 1.34rem) * ${fontScale})`
    : `calc(clamp(1.06rem, 1rem + 0.3vw, 1.14rem) * ${fontScale})`;
  const gaps = Object.entries(chapter?.gaps ?? {}).filter(([, g]) => g.kind !== "joined");

  function toggleRead() {
    const now = reading.toggle(bookId, chapterNum);
    toast(now ? `${bookName} ${chapterNum} marked as read` : "Marked as unread");
  }

  // ── The dock's inputs (only meaningful with a selection) ─────────────
  const single = selection.length === 1 ? selection[0] : null;
  const crossRefs = useCrossReferences(bookId, chapterNum, single, translationId);
  const singleKey = single !== null ? verseKey(translationId, bookId, chapterNum, single) : null;
  const dockLinks: DockLink[] = [];
  if (single !== null) {
    dockLinks.push({ label: "Open verse page", href: `/verse/${bookId}/${chapterNum}/${single}` });
  }
  if (selection.length > 0) {
    const from = Math.min(...selection), to = Math.max(...selection);
    dockLinks.push({
      label: "Learn by heart",
      href: `/memory?ref=${encodeURIComponent(`${bookName} ${chapterNum}:${from}${to > from ? `-${to}` : ""}`)}&in=${translationId}`,
      title: "Learn these verses by heart",
    });
  }
  dockLinks.push({ label: "Pray this", href: "/pray", title: "Open the prayer page to pray this passage" });
  if (lensMatch) dockLinks.push({ label: "Christ in this passage", href: "/jesus#emphases" });

  const navButton =
    "grid h-11 w-11 shrink-0 place-items-center text-ink-700 transition-colors hover:bg-ink-100 hover:text-flame-700";
  const toolButton =
    "inline-flex h-11 min-w-[2.75rem] shrink-0 items-center justify-center gap-1.5 px-3 text-[15px] text-ink-700 transition-colors hover:bg-ink-100 hover:text-ink-900";
  const views: { id: ReaderView; label: string }[] = [
    { id: "read", label: "Read" },
    { id: "beside", label: "Side by side" },
    ...(available.includes("BSB") ? [{ id: "words" as const, label: oldTestament ? "Hebrew words" : "Greek words" }] : []),
  ];

  return (
    <article ref={articleRef} className="reader" data-view={view} style={dockHeight ? { paddingBottom: dockHeight } : undefined}>
      {/* ── The book's window. Beside the page on a wide screen, cut across the top of it on a phone. */}
      <div className="reader-hall" data-theme="dark">
        <div className="reader-window" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/glass/${picture}.a.svg`} alt="" width={600} height={800} fetchPriority="high" className="reader-glass" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={glass(picture)} alt="" width={600} height={800} className="reader-light" />
        </div>
        <div className="reader-over md:hidden">
          <Link href={`/bible/${bookId}`} aria-label={`All of ${bookName}`} className="reader-key w-12">
            <Icon id="chevron-left" size={20} />
          </Link>
          <button type="button" onClick={toggleListen} aria-pressed={listenOpen} className="reader-key px-4">
            <svg aria-hidden viewBox="0 0 12 14" width="11" height="13" fill="currentColor">
              <path d="M0 0l12 7L0 14z" />
            </svg>
            Listen
          </button>
        </div>
      </div>

      <div className="reader-page">
        {/* ── Tools, which follow you down the chapter ─────────── */}
        <div
          className={[
            "reader-bar no-print",
            barHidden && !displayOpen ? "max-md:pointer-events-none max-md:-translate-y-[160%]" : "",
          ].join(" ")}
        >
          {prev ? (
            <Link href={prevHref!} rel="prev" aria-label={`Previous chapter: ${prev.bookName} ${prev.chapter}`} className={navButton}>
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
            aria-label={`${title}. Choose another book or chapter`}
            className="inline-flex h-11 min-w-0 items-center gap-1.5 px-2 font-display text-[1.1rem] text-ink-900 transition-colors hover:bg-ink-100 sm:px-3"
          >
            <span className="truncate sm:hidden">{shortTitle}</span>
            <span className="hidden truncate sm:inline">{title}</span>
            <Icon id="chevron-down" size={14} className="shrink-0 text-ink-500" />
          </button>
          {next ? (
            <Link href={nextHref!} rel="next" aria-label={`Next chapter: ${next.bookName} ${next.chapter}`} className={navButton}>
              <Icon id="chevron-right" />
            </Link>
          ) : (
            <span aria-hidden className={`${navButton} pointer-events-none opacity-30`}>
              <Icon id="chevron-right" />
            </span>
          )}

          <span className="flex-1" />

          <button
            type="button"
            onClick={() => setBiblesOpen(true)}
            aria-haspopup="dialog"
            aria-label={`Bible: ${translations[chosenId].nameEn}. Choose another`}
            className={`${toolButton} font-medium text-ink-900`}
          >
            <span className="max-w-[5.5rem] truncate">{translations[chosenId].abbrev}</span>
            <Icon id="chevron-down" size={13} className="text-ink-500" />
          </button>
          <button
            type="button"
            onClick={toggleListen}
            aria-pressed={listenOpen}
            title="Read this chapter aloud"
            className={`${toolButton} ${listenOpen ? "!bg-flame-50 !text-flame-700" : ""} max-[400px]:hidden`}
          >
            <Icon id="speaker" />
            <span className="sr-only sm:not-sr-only">Listen</span>
          </button>
          <div ref={displayRef} className="relative">
            <button
              type="button"
              onClick={() => setDisplayOpen((v) => !v)}
              aria-haspopup="dialog"
              aria-expanded={displayOpen}
              aria-label="How the page looks"
              title="Text size, layout and notes"
              className={`${toolButton} ${displayOpen ? "!bg-ink-100 !text-ink-900" : ""}`}
            >
              <span aria-hidden className="font-display text-[1.2rem] leading-none">
                A<span className="text-[0.78em]">a</span>
              </span>
            </button>
            {displayOpen && (
              <div role="dialog" aria-label="How the page looks" className="card absolute right-0 top-full z-40 mt-2 max-h-[calc(100svh-11rem)] w-[min(23rem,calc(100vw-1.5rem))] animate-scale-in overflow-y-auto p-4">
                <ReaderSettings
                  prefs={prefs}
                  onChange={updatePrefs}
                  has={{
                    headings: chapter?.features.headings ?? false,
                    footnotes: chapter?.features.footnotes ?? false,
                    wordsOfJesus: chapter?.features.wordsOfJesus ?? false,
                    voices: Object.keys(chapter?.speakers ?? {}).length > 0,
                  }}
                />
              </div>
            )}
          </div>
        </div>

        <div className="reader-sheet">
          {/* ── Title ───────────────────────────────────────────── */}
          <header ref={topRef} className="scroll-mt-32">
            <p className="flex flex-wrap items-center gap-x-2 text-[15px] text-ink-600">
              <Link href={`/bible/${bookId}`} className="font-medium text-flame-700 hover:underline">
                {bookName}
              </Link>
              {kicker && <span>{kicker.replace(" · ", ", ")}</span>}
            </p>
            <h1 className="reader-title">{title}</h1>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-ink-600">
              <span lang={meta.iso}>{meta.name}</span>
              {chapter && (
                <span className="tabular">
                  {chapter.verses.length} verses, about {minutes} {minutes === 1 ? "minute" : "minutes"}
                </span>
              )}
              {isRead && (
                <span className="inline-flex items-center gap-1.5 font-medium text-flame-700">
                  <Icon id="check" size={15} strokeWidth={2.6} /> Read
                </span>
              )}
            </p>
            <div role="tablist" aria-label="Ways to read this chapter" className="reader-views no-print">
              {views.map((v) => (
                <button key={v.id} type="button" role="tab" aria-selected={view === v.id} onClick={() => changeView(v.id)}>
                  {v.label}
                </button>
              ))}
            </div>
          </header>

          {/* Listen — the current chapter read aloud */}
          {mounted && listenOpen && chapter && (
            <div ref={playerRef} className="mt-6 scroll-mt-36">
              <NeuralAudioPlayer
                key={`${translationId}:${bookId}:${chapterNum}`}
                title={`${title}, ${meta.name}`}
                eyebrow="Listen"
                segments={narration}
                lang={meta.iso}
                playRequest={listenReq}
                onComplete={readingEnded}
                onPart={(i) => setSpeaking(i === null ? null : (chapter.verses[i]?.v ?? null))}
                resolveAudioUrl={() => chapterRecording(translationId, bookId, chapterNum)?.url ?? null}
                recordingLabel={chapterRecording(translationId, bookId, chapterNum)?.label}
              />
              {humanReadings(translationId, bookId, chapterNum).length > 0 && (
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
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
                <label className="mt-2 flex min-h-[2.75rem] items-center gap-2.5 text-[15px] text-ink-700">
                  <input type="checkbox" checked={keepListening} onChange={(e) => changeKeepListening(e.target.checked)} className="h-5 w-5 accent-flame-600" />
                  Keep listening into {chapterName(next.book, next.bookName, next.chapter)}
                </label>
              )}
            </div>
          )}

          {/* One-time hint */}
          {mounted && !hintDismissed && view === "read" && (
            <div className="mt-6 flex items-center gap-2 border-l-4 border-flame-600 bg-flame-50 py-1 pl-4 pr-1 text-[15px] text-ink-800">
              <p className="min-w-0 flex-1 leading-relaxed">
                <strong className="font-semibold">Tap a verse</strong> to mark it, write on it or share it.
              </p>
              <button type="button" onClick={dismissHint} className="btn btn-ghost btn-sm min-h-[2.75rem] shrink-0 text-flame-700">
                Got it
              </button>
            </div>
          )}
          {view === "words" && (
            <p className="mt-6 border-l-4 border-flame-600 bg-flame-50 px-4 py-3 text-[15px] leading-relaxed text-ink-800">
              {wordsGone
                ? "The words behind this chapter need a connection to load."
                : `Over each word stands the ${oldTestament ? "Hebrew or Aramaic" : "Greek"} it was translated from, in its dictionary form. Tap one for its meaning and every other place it is used.`}
              {chosenId !== "BSB" && " They are matched to the Berean Standard Bible, so that is the one shown here."}
            </p>
          )}

          {/* ── The chapter ─────────────────────────────────────── */}
          <div ref={textRef} className="mt-7 md:mt-9" style={{ touchAction: "pan-y pinch-zoom" }}>
            {view === "beside" && mounted ? (
              <SideBySide
                bookId={bookId}
                chapter={chapterNum}
                first={translationId}
                others={beside}
                available={available}
                selection={selection}
                onVerse={onVerseClick}
                onChange={changeBeside}
                fontSize={`calc(1.12rem * ${fontScale})`}
              />
            ) : chapter ? (
              <div
                lang={meta.iso}
                dir={meta.dir}
                className={`page-text ${view === "words" ? "is-words" : ""} ${lineMode ? "is-rows" : ""} ${chapter.features.poetry ? "" : "is-plain"}`}
                style={{
                  fontFamily: serif ? "var(--font-serif)" : "var(--font-sans)",
                  fontSize,
                  lineHeight: view === "words" ? 1.4 : compact ? 1.5 : serif ? 1.68 : 1.75,
                }}
              >
                <PageText
                  lines={lines}
                  labels={labels}
                  colors={mine.colors}
                  bookmarked={mine.bookmarked}
                  noted={mine.noted}
                  selection={selection}
                  flash={flashVerse}
                  speaking={speaking}
                  roving={rovingVerse}
                  showHeadings={prefs.headings}
                  showNumbers={prefs.numbers}
                  showNotes={prefs.footnotes}
                  red={prefs.red}
                  voices={prefs.voices ? chapter.speakers : undefined}
                  words={view === "words" ? words : null}
                  activeWord={word?.strongs}
                  onWord={(strongs, verse, text) => {
                    setSelection([]);
                    setWord({ strongs, verse, text });
                  }}
                  onVerse={onVerseClick}
                  onVerseKey={onVerseKey}
                  onVerseFocus={setRovingVerse}
                />
              </div>
            ) : isFailed ? (
              <div className="max-w-md py-6">
                <h2 className="text-2xl text-ink-900">{meta.nameEn} didn&apos;t load.</h2>
                <p className="mt-2 leading-relaxed text-ink-600">
                  {meta.bundled
                    ? "The connection dropped before the chapter arrived."
                    : `${meta.name} is read live from its own service, and that service didn’t answer just now.`}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button type="button" onClick={() => setFailed((p) => ({ ...p, [translationId]: false }))} className="btn btn-primary">
                    Try again
                  </button>
                  {translationId !== DEFAULT_TRANSLATION && (
                    <button type="button" onClick={() => pickTranslation(DEFAULT_TRANSLATION)} className="btn btn-outline">
                      Read it in the {translations[DEFAULT_TRANSLATION].abbrev}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <ChapterSkeleton label={`Opening ${meta.nameEn}…`} />
            )}
          </div>

          {/* What this Bible does with its verses, and whose work it is. */}
          {chapter && view !== "beside" && (gaps.length > 0 || chapter.extras.length > 0) && (
            <ul className="mt-8 space-y-1.5 text-[15px] leading-relaxed text-ink-600">
              {gaps.map(([v, g]) => (
                <li key={v}>
                  <GapNote verse={Number(v)} gap={g} bookId={bookId} chapter={chapterNum} name={meta.nameEn} />
                </li>
              ))}
              {chapter.extras.map((x) => (
                <li key={x.own}>
                  After verse {x.after} this Bible also has its own verse {x.own}: <span lang={meta.iso}>{x.text}</span>
                </li>
              ))}
            </ul>
          )}
          {meta.attribution && chapter && (
            <p className="mt-8 text-sm leading-relaxed text-ink-600">{meta.attribution}</p>
          )}

          {/* ── Your marks in this chapter ──────────────────────── */}
          {mounted && hasMarks && (
            <section aria-label="Your marks in this chapter" className="mt-10 border-t border-ink-200 pt-5">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[15px] text-ink-600">
                <h2 className="text-xl text-ink-900">Your marks here</h2>
                <span className="tabular">
                  {[
                    [totalHighlights, "highlight"],
                    [totalBookmarks, "bookmark"],
                    [totalNotes, "note"],
                  ]
                    .filter(([n]) => n)
                    .map(([n, w]) => `${n} ${w}${n === 1 ? "" : "s"}`)
                    .join(", ")}
                </span>
                <Link href="/bible/my" className="ml-auto inline-flex min-h-[2.75rem] items-center font-medium text-flame-700 hover:underline">
                  All my marks
                </Link>
              </div>
              {chapterNotes.length > 0 && (
                <ul className="mt-2 divide-y divide-ink-200 border-y border-ink-200">
                  {chapterNotes.map((n) => (
                    <li key={n.v}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelection([n.v]);
                          lastTapped.current = n.v;
                          document.getElementById(`v${n.v}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
                        }}
                        className="flex w-full items-baseline gap-4 py-3 text-left hover:bg-ink-100"
                      >
                        <span className="tabular shrink-0 font-display text-lg text-flame-700">{n.v}</span>
                        <span className="min-w-0 flex-1 whitespace-pre-line leading-relaxed text-ink-800">{n.text}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>

        {/* ── End of chapter: the window you are lighting ───────── */}
        <section aria-label="End of chapter" className="reader-end nave" data-theme="dark">
          <LitWindow name={picture} read={readInBook} total={chapterCount} className="reader-end-window" />
          <div className="min-w-0">
            <h2 className="text-[1.9rem] leading-tight text-white md:text-4xl">
              {readInBook >= chapterCount
                ? `You have read all of ${bookName}.`
                : isRead
                  ? `You have read ${title}.`
                  : `Mark ${title} as read.`}
            </h2>
            <p className="mt-3 max-w-md text-[16px] leading-relaxed text-ink-700">
              {readInBook > 0
                ? `You have read ${readInBook} of the ${chapterCount} ${chapterCount === 1 ? "chapter" : "chapters"} in ${bookName}. Each one lights more of its window.`
                : `Each chapter you read lights part of this window. Only you can see it.`}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3 max-sm:-ml-[8.5rem] max-sm:mt-7">
              <button type="button" onClick={toggleRead} aria-pressed={isRead} className={`btn ${isRead ? "btn-outline" : "btn-primary"}`}>
                <Icon id="check" size={18} strokeWidth={2.4} />
                {isRead ? "Read" : "Mark as read"}
              </button>
              {available.length > 1 && view !== "beside" && (
                <button type="button" onClick={() => changeView("beside", true)} className="btn btn-outline">
                  Compare translations
                </button>
              )}
            </div>
          </div>
        </section>
        {next ? (
          <Link href={nextHref!} rel="next" className="reader-next group">
            <Pane name={bookWindow(next.book)} className="h-full w-28 shrink-0 sm:w-44" />
            <span className="min-w-0 flex-1 py-5">
              <span className="block text-[15px] text-ink-600">{next.book === bookId ? "Next chapter" : "Next book"}</span>
              <span className="mt-0.5 block font-display text-2xl leading-tight text-ink-900 sm:text-3xl">
                {chapterName(next.book, next.bookName, next.chapter)}
              </span>
            </span>
            <Icon id="arrow-right" size={24} className="mr-5 shrink-0 text-flame-700 transition-transform group-hover:translate-x-1 sm:mr-8" />
          </Link>
        ) : (
          <p className="reader-sheet !pb-0 text-ink-700">
            This is the last page of Scripture. &ldquo;{nested(bible("Revelation 22:20 | Amen. Come, Lord Jesus"))}&rdquo;{" "}
            <Link href="/verse/revelation/22/20" className="whitespace-nowrap text-flame-700 hover:underline">
              Revelation 22:20
            </Link>
          </p>
        )}
        <div className="reader-sheet !pt-0">{children}</div>
      </div>

      {/* Swipe cues (phones) */}
      {prev && <SwipeCue ref={prevCueRef} side="left" label={chapterName(prev.book, prev.bookName, prev.chapter)} />}
      {next && <SwipeCue ref={nextCueRef} side="right" label={chapterName(next.book, next.bookName, next.chapter)} />}

      {/* ── A Greek or Hebrew word ────────────────────────────── */}
      {word && (
        <WordPanel strongs={word.strongs} said={word.text} at={`${title}:${word.verse || 1}`} onClose={() => setWord(null)} />
      )}

      {/* ── Verse actions, docked under the thumb ─────────────── */}
      {mounted && !word && selection.length > 0 && chapter && (
        <VerseDock
          ref={dockRef}
          reference={selectionRef()}
          count={selection.length}
          translationAbbrev={meta.abbrev}
          swatches={HIGHLIGHT_COLORS}
          activeSwatch={prefs.highlightColor}
          anyHighlighted={selection.some((v) => Boolean(mine.colors[v]))}
          onHighlight={(id) => applyHighlight(id as HighlightColor)}
          onClearHighlight={clearHighlight}
          bookmarked={selection.every((v) => mine.bookmarked.has(v))}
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
          crossRefs={crossRefs}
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
      <BiblePicker
        open={biblesOpen}
        onClose={() => setBiblesOpen(false)}
        available={available}
        chosen={[chosenId]}
        onChoose={(id) => {
          pickTranslation(id);
          setBiblesOpen(false);
        }}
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

/** Why a verse number has no words in this Bible. */
function GapNote({ verse, gap, bookId, chapter, name }: { verse: number; gap: Gap; bookId: string; chapter: number; name: string }) {
  if (gap.kind === "elsewhere")
    return (
      <>
        Verse {verse} is printed at{" "}
        <Link href={`/bible/${bookId}/${gap.chapter}#v${gap.verse}`} className="link-underline text-flame-700">
          {gap.chapter === chapter ? `verse ${gap.verse}` : `chapter ${gap.chapter}, verse ${gap.verse}`}
        </Link>{" "}
        in the {name}.
      </>
    );
  return (
    <>
      The {name} leaves out verse {verse}, most often because the oldest copies don&apos;t have it.{" "}
      <Link href={`/verse/${bookId}/${chapter}/${verse}`} className="link-underline text-flame-700">
        See it in other Bibles
      </Link>
    </>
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
        "pointer-events-none fixed top-1/2 z-30 flex items-center gap-1.5 border border-ink-200 bg-card px-3 py-2 text-xs font-medium text-ink-700 opacity-0 md:hidden",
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
