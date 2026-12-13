"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { canon, getBook } from "@/data/bible/canon";
import { slotKey, SLOT_CHANGE_EVENT } from "@/lib/slots";
import { translations, type TranslationId } from "@/data/bible/translations";
import { HIGHLIGHT_COLORS, highlightBg, highlightOf } from "@/components/bible/highlights";
import { Icon } from "@/components/bible/icons";
import { Glyph } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";

type Marks = {
  /** Keyed by verseKey -> color id (migrated from older string[] shape). */
  highlights: Record<string, string>;
  bookmarks: string[];
  notes: Record<string, string>;
};

const MARKS_BASE = "scripture-theory-bible-marks";
function MARKS_STORAGE() {
  return slotKey(MARKS_BASE);
}

type Mark = {
  type: "highlight" | "bookmark" | "note";
  translation: TranslationId;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  note?: string;
};

function parseKey(key: string): {
  translation: TranslationId;
  bookId: string;
  chapter: number;
  verse: number;
} | null {
  const parts = key.split(":");
  if (parts.length !== 4) return null;
  const [translation, bookId, chStr, vStr] = parts;
  const chapter = Number(chStr);
  const verse = Number(vStr);
  if (Number.isNaN(chapter) || Number.isNaN(verse)) return null;
  return { translation: translation as TranslationId, bookId, chapter, verse };
}

