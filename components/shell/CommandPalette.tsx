"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { canon } from "@/data/bible/canon";
import { bundledTranslations } from "@/data/bible/translations";
import { sameScript } from "@/lib/bible-search";
import { chosenTranslation } from "@/lib/bible-reading";
import { parseReference } from "@/lib/reference";
import { paletteItems } from "@/lib/site-map";
import { useRecents } from "@/lib/recents";
import { useSaved } from "@/lib/saved";
import { useUI } from "@/lib/useUI";
import {
  OPEN_PALETTE,
  isApple,
  lockScroll,
  openShortcuts,
  setTheme,
  toast,
  type ThemeChoice,
} from "@/lib/shell";

/* ──────────────────────────────────────────────────────────────────
   CommandPalette — ⌘K / Ctrl+K / "/".

   One box that understands four kinds of intent:
     · a Scripture reference  ("jn 3:16", "Psalm 23", "1 cor 13")
     · a destination          (any page in the site map, any Bible book)
     · words to find          (searches every verse of the Bible, live)
     · a command              (theme, print, copy link, shortcuts)

   With nothing typed it offers the pages you opened last, what you've
   saved, and a handful of everyday starts.
────────────────────────────────────────────────────────────────── */

type Row = {
  id: string;
  group: string;
  title: string;
  sub?: string;
  glyph: GlyphId;
  /** Right-aligned hint — section name, "Verse", "Command". */
  hint?: string;
  href?: string;
  run?: () => void;
  /** Keep the palette open after running (theme switches). */
  keepOpen?: boolean;
};

type VerseHit = {
  book: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  translation?: string;
};

const PAGES = paletteItems();

const STARTS: { href: string; title: string; sub: string; glyph: GlyphId }[] = [
  { href: "/today", title: "Open today", sub: "Your reading, prayer and next step", glyph: "sun" },
  { href: "/bible", title: "Read the Bible", sub: "All 66 books", glyph: "open-book" },
  {
    href: "/pray/nations",
    title: "Pray for today's nation",
    sub: "One nation, by name",
    glyph: "globe",
  },
  {
    href: "/hours",
    title: "Pray the Daily Office",
    sub: "Five minutes, right now",
    glyph: "hours",
  },
  {
    href: "/secret-place",
    title: "Enter the Secret Place",
    sub: "Your private journal",
    glyph: "door",
  },
  {
    href: "/memory",
    title: "Practise a memory verse",
    sub: "Hide the Word in your heart",
    glyph: "memory",
  },
];

function norm(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}

/** Small, forgiving scorer: prefix > word-prefix > substring > keyword. */
function scorePage(q: string, title: string, keywords: string, desc: string): number {
  const t = norm(title);
  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.split(/\s+/).some((w) => w.startsWith(q))) return 60;
  if (t.includes(q)) return 45;
  const words = q.split(/\s+/).filter(Boolean);
  const hay = `${t} ${norm(keywords)} ${norm(desc)}`;
  if (words.length > 0 && words.every((w) => hay.includes(w)))
    return norm(keywords).includes(q) ? 35 : 25;
  return 0;
}