function loadMarks(): Marks {
  const empty: Marks = { highlights: {}, bookmarks: [], notes: {} };
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(MARKS_STORAGE());
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    // Migrate legacy string[] highlights into a Record so MyBible stays in sync.
    let highlights: Record<string, string> = {};
    if (Array.isArray(parsed.highlights)) {
      for (const k of parsed.highlights) highlights[k] = "amber";
    } else if (parsed.highlights && typeof parsed.highlights === "object") {
      highlights = parsed.highlights as Record<string, string>;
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
  window.localStorage.setItem(MARKS_STORAGE(), JSON.stringify(m));
}

/** Everything marked on one verse, shown as one card. */
type Entry = {
  key: string;
  translation: TranslationId;
  bookId: string;
  bookName: string;
  order: number;
  chapter: number;
  verse: number;
  color?: string;
  bookmarked: boolean;
  note?: string;
};

type Filter = "all" | "highlight" | "bookmark" | "note";

const UNDO_MS = 8000;
const FETCH_LANES = 4;
const FETCH_TIMEOUT_MS = 12_000;

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

export default function MyBible() {
  const [marks, setMarks] = useState<Marks>({ highlights: {}, bookmarks: [], notes: {} });
  const [filter, setFilter] = useState<Filter>("all");
  const [color, setColor] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [undo, setUndo] = useState<{ before: Marks; label: string } | null>(null);
  /** Verse text per chapter ("WEB:john:3" → verse → text), loaded as needed. */
  const [texts, setTexts] = useState<Record<string, Record<number, string>>>({});
  const requested = useRef(new Set<string>());
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    setMarks(loadMarks());
    setMounted(true);
    const onSlot = () => setMarks(loadMarks());
    window.addEventListener(SLOT_CHANGE_EVENT, onSlot);
    return () => {
      alive.current = false;
      window.removeEventListener(SLOT_CHANGE_EVENT, onSlot);
    };
  }, []);

  // The undo offer goes away by itself.
  useEffect(() => {
    if (!undo) return;
    const t = window.setTimeout(() => setUndo(null), UNDO_MS);
    return () => window.clearTimeout(t);
  }, [undo]);

  const all: Mark[] = useMemo(() => {
    const out: Mark[] = [];
    for (const key of Object.keys(marks.highlights)) {
      const p = parseKey(key);
      if (!p) continue;
      const book = getBook(p.bookId);
      if (!book) continue;
      out.push({ type: "highlight", ...p, bookName: book.name });
    }
    for (const key of marks.bookmarks) {
      const p = parseKey(key);
      if (!p) continue;
      const book = getBook(p.bookId);
      if (!book) continue;
      out.push({ type: "bookmark", ...p, bookName: book.name });
    }
    for (const [key, note] of Object.entries(marks.notes)) {
      const p = parseKey(key);
      if (!p) continue;
      const book = getBook(p.bookId);
      if (!book) continue;
      out.push({ type: "note", ...p, bookName: book.name, note });
    }
    // Sort by canonical book order, then chapter, then verse.
    return out.sort((a, b) => {
      const ba = canon.findIndex((x) => x.id === a.bookId);
      const bb = canon.findIndex((x) => x.id === b.bookId);
      if (ba !== bb) return ba - bb;
      if (a.chapter !== b.chapter) return a.chapter - b.chapter;
      if (a.verse !== b.verse) return a.verse - b.verse;
      const order = { highlight: 0, bookmark: 1, note: 2 } as const;
      return order[a.type] - order[b.type];
    });
  }, [marks]);

  // One entry per verse: its highlight, bookmark and note together.
  const entries: Entry[] = useMemo(() => {
    const byKey = new Map<string, Entry>();
    for (const m of all) {
      const key = `${m.translation}:${m.bookId}:${m.chapter}:${m.verse}`;
      let e = byKey.get(key);
      if (!e) {
        e = {
          key,
          translation: m.translation,
          bookId: m.bookId,
          bookName: m.bookName,
          order: getBook(m.bookId)?.order ?? 999,
          chapter: m.chapter,
          verse: m.verse,
          bookmarked: false,
        };
        byKey.set(key, e);
      }
      if (m.type === "highlight") e.color = marks.highlights[key];
      if (m.type === "bookmark") e.bookmarked = true;
      if (m.type === "note") e.note = m.note;
    }
    return Array.from(byKey.values());
  }, [all, marks.highlights]);

  // Fetch the words of each marked verse, a chapter at a time, a few at once.
  useEffect(() => {
    const want: string[] = [];
    for (const e of entries) {
      const k = `${e.translation}:${e.bookId}:${e.chapter}`;
      if (!requested.current.has(k)) {
        requested.current.add(k);
        want.push(k);
      }
    }
    if (want.length === 0) return;
    const lane = async () => {
      while (want.length && alive.current) {
        const k = want.shift()!;
        const [t, b, c] = k.split(":");
        // A slow upstream translation must not hold up the others in the queue.
        const ctl = new AbortController();
        const timer = window.setTimeout(() => ctl.abort(), FETCH_TIMEOUT_MS);
        try {
          const res = await fetch(`/api/bible/${t}/${b}/${c}`, { signal: ctl.signal });
          if (!res.ok) continue;
          const data = (await res.json()) as { verses?: { v: number; t: string }[] };
          const map: Record<number, string> = {};
          for (const row of data.verses ?? []) map[row.v] = row.t;
          if (alive.current) setTexts((prev) => ({ ...prev, [k]: map }));
        } catch {
          /* the reference still shows; the words are a nicety */
        } finally {
          window.clearTimeout(timer);
        }
      }
    };
    for (let i = 0; i < FETCH_LANES; i++) lane();
  }, [entries]);

  const textOf = (e: Entry) => texts[`${e.translation}:${e.bookId}:${e.chapter}`]?.[e.verse];

  function commit(next: Marks, undoLabel?: string) {
    if (undoLabel) setUndo({ before: marks, label: undoLabel });
    setMarks(next);
    saveMarks(next);
  }

  function removeHighlight(e: Entry) {
    const highlights = { ...marks.highlights };
    delete highlights[e.key];
    commit({ ...marks, highlights }, `Highlight removed from ${refOf(e)}`);
  }
  function removeBookmark(e: Entry) {
    commit(
      { ...marks, bookmarks: marks.bookmarks.filter((k) => k !== e.key) },
      `Bookmark removed from ${refOf(e)}`,
    );
  }
  function removeNote(e: Entry) {
    const notes = { ...marks.notes };
    delete notes[e.key];
    commit({ ...marks, notes }, `Note deleted from ${refOf(e)}`);
  }
  function saveNote(e: Entry) {
    const text = draft.trim();
    const notes = { ...marks.notes };
    if (text) notes[e.key] = text;
    else delete notes[e.key];
    commit({ ...marks, notes }, text ? undefined : e.note ? `Note deleted from ${refOf(e)}` : undefined);
    setEditing(null);
  }
  function clearAll() {
    commit({ highlights: {}, bookmarks: [], notes: {} }, "Every mark removed");
    setConfirmClear(false);
  }
  function restore() {
    if (!undo) return;
    setMarks(undo.before);
    saveMarks(undo.before);
    setUndo(null);
  }

  function exportText() {
    const lines: string[] = [
      "Scripture Theory · My Bible Marks",
      `Exported ${new Date().toLocaleString()}`,
      "",
    ];
    for (const m of all) {
      const tag = m.type === "highlight" ? "—" : m.type === "bookmark" ? "★" : "✎";
      const ref = `${m.bookName} ${m.chapter}:${m.verse} (${translations[m.translation]?.abbrev ?? m.translation})`;
      lines.push(`${tag} ${ref}`);
      if (m.type === "note" && m.note) lines.push(`   ${m.note}`);
      lines.push("");
    }
    download(lines.join("\n"), "text/plain", "txt");
  }

  function exportMarkdown() {
    // Group by book → chapter for a clean print/share layout
    const byBook = new Map<string, Map<number, Mark[]>>();
    for (const m of all) {
      if (!byBook.has(m.bookName)) byBook.set(m.bookName, new Map());
      const chMap = byBook.get(m.bookName)!;
      if (!chMap.has(m.chapter)) chMap.set(m.chapter, []);
      chMap.get(m.chapter)!.push(m);
    }

    const lines: string[] = [];
    lines.push("# My Bible Marks");
    lines.push("");
    lines.push(`> Exported from Scripture Theory · ${new Date().toLocaleString()}`);
    lines.push(
      `> ${Object.keys(marks.highlights).length} highlight${Object.keys(marks.highlights).length === 1 ? "" : "s"} · ${marks.bookmarks.length} bookmark${marks.bookmarks.length === 1 ? "" : "s"} · ${Object.keys(marks.notes).length} note${Object.keys(marks.notes).length === 1 ? "" : "s"}`
    );
    lines.push("");

    for (const [bookName, chMap] of byBook) {
      lines.push(`## ${bookName}`);
      lines.push("");
      const sortedChapters = Array.from(chMap.keys()).sort((a, b) => a - b);
      for (const ch of sortedChapters) {
        lines.push(`### Chapter ${ch}`);
        lines.push("");
        const sortedMarks = chMap.get(ch)!.slice().sort((a, b) => a.verse - b.verse);
        for (const m of sortedMarks) {
          const abbrev = translations[m.translation]?.abbrev ?? m.translation;
          const ref = `${bookName} ${ch}:${m.verse} (${abbrev})`;
          if (m.type === "note") {
            lines.push(`- **✎ ${ref}**`);
            if (m.note) {
              for (const para of m.note.split("\n")) {
                lines.push(`  > ${para}`);
              }
            }
          } else if (m.type === "bookmark") {
            lines.push(`- ★ ${ref}`);
          } else {
            lines.push(`- — ${ref}`);
          }
        }
        lines.push("");
      }
    }

    lines.push("");
    lines.push("---");
    lines.push("");
    lines.push("*Your Bible marks live on your device. Scripture Theory · scripture-theory.vercel.app*");

    download(lines.join("\n"), "text/markdown", "md");
  }

  if (!mounted) {
    return (
      <div aria-busy="true" className="space-y-3">
        <div className="skeleton h-28 rounded-3xl" />
        <div className="skeleton h-24 rounded-2xl" />
        <div className="skeleton h-24 rounded-2xl" />
        <span className="sr-only">Loading your marks…</span>
      </div>
    );
  }

  const undoBar = undo && (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-4">
      <div
        role="status"
        className="surface-night pointer-events-auto flex max-w-full items-center gap-3 rounded-full border py-1.5 pl-5 pr-1.5 text-sm shadow-lift animate-scale-in"
      >
        <span className="truncate">{undo.label}</span>
        <button
          type="button"
          onClick={restore}
          className="inline-flex min-h-[2.5rem] shrink-0 items-center rounded-full bg-white/15 px-4 font-medium text-white hover:bg-white/25"
        >
          Undo
        </button>
      </div>
    </div>
  );

  if (entries.length === 0) {
    return (
      <>
        <EmptyState
          glyph="bookmark"
          title="No marks yet."
          action={
            <Link href="/bible/john/3" className="btn btn-primary">
              Start with John 3
              <Icon id="arrow-right" size={16} />
            </Link>
          }
        >
          Open any chapter of the Bible and tap a verse — you&apos;ll be able to highlight it, bookmark it,
          or save a personal note. Everything you mark shows up here.
        </EmptyState>
        {undoBar}
      </>
    );
  }

  const counts = {
    highlight: entries.filter((e) => e.color).length,
    bookmark: entries.filter((e) => e.bookmarked).length,
    note: entries.filter((e) => e.note).length,
  };
  const colorsInUse = HIGHLIGHT_COLORS.filter((c) => entries.some((e) => e.color === c.id));
  const q = query.trim().toLowerCase();

  const visible = entries.filter((e) => {
    if (filter === "highlight" && !e.color) return false;
    if (filter === "bookmark" && !e.bookmarked) return false;
    if (filter === "note" && !e.note) return false;
    if (color && e.color !== color) return false;
    if (!q) return true;
    return [refOf(e), e.note ?? "", textOf(e) ?? ""].some((s) => s.toLowerCase().includes(q));
  });

  const groups: { bookId: string; bookName: string; items: Entry[] }[] = [];
  for (const e of visible) {
    const g = groups[groups.length - 1];
    if (g && g.bookId === e.bookId) g.items.push(e);
    else groups.push({ bookId: e.bookId, bookName: e.bookName, items: [e] });
  }
  const bookCount = new Set(entries.map((e) => e.bookId)).size;
  const narrowed = filter !== "all" || color !== null || q !== "";

  return (
    <div>
      {/* Find · filter · export */}
      <div className="card p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="text-sm text-ink-600">
            <strong className="font-medium text-ink-900">{plural(entries.length, "verse")}</strong> marked
            across {plural(bookCount, "book")}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={exportMarkdown}
              className="btn btn-ghost btn-sm min-h-[2.5rem]"
              title="Export as Markdown — printable, importable, portable"
            >
              <Glyph id="download" size={14} />
              Markdown
            </button>
            <button
              type="button"
              onClick={exportText}
              className="btn btn-ghost btn-sm min-h-[2.5rem]"
              title="Plain text export"
            >
              <Glyph id="download" size={14} />
              Text
            </button>
            {confirmClear ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-300 bg-card py-0.5 pl-3 pr-0.5 text-xs text-ink-700">
                Remove every mark?
                <button type="button" onClick={clearAll} className="btn btn-dark btn-sm min-h-[2.25rem]">
                  Yes, clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="btn btn-ghost btn-sm min-h-[2.25rem]"
                >
                  Keep
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="btn btn-ghost btn-sm min-h-[2.5rem] text-ink-500"
              >
                <Icon id="trash" size={14} />
                Clear all
              </button>
            )}
          </div>
        </div>

        <label className="relative mt-4 block">
          <span className="sr-only">Search your marks</span>
          <Glyph
            id="search"
            size={17}
            strokeWidth={1.8}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400"
          />
          <input
            value={query}
            onChange={(ev) => setQuery(ev.target.value)}
            onKeyDown={(ev) => {
              if (ev.key === "Escape" && query) {
                ev.preventDefault();
                setQuery("");
              }
            }}
            placeholder="Search your notes and marked verses…"
            className="input !rounded-full !py-2.5 !pl-11 text-[16px]"
            autoComplete="off"
            spellCheck={false}
          />
        </label>

        <div
          className="mask-fade-r -mx-4 mt-3 flex items-center gap-1.5 overflow-x-auto px-4 pb-0.5 scrollbar-none md:mx-0 md:flex-wrap md:px-0 md:[mask-image:none]"
          role="group"
          aria-label="Show"
        >
          <FilterPill active={filter === "all"} onClick={() => setFilter("all")} count={entries.length}>
            All
          </FilterPill>
          <FilterPill
            active={filter === "highlight"}
            onClick={() => setFilter("highlight")}
            count={counts.highlight}
          >
            <Icon id="highlighter" size={14} />
            Highlights
          </FilterPill>
          <FilterPill
            active={filter === "bookmark"}
            onClick={() => setFilter("bookmark")}
            count={counts.bookmark}
          >
            <Glyph id="bookmark" size={13} strokeWidth={1.8} />
            Bookmarks
          </FilterPill>
          <FilterPill active={filter === "note"} onClick={() => setFilter("note")} count={counts.note}>
            <Icon id="note" size={14} />
            Notes
          </FilterPill>
          {colorsInUse.length > 1 && (
            <>
              <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-ink-200" />
              {colorsInUse.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={color === c.id}
                  aria-label={`Only ${c.label.toLowerCase()} highlights`}
                  title={c.label}
                  onClick={() => setColor(color === c.id ? null : c.id)}
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors ${
                    color === c.id ? "border-ink-900 bg-card" : "border-transparent hover:border-ink-300"
                  }`}
                >
                  <span className={`h-5 w-5 rounded-full ${c.swatch}`} />
                </button>
              ))}
            </>
          )}
          <span aria-hidden className="w-5 shrink-0 md:hidden" />
        </div>
      </div>

      {narrowed && (
        <p className="mt-4 text-sm text-ink-500" aria-live="polite">
          Showing {visible.length} of {plural(entries.length, "verse")}
          {" · "}
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setColor(null);
              setQuery("");
            }}
            className="text-flame-700 underline-offset-4 hover:underline"
          >
            Show everything
          </button>
        </p>
      )}

      {visible.length === 0 ? (
        <div className="mt-6">
          <EmptyState glyph="search" title="Nothing matches.">
            No marked verse fits that search or filter. Your marks are all still here.
          </EmptyState>
        </div>
      ) : (
        <div className="mt-6 space-y-8">
          {groups.map((g) => (
            <section key={g.bookId} aria-label={g.bookName}>
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h2 className="font-serif text-2xl text-ink-900">
                  <Link href={`/bible/${g.bookId}`} className="hover:text-flame-700">
                    {g.bookName}
                  </Link>
                </h2>
                <span className="tabular text-xs text-ink-500">{plural(g.items.length, "verse")}</span>
              </div>
              <ul className="space-y-3">
                {g.items.map((e) => {
                  const text = textOf(e);
                  const swatch = e.color ? highlightOf(e.color) : null;
                  const abbrev = translations[e.translation]?.abbrev ?? e.translation;
                  const isEditing = editing === e.key;
                  return (
                    <li key={e.key} className="card relative overflow-hidden p-4 pl-5 md:p-5 md:pl-6">
                      {swatch && <span aria-hidden className={`absolute inset-y-0 left-0 w-1.5 ${swatch.swatch}`} />}
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                        <Link
                          href={`/verse/${e.bookId}/${e.chapter}/${e.verse}`}
                          className="font-serif text-lg leading-tight text-ink-900 hover:text-flame-700"
                        >
                          {refOf(e)}
                        </Link>
                        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-500">
                          {abbrev}
                        </span>
                        <Link
                          href={`/bible/${e.bookId}/${e.chapter}#v${e.verse}`}
                          className="ml-auto inline-flex min-h-[2.25rem] items-center gap-1 text-xs text-ink-500 hover:text-flame-700"
                        >
                          Open in chapter
                          <Icon id="arrow-right" size={13} />
                        </Link>
                      </div>

                      {text && (
                        <p className="mt-1.5 font-serif text-[1.05rem] leading-relaxed text-ink-800">
                          <span
                            className={
                              e.color ? `rounded box-decoration-clone px-0.5 ${highlightBg(e.color)}` : undefined
                            }
                          >
                            {text}
                          </span>
                        </p>
                      )}

                      {isEditing ? (
                        <div className="mt-3">
                          <label htmlFor={`note-${e.key}`} className="sr-only">
                            Your note on {refOf(e)}
                          </label>
                          <textarea
                            id={`note-${e.key}`}
                            value={draft}
                            onChange={(ev) => setDraft(ev.target.value)}
                            onKeyDown={(ev) => {
                              if (ev.key === "Escape") setEditing(null);
                              if (ev.key === "Enter" && (ev.metaKey || ev.ctrlKey)) saveNote(e);
                            }}
                            rows={3}
                            autoFocus
                            className="input text-[16px]"
                            placeholder="What is God showing you here?"
                          />
                          <div className="mt-2 flex gap-2">
                            <button type="button" onClick={() => saveNote(e)} className="btn btn-primary btn-sm min-h-[2.5rem]">
                              Save note
                            </button>
                            <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost btn-sm min-h-[2.5rem]">
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        e.note && (
                          <div className="mt-3 rounded-xl bg-card-subtle px-3.5 py-2.5">
                            <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-ink-500">
                              Your note
                            </div>
                            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-ink-800">{e.note}</p>
                          </div>
                        )
                      )}

                      {/* What is on this verse — each mark can be taken off on its own. */}
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        {swatch && (
                          <MarkChip
                            label={`${swatch.label} highlight`}
                            onRemove={() => removeHighlight(e)}
                            removeLabel={`Remove highlight from ${refOf(e)}`}
                          >
                            <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${swatch.swatch}`} />
                          </MarkChip>
                        )}
                        {e.bookmarked && (
                          <MarkChip
                            label="Bookmark"
                            onRemove={() => removeBookmark(e)}
                            removeLabel={`Remove bookmark from ${refOf(e)}`}
                          >
                            <Glyph id="bookmark" size={12} strokeWidth={1.8} fill="currentColor" />
                          </MarkChip>
                        )}
                        {e.note && !isEditing && (
                          <MarkChip
                            label="Note"
                            onRemove={() => removeNote(e)}
                            removeLabel={`Delete note on ${refOf(e)}`}
                          >
                            <Icon id="note" size={12} />
                          </MarkChip>
                        )}
                        {!isEditing && (
                          <button
                            type="button"
                            onClick={() => {
                              setDraft(e.note ?? "");
                              setEditing(e.key);
                            }}
                            className="inline-flex min-h-[2.25rem] items-center gap-1.5 rounded-full px-3 text-xs text-ink-600 hover:bg-ink-100 hover:text-ink-900"
                          >
                            <Icon id={e.note ? "note" : "plus"} size={13} />
                            {e.note ? "Edit note" : "Add a note"}
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      <p className="mt-8 text-xs leading-relaxed text-ink-500">
        These marks are kept in this browser. Export them if you would like a copy that does not depend on
        this device.
      </p>

      {undoBar}
    </div>
  );
}

function refOf(e: { bookName: string; chapter: number; verse: number }) {
  return `${e.bookName} ${e.chapter}:${e.verse}`;
}

function download(content: string, type: string, ext: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `scripture-theory-marks-${new Date().toISOString().slice(0, 10)}.${ext}`;
  a.click();
  URL.revokeObjectURL(url);
}

function FilterPill({
  active,
  onClick,
  count,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`chip h-10 shrink-0 !px-3.5 !text-[13px] ${active ? "chip-active" : ""}`}
    >
      {children}
      <span className={`tabular text-[11px] ${active ? "opacity-70" : "text-ink-400"}`}>{count}</span>
    </button>
  );
}

/** A mark on a verse, with its own remove button. */
function MarkChip({
  label,
  removeLabel,
  onRemove,
  children,
}: {
  label: string;
  removeLabel: string;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink-200 bg-card pl-3 text-xs text-ink-700">
      {children}
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={removeLabel}
        title={removeLabel}
        className="grid h-9 w-8 place-items-center rounded-full text-ink-400 hover:text-ink-900"
      >
        <Icon id="close" size={12} />
      </button>
    </span>
  );
}