export default function CommandPalette() {
  const router = useRouter();
  const { t } = useUI();
  const recents = useRecents();
  const { saved } = useSaved();

  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [verses, setVerses] = useState<VerseHit[]>([]);
  const [verseTotal, setVerseTotal] = useState(0);
  const [searching, setSearching] = useState(false);
  const [apple, setApple] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQ("");
    setVerses([]);
    setVerseTotal(0);
    setActive(0);
    lastFocus.current?.focus?.();
  }, []);

  // Open: event bus + keyboard.
  useEffect(() => {
    setApple(isApple());
    const show = (initial?: string) => {
      lastFocus.current = document.activeElement as HTMLElement | null;
      if (typeof initial === "string") setQ(initial);
      setOpen(true);
    };
    const onEvent = (e: Event) => show((e as CustomEvent<{ query?: string }>).detail?.query);
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && k === "k") {
        e.preventDefault();
        setOpen((o) => {
          if (!o) lastFocus.current = document.activeElement as HTMLElement | null;
          return !o;
        });
        return;
      }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const el = e.target as HTMLElement | null;
        const typing =
          el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
        if (!typing) {
          e.preventDefault();
          show();
        }
      }
    };
    window.addEventListener(OPEN_PALETTE, onEvent);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_PALETTE, onEvent);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const unlock = lockScroll();
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      unlock();
      cancelAnimationFrame(id);
    };
  }, [open]);

  const query = q.trim();
  const reference = useMemo(() => (query ? parseReference(query) : null), [query]);

  // Live verse search — debounced, cancellable, skipped for references.
  useEffect(() => {
    if (!open) return;
    if (query.length < 3 || reference) {
      setVerses([]);
      setVerseTotal(0);
      setSearching(false);
      return;
    }
    const ctrl = new AbortController();
    setSearching(true);
    const mine = chosenTranslation(bundledTranslations);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/bible/search?q=${encodeURIComponent(query)}&limit=5${sameScript(query, mine) ? `&version=${mine}` : ""}`,
          {
            signal: ctrl.signal,
          },
        );
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as {
          hits?: VerseHit[];
          total?: number;
          translation?: string;
        };
        setVerses((data.hits ?? []).map((h) => ({ ...h, translation: data.translation })));
        setVerseTotal(data.total ?? 0);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setVerses([]);
          setVerseTotal(0);
        }
      } finally {
        if (!ctrl.signal.aborted) setSearching(false);
      }
    }, 160);
    return () => {
      ctrl.abort();
      clearTimeout(timer);
    };
  }, [query, reference, open]);

  const rows = useMemo<Row[]>(() => {
    const out: Row[] = [];
    const nq = norm(query);

    const themeRow = (choice: ThemeChoice, label: string, glyph: GlyphId): Row => ({
      id: `theme-${choice}`,
      group: "Commands",
      title: `Theme: ${label}`,
      glyph,
      hint: "Command",
      run: () => {
        setTheme(choice);
        toast(`${label} theme`);
      },
      keepOpen: true,
    });
    const commands: Row[] = [
      themeRow("light", "Light", "sun"),
      themeRow("dark", "Dark", "lamp"),
      themeRow("system", "Match my device", "settings"),
      {
        id: "copy-link",
        group: "Commands",
        title: "Copy link to this page",
        glyph: "chain",
        hint: "Command",
        run: () => {
          navigator.clipboard
            ?.writeText(window.location.href)
            .then(() => toast("Link copied"))
            .catch(() => toast("Couldn't copy the link"));
        },
      },
      {
        id: "print",
        group: "Commands",
        title: "Print this page",
        sub: "Plain black on white, without the menus",
        glyph: "scroll",
        hint: "Command",
        run: () => setTimeout(() => window.print(), 150),
      },
      {
        id: "shortcuts",
        group: "Commands",
        title: "Keyboard shortcuts",
        glyph: "key",
        hint: "Command",
        run: () => openShortcuts(),
      },
    ];

    if (!nq) {
      for (const r of recents.slice(0, 5)) {
        out.push({
          id: `recent-${r.href}`,
          group: "Jump back in",
          title: r.title,
          glyph: "clock",
          href: r.href,
          hint: "Recent",
        });
      }
      for (const s of saved.slice(0, 4)) {
        if (recents.slice(0, 5).some((r) => r.href === s.href)) continue;
        out.push({
          id: `saved-${s.id}`,
          group: "Saved",
          title: s.title,
          sub: s.note,
          glyph: "bookmark",
          href: s.href,
          hint: s.section ?? "Saved",
        });
      }
      for (const s of STARTS) {
        out.push({
          id: `start-${s.href}`,
          group: "Start",
          title: s.title,
          sub: s.sub,
          glyph: s.glyph,
          href: s.href,
        });
      }
      out.push(...commands.slice(0, 3));
      return out;
    }

    // 1. A Scripture reference goes first — it's unambiguous intent.
    if (reference) {
      const label = reference.verse
        ? `${reference.bookName} ${reference.chapter}:${reference.verse}`
        : `${reference.bookName} ${reference.chapter}`;
      out.push({
        id: "ref-chapter",
        group: "Scripture",
        title: `Open ${reference.bookName} ${reference.chapter}`,
        sub: reference.verse ? "Read the whole chapter" : "Read the chapter",
        glyph: "open-book",
        hint: "Chapter",
        href: `/bible/${reference.bookId}/${reference.chapter}`,
      });
      if (reference.verse) {
        out.unshift({
          id: "ref-verse",
          group: "Scripture",
          title: `Go to ${label}`,
          sub: "The verse on its own, to share or see its cross-references",
          glyph: "bookmark",
          hint: "Verse",
          href: `/verse/${reference.bookId}/${reference.chapter}/${reference.verse}`,
        });
      }
    }

    // 2. Bible books by name.
    const books = canon
      .filter((b) => {
        const n = norm(b.name);
        return (
          n.startsWith(nq) || norm(b.abbrev).startsWith(nq) || n.replace(/\s/g, "").startsWith(nq)
        );
      })
      .slice(0, reference ? 0 : 4);
    for (const b of books) {
      out.push({
        id: `book-${b.id}`,
        group: "Scripture",
        title: b.name,
        sub: `${b.chapters} chapter${b.chapters === 1 ? "" : "s"} · ${b.testament === "OT" ? "Old" : "New"} Testament`,
        glyph: "book",
        hint: "Book",
        href: `/bible/${b.id}`,
      });
    }

    // 3. Pages.
    const pages = PAGES.map((p) => ({ p, s: scorePage(nq, p.title, p.keywords ?? "", p.desc) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 7);
    for (const { p } of pages) {
      out.push({
        id: `page-${p.href}`,
        group: "Pages",
        title: p.title,
        sub: p.desc,
        glyph: p.glyph,
        hint: p.sectionTitle,
        href: p.href,
      });
    }

    // 4. Verses from the live search.
    for (const v of verses) {
      out.push({
        id: `verse-${v.book}-${v.chapter}-${v.verse}`,
        group: "In the Bible",
        title: `${v.bookName} ${v.chapter}:${v.verse}`,
        sub: v.text,
        glyph: "scroll",
        hint: v.translation ?? "BSB",
        href: `/verse/${v.book}/${v.chapter}/${v.verse}`,
      });
    }

    // 5. Saved items that match.
    for (const s of saved) {
      if (!norm(`${s.title} ${s.note ?? ""}`).includes(nq)) continue;
      out.push({
        id: `saved-${s.id}`,
        group: "Saved",
        title: s.title,
        sub: s.note,
        glyph: "bookmark",
        hint: "Saved",
        href: s.href,
      });
      if (out.filter((r) => r.group === "Saved").length >= 3) break;
    }

    // 6. Commands that match.
    out.push(...commands.filter((c) => norm(`${c.title} ${c.sub ?? ""} command`).includes(nq)));

    // 7. Always: hand the whole query to the full search page.
    out.push({
      id: "search-all",
      group: "Search",
      title: `Search everything for “${query}”`,
      sub:
        verseTotal > verses.length
          ? `See all ${verseTotal.toLocaleString()} matching verses, with filters`
          : "The whole Bible, plus the glossary, creeds, hymns, courses and more",
      glyph: "search",
      href: `/search?q=${encodeURIComponent(query)}`,
    });

    return out;
  }, [query, reference, recents, saved, verses, verseTotal]);

  // Keep the highlighted row valid as results change.
  useEffect(() => {
    setActive(0);
  }, [query]);
  useEffect(() => {
    if (active >= rows.length) setActive(Math.max(0, rows.length - 1));
  }, [rows.length, active]);

  // Keep the highlighted row in view.
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-row="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function choose(row: Row | undefined) {
    if (!row) return;
    if (row.run) {
      row.run();
      if (!row.keepOpen) close();
      return;
    }
    if (row.href) {
      close();
      router.push(row.href);
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (rows.length ? (i + 1) % rows.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (rows.length ? (i - 1 + rows.length) % rows.length : 0));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(Math.max(0, rows.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(rows[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      // The input is the only tab stop; keep focus inside the dialog.
      e.preventDefault();
    }
  }

  if (!open) return null;

  let lastGroup = "";

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center sm:px-4 sm:pt-[12vh]"
      role="presentation"
    >
      <div
        aria-hidden
        className="absolute inset-0 animate-fade-in bg-night/55"
        onMouseDown={close}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search and jump"
        onKeyDown={onKeyDown}
        className="relative flex h-full w-full animate-scale-in flex-col overflow-hidden bg-card sm:h-auto sm:max-h-[72vh] sm:max-w-2xl sm:border sm:border-ink-200"
      >
        {/* Input */}
        <div className="flex items-center gap-3 border-b border-ink-200 px-4 pt-safe sm:px-5">
          <Glyph id="search" size={20} strokeWidth={1.8} className="shrink-0 text-flame-700" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={rows[active] ? `palette-${active}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            placeholder="John 3:16 · forgiveness · reading plans · dark theme…"
            className="focus-visible:outline-none h-14 min-w-0 flex-1 bg-transparent text-[1.05rem] text-ink-900 outline-none placeholder:text-ink-400"
          />
          {searching && (
            <span
              aria-hidden
              className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-ink-200 border-t-flame-500"
            />
          )}
          <button
            type="button"
            onClick={close}
            className="shrink-0 rounded-lg px-2 py-1 text-xs text-ink-500 hover:bg-ink-100 hover:text-ink-900"
          >
            <span className="hidden sm:inline">
              <span className="kbd">Esc</span>
            </span>
            <span className="sm:hidden">{t.common.close}</span>
          </button>
        </div>

        {/* Results */}
        <div
          ref={listRef}
          id="palette-list"
          role="listbox"
          aria-label="Results"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-2 sm:px-2.5"
        >
          {rows.map((row, i) => {
            const header = row.group !== lastGroup ? row.group : null;
            lastGroup = row.group;
            const on = i === active;
            return (
              <div key={row.id}>
                {header && (
                  <div className="px-3 pb-1 pt-3 text-[13px] font-medium text-ink-400">
                    {header}
                  </div>
                )}
                <div
                  id={`palette-${i}`}
                  data-row={i}
                  role="option"
                  aria-selected={on}
                  onMouseMove={() => active !== i && setActive(i)}
                  onClick={() => choose(row)}
                  className={[
                    "flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors duration-75",
                    on ? "bg-flame-50" : "",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors",
                      on ? "bg-flame-600 text-[rgb(var(--on-flame))]" : "bg-ink-100 text-ink-600",
                    ].join(" ")}
                  >
                    <Glyph id={row.glyph} size={18} strokeWidth={1.5} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.95rem] font-medium leading-tight text-ink-900">
                      {row.title}
                    </span>
                    {row.sub && (
                      <span
                        className={[
                          "mt-0.5 block text-xs text-ink-500",
                          row.group === "In the Bible"
                            ? "line-clamp-2 font-serif text-[0.82rem]"
                            : "truncate",
                        ].join(" ")}
                      >
                        {row.sub}
                      </span>
                    )}
                  </span>
                  {row.hint && (
                    <span className="hidden shrink-0 text-[13px] text-ink-400 sm:block">
                      {row.hint}
                    </span>
                  )}
                  {on && (
                    <span aria-hidden className="hidden shrink-0 text-flame-700 sm:block">
                      ↵
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="hidden items-center justify-between gap-4 border-t border-ink-200 bg-card-subtle px-5 py-2.5 text-[13px] text-ink-500 sm:flex">
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="kbd">↑</span>
              <span className="kbd">↓</span> move
            </span>
            <span className="flex items-center gap-1">
              <span className="kbd">↵</span> open
            </span>
            <span className="flex items-center gap-1">
              <span className="kbd">{apple ? "⌘" : "Ctrl"} K</span> anywhere
            </span>
          </span>
          <span>Try a reference, a word, or a page name.</span>
        </div>
      </div>
    </div>
  );
}
