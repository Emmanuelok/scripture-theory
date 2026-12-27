"use client";

import Link from "next/link";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { GLOSSARY, type Term } from "@/data/resources/glossary";
import { referenceHref } from "@/lib/reference";
import { slotKey } from "@/lib/slots";
import { PageHero } from "@/components/ui/Tile";
import { EmptyState, Page } from "@/components/ui/kit";
import { Glyph } from "@/components/ui/Glyph";
import SearchField from "@/components/library/SearchField";
import { Highlight, queryTerms } from "@/components/library/Highlight";
import CopyLinkButton from "@/components/library/CopyLinkButton";
import { ChevronIcon } from "@/components/library/icons";
import { landOn, whenScrollSettles } from "@/components/library/scroll";
import { AlphaRail, useLetterSpy, walkEntries } from "@/components/library/AlphaRail";

const KNOWN_BASE = "scripture-theory-glossary-known";
/** Each person on a shared device has their own list. */
const KNOWN_KEY = () => slotKey(KNOWN_BASE);

function readKnownSet(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(KNOWN_KEY());
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function writeKnownSet(s: Set<string>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KNOWN_KEY(), JSON.stringify(Array.from(s)));
  } catch {
    // Storage full or blocked — the session still works, it just won't persist.
  }
}

function originalLineFor(t: Term): string {
  const bits: string[] = [];
  if (t.hebrew) bits.push(`${t.hebrew.script} · ${t.hebrew.translit}`);
  if (t.aramaic) bits.push(`${t.aramaic.script} · ${t.aramaic.translit}`);
  if (t.greek) bits.push(`${t.greek.script} · ${t.greek.translit}`);
  if (t.latin) bits.push(t.latin.script);
  return bits.join("   ");
}

function firstChar(t: Term) {
  return (t.word.replace(/^The\s+/, "")[0] ?? "?").toUpperCase();
}

const SORTED: Term[] = [...GLOSSARY].sort((a, b) => a.word.localeCompare(b.word));
const BY_SLUG = new Map(GLOSSARY.map((t) => [t.slug, t]));

function isTyping(e: globalThis.KeyboardEvent): boolean {
  const t = e.target as HTMLElement | null;
  return Boolean(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)));
}

export default function GlossaryView({
  initialMode = "list",
}: {
  initialMode?: "list" | "cards";
}) {
  const [mode, setMode] = useState<"list" | "cards">(initialMode);

  return (
    <Page width="wide">
      <PageHero
        eyebrow={`Library · ${GLOSSARY.length} terms`}
        title="Theological"
        titleAccent="glossary"
        intro={
          <>
            {GLOSSARY.length} terms from A to Z, each accurate enough to satisfy a pastor and short enough for a
            14-year-old to read. Many entries include the original word in Hebrew, Aramaic, Greek, or Latin.
          </>
        }
        actions={
          <div
            role="group"
            aria-label="How to study the glossary"
            className="inline-flex rounded-full border border-ink-200 bg-card p-1 shadow-soft"
          >
            {(
              [
                ["list", "Look up", "search"],
                ["cards", "Flashcards", "memory"],
              ] as const
            ).map(([id, label, glyph]) => (
              <button
                key={id}
                type="button"
                aria-pressed={mode === id}
                onClick={() => setMode(id)}
                className={`inline-flex min-h-[2.75rem] items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors ${
                  mode === id ? "bg-ink-900 text-ink-50" : "text-ink-600 hover:text-ink-900"
                }`}
              >
                <Glyph id={glyph} size={16} strokeWidth={1.7} />
                {label}
              </button>
            ))}
          </div>
        }
      />

      {mode === "list" ? (
        <ListMode />
      ) : (
        <CardsMode
          onOpenEntry={(slug) => {
            // The list reads the hash when it mounts and opens that entry.
            window.history.replaceState(window.history.state, "", `#${slug}`);
            setMode("list");
          }}
        />
      )}
    </Page>
  );
}

// ─────────────────────────── LIST MODE ───────────────────────────

function ListMode() {
  const [q, setQ] = useState("");
  const [openSlugs, setOpenSlugs] = useState<Set<string>>(new Set());
  const [flash, setFlash] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [barH, setBarH] = useState(120);

  // Filter against a deferred query so typing stays responsive.
  const deferredQ = useDeferredValue(q);
  const query = deferredQ.trim();
  const filtered = useMemo(() => {
    const terms = queryTerms(query);
    if (terms.length === 0) return SORTED;
    return SORTED.filter((t) => {
      const hay = [
        t.word,
        t.short,
        t.long,
        t.hebrew?.translit,
        t.aramaic?.translit,
        t.greek?.translit,
        t.latin?.script,
        t.hebrew?.script,
        t.greek?.script,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return terms.every((term) => hay.includes(term));
    });
  }, [query]);

  const byLetter = useMemo(() => {
    const m = new Map<string, Term[]>();
    for (const t of filtered) {
      const ch = firstChar(t);
      if (!m.has(ch)) m.set(ch, []);
      m.get(ch)!.push(t);
    }
    return Array.from(m.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);
  const letters = useMemo(() => byLetter.map(([ch]) => ch), [byLetter]);
  const present = useMemo(() => new Set(letters), [letters]);
  const [activeLetter, setActiveLetter] = useLetterSpy(listRef, barRef, letters);

  // The sticky bar's height feeds the scroll offset of every anchor below it
  // (the page's own scroll-padding already clears the header).
  useEffect(() => {
    const el = barRef.current;
    if (!el || !("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(() => setBarH(el.offsetHeight));
    ro.observe(el);
    setBarH(el.offsetHeight);
    return () => ro.disconnect();
  }, []);

  /**
   * Open an entry, bring it into view and light it briefly. `arriving` is
   * for links from outside (the hash in the address bar): the browser is
   * already scrolling there, so we wait for it and then correct the landing.
   */
  const reveal = useCallback((slug: string, arriving = false) => {
    if (!BY_SLUG.has(slug)) return;
    setQ("");
    setOpenSlugs((s) => new Set(s).add(slug));
    setFlash(slug);
    if (!arriving) window.history.replaceState(window.history.state, "", `#${slug}`);
    const focusRow = (el: HTMLElement) =>
      el.querySelector<HTMLElement>("button[data-entry]")?.focus({ preventScroll: true });
    if (arriving) {
      whenScrollSettles(() => {
        const el = document.getElementById(slug);
        if (!el) return;
        landOn(el);
        focusRow(el);
      });
    } else {
      // Wait for the cleared filter to render the row before scrolling to it.
      window.setTimeout(() => {
        const el = document.getElementById(slug);
        if (!el) return;
        el.scrollIntoView({ block: "start" });
        focusRow(el);
      }, 60);
    }
    window.setTimeout(() => setFlash((f) => (f === slug ? null : f)), 3200);
  }, []);

  // Arrive on /resources/glossary#atonement → that entry, opened and lit.
  useEffect(() => {
    function applyHash() {
      const slug = decodeURIComponent(window.location.hash.replace(/^#/, ""));
      if (slug && BY_SLUG.has(slug)) reveal(slug, true);
    }
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [reveal]);

  function toggle(slug: string) {
    setOpenSlugs((s) => {
      const next = new Set(s);
      if (next.has(slug)) {
        next.delete(slug);
        if (window.location.hash === `#${slug}`) {
          window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
        }
      } else {
        next.add(slug);
        // Keep the address bar pointing at what's open, so it can be shared.
        window.history.replaceState(window.history.state, "", `#${slug}`);
      }
      return next;
    });
  }

  function jumpToLetter(ch: string) {
    document.getElementById(`letter-${ch}`)?.scrollIntoView({ block: "start" });
    setActiveLetter(ch);
  }

  const allOpen = filtered.length > 0 && filtered.every((t) => openSlugs.has(t.slug));
  const canExpandAll = filtered.length <= 40;

  return (
    <div
      className="mt-10"
      style={{ "--gloss-bar": `${barH}px` } as CSSProperties}
    >
      {/* Sticky search + A–Z rail */}
      <div
        ref={barRef}
        className="sticky z-20 -mx-5 border-y border-ink-200/70 bg-ink-50 px-5 py-3"
        style={{ top: "var(--header-h)" }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && (e.target as HTMLElement).id === "glossary-search") {
            e.preventDefault();
            listRef.current?.querySelector<HTMLElement>("button[data-entry]")?.focus();
          }
        }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <SearchField
            id="glossary-search"
            label="Search the glossary"
            value={q}
            onChange={setQ}
            placeholder="atonement, charis, Yeshua, chesed…"
            count={query ? `${filtered.length} of ${GLOSSARY.length}` : `${GLOSSARY.length} terms`}
            className="min-w-0 flex-1 md:max-w-md"
          />
          {query && filtered.length > 0 && canExpandAll && (
            <button
              type="button"
              onClick={() =>
                setOpenSlugs((s) => {
                  const next = new Set(s);
                  for (const t of filtered) {
                    if (allOpen) next.delete(t.slug);
                    else next.add(t.slug);
                  }
                  return next;
                })
              }
              className="btn btn-ghost btn-sm"
            >
              {allOpen ? "Collapse all" : `Open all ${filtered.length}`}
            </button>
          )}
        </div>

        <AlphaRail present={present} active={activeLetter} onJump={jumpToLetter} noun="terms" className="mt-2.5" />
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            glyph="tablet"
            title={<>No term matches &ldquo;{query}&rdquo;</>}
            action={
              <>
                <Link href={`/search?q=${encodeURIComponent(query)}`} className="btn btn-primary">
                  <Glyph id="open-book" size={16} strokeWidth={1.8} />
                  Search the Bible for &ldquo;{query}&rdquo;
                </Link>
                <button type="button" onClick={() => setQ("")} className="btn btn-outline">
                  Clear the search
                </button>
              </>
            }
          >
            The glossary covers doctrine and the Bible&rsquo;s own vocabulary. Try atonement, charis, chesed or Yeshua,
            or look the word up in Scripture itself.
          </EmptyState>
        </div>
      ) : (
        <div
          ref={listRef}
          onKeyDown={(e) => walkEntries(e, listRef.current, "glossary-search")}
          className="mt-8 space-y-12"
        >
          {byLetter.map(([ch, items]) => (
            <section
              key={ch}
              id={`letter-${ch}`}
              data-letter={ch}
              aria-labelledby={`letter-${ch}-h`}
              style={{ scrollMarginTop: "var(--gloss-bar)" }}
            >
              <div className="mb-3 flex items-baseline gap-3">
                <h2 id={`letter-${ch}-h`} className="font-serif text-5xl leading-none text-flame-600/50">
                  {ch}
                </h2>
                <span className="text-[11px] uppercase tracking-[0.18em] text-ink-500">
                  {items.length} {items.length === 1 ? "term" : "terms"}
                </span>
              </div>
              <ul className="card divide-y divide-ink-100 overflow-hidden">
                {items.map((t) => (
                  <Entry
                    key={t.slug}
                    term={t}
                    query={query}
                    open={openSlugs.has(t.slug)}
                    flash={flash === t.slug}
                    onToggle={() => toggle(t.slug)}
                    onSeeAlso={reveal}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <p className="mt-10 text-xs leading-relaxed text-ink-500">
        Every entry has its own link: open one and the address bar points to it. <span className="kbd">↑</span>{" "}
        <span className="kbd">↓</span> move between entries, <span className="kbd">Enter</span> opens,{" "}
        <span className="kbd">Esc</span> clears the search.
      </p>
    </div>
  );
}

function Entry({
  term: t,
  query,
  open,
  flash,
  onToggle,
  onSeeAlso,
}: {
  term: Term;
  query: string;
  open: boolean;
  flash: boolean;
  onToggle: () => void;
  onSeeAlso: (slug: string) => void;
}) {
  const orig = originalLineFor(t);
  const panelId = `${t.slug}-panel`;
  return (
    <li
      id={t.slug}
      style={{ scrollMarginTop: "var(--gloss-bar)" }}
      className={`transition-[background-color,box-shadow] duration-500 ${
        flash ? "bg-flame-50 shadow-[inset_3px_0_0_rgb(var(--flame-500))]" : open ? "bg-card-subtle" : ""
      }`}
    >
      <h3>
        <button
          type="button"
          data-entry
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="group flex min-h-[3.25rem] w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-flame-50/60 focus-visible:bg-flame-50/60 focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_rgb(var(--flame-500))] md:px-5"
        >
          <span className="min-w-0 flex-1 md:flex md:items-baseline md:gap-4">
            <span className="block shrink-0 font-serif text-lg leading-snug text-ink-900 md:w-56">
              <Highlight text={t.word} query={query} />
            </span>
            <span className={`mt-0.5 block text-sm leading-relaxed text-ink-600 md:mt-0 ${open ? "" : "line-clamp-2 md:line-clamp-1"}`}>
              <Highlight text={t.short} query={query} />
            </span>
          </span>
          {orig && !open && (
            <span className="hidden max-w-[28%] shrink-0 truncate font-serif text-sm text-flame-700 lg:block">
              {orig}
            </span>
          )}
          <ChevronIcon
            size={16}
            className={`shrink-0 text-ink-400 transition-transform duration-200 group-hover:text-flame-600 ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h3>
      {open && (
        <div id={panelId} className="space-y-4 px-4 pb-5 pt-1 md:px-5 md:pl-[16.25rem]">
          <p className="max-w-2xl leading-relaxed text-ink-800">
            <Highlight text={t.long} query={query} />
          </p>
          {(t.hebrew || t.greek || t.latin || t.aramaic) && (
            <dl className="grid max-w-2xl gap-2 rounded-2xl border border-ink-200 bg-card p-4">
              {t.hebrew && <OrigRow lang="Hebrew" o={t.hebrew} />}
              {t.aramaic && <OrigRow lang="Aramaic" o={t.aramaic} />}
              {t.greek && <OrigRow lang="Greek" o={t.greek} />}
              {t.latin && <OrigRow lang="Latin" o={t.latin} />}
            </dl>
          )}
          {t.refs && t.refs.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] uppercase tracking-[0.18em] text-ink-500">Read</span>
              {t.refs.map((r) => (
                <RefChip key={r} reference={r} />
              ))}
            </div>
          )}
          {t.related && t.related.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] uppercase tracking-[0.18em] text-ink-500">See also</span>
              {t.related.map((slug) => {
                const rt = BY_SLUG.get(slug);
                if (!rt) return null;
                return (
                  <button key={slug} type="button" onClick={() => onSeeAlso(slug)} className="chip">
                    {rt.word}
                  </button>
                );
              })}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <CopyLinkButton hash={t.slug} done={`Link to “${t.word}” copied`} />
            <Link href={`/search?q=${encodeURIComponent(t.word.replace(/\s*\(.*\)$/, ""))}`} className="btn btn-ghost btn-sm">
              <Glyph id="search" size={14} strokeWidth={1.8} />
              Find it in Scripture
            </Link>
          </div>
        </div>
      )}
    </li>
  );
}

function RefChip({ reference }: { reference: string }) {
  const href = referenceHref(reference);
  return href ? (
    <Link href={href} className="chip chip-flame hover:!border-flame-500">
      {reference}
    </Link>
  ) : (
    <span className="chip">{reference}</span>
  );
}

function OrigRow({ lang, o }: { lang: string; o: { script: string; translit: string; gloss?: string } }) {
  const semitic = lang === "Hebrew" || lang === "Aramaic";
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
      <dt className="w-16 shrink-0 text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">{lang}</dt>
      <dd className="flex min-w-0 flex-wrap items-baseline gap-x-2.5">
        <span
          className={`font-serif text-xl text-ink-900 ${lang === "Latin" ? "italic" : ""}`}
          lang={semitic ? "he" : lang === "Greek" ? "el" : "la"}
          dir={semitic ? "rtl" : undefined}
        >
          {o.script}
        </span>
        {o.translit && o.translit.toLowerCase() !== o.script.toLowerCase() && (
          <span className="text-sm italic text-ink-600">{o.translit}</span>
        )}
        {o.gloss && <span className="text-sm text-ink-500">— {o.gloss}</span>}
      </dd>
    </div>
  );
}

// ─────────────────────────── CARDS MODE ───────────────────────────

function CardsMode({ onOpenEntry }: { onOpenEntry: (slug: string) => void }) {
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffled, setShuffled] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [known, setKnown] = useState<Set<string>>(new Set());
  const [hideKnown, setHideKnown] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setKnown(readKnownSet());
    setMounted(true);
  }, []);

  const cards = useMemo(() => {
    let pool: Term[] = SORTED;
    if (hideKnown && mounted) pool = pool.filter((t) => !known.has(t.slug));
    if (!shuffled) return pool;
    // Deterministic shuffle from seed so React doesn't re-shuffle every render.
    const out = [...pool];
    let s = shuffleSeed || 1;
    for (let i = out.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) | 0;
      const j = Math.abs(s) % (i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }, [shuffled, shuffleSeed, hideKnown, known, mounted]);

  // Reset card index when the deck itself changes (not when one card leaves it).
  useEffect(() => {
    setCardIdx(0);
    setFlipped(false);
  }, [shuffled, shuffleSeed, hideKnown]);
  useEffect(() => {
    setCardIdx((i) => (cards.length === 0 ? 0 : Math.min(i, cards.length - 1)));
  }, [cards.length]);

  const card = cards[cardIdx];

  const nextCard = useCallback(() => {
    if (cards.length === 0) return;
    setFlipped(false);
    setCardIdx((i) => (i + 1) % cards.length);
  }, [cards.length]);
  const prevCard = useCallback(() => {
    if (cards.length === 0) return;
    setFlipped(false);
    setCardIdx((i) => (i - 1 + cards.length) % cards.length);
  }, [cards.length]);

  const mark = useCallback(
    (isKnown: boolean) => {
      if (!card) return;
      const next = new Set(known);
      if (isKnown) next.add(card.slug);
      else next.delete(card.slug);
      setKnown(next);
      writeKnownSet(next);
      setFlipped(false);
      // When known cards are hidden, marking one removes it — the next card
      // slides into this index, so only advance when the deck keeps its size.
      if (!(hideKnown && isKnown)) setCardIdx((i) => (cards.length ? (i + 1) % cards.length : 0));
    },
    [card, known, hideKnown, cards.length],
  );

  const shuffleDeck = useCallback(() => {
    setShuffled(true);
    setShuffleSeed(Date.now() & 0x7fffffff);
  }, []);

  function resetProgress() {
    setKnown(new Set());
    writeKnownSet(new Set());
    setConfirmReset(false);
  }

  // Keyboard shortcuts. They stand down while typing, while a dialog is open,
  // and when a modifier is held (so ⌘K, Ctrl+S… still reach the browser).
  useEffect(() => {
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e)) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      const k = e.key.toLowerCase();
      if (e.key === "ArrowRight") nextCard();
      else if (e.key === "ArrowLeft") prevCard();
      else if (e.key === " " || e.key === "Enter") {
        // Let buttons and links keep their own Enter / Space.
        const t = e.target as HTMLElement | null;
        if (t && t.closest("button, a, [role='tab']") && !t.closest("[data-flashcard]")) return;
        e.preventDefault();
        setFlipped((v) => !v);
      } else if (k === "k") mark(true);
      else if (k === "u") mark(false);
      else if (k === "s") shuffleDeck();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nextCard, prevCard, mark, shuffleDeck]);

  const knownCount = mounted ? known.size : 0;
  const pct = Math.round((knownCount / GLOSSARY.length) * 100);

  return (
    <div className="mx-auto mt-10 max-w-3xl">
      {/* Deck controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={shuffled ? () => setShuffled(false) : shuffleDeck} className="btn btn-outline btn-sm">
          {shuffled ? "A–Z order" : "Shuffle"}
        </button>
        <button
          type="button"
          onClick={() => setHideKnown(!hideKnown)}
          aria-pressed={hideKnown}
          className={`btn btn-sm ${hideKnown ? "chip-flame border" : "btn-outline"}`}
        >
          {hideKnown ? "Hiding known" : "Hide known"}
        </button>
        <span className="tabular ml-auto text-xs text-ink-500">
          {cards.length ? `${cardIdx + 1} / ${cards.length}` : "0 cards"}
        </span>
      </div>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-100"
        role="progressbar"
        aria-label="Terms you have marked as known"
        aria-valuemin={0}
        aria-valuemax={GLOSSARY.length}
        aria-valuenow={knownCount}
      >
        <div className="h-full rounded-full bg-flame-500 transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-500">
        <span>
          {knownCount} of {GLOSSARY.length} known · kept on this device only
        </span>
        {knownCount > 0 &&
          (confirmReset ? (
            <span className="inline-flex items-center gap-2">
              Clear all {knownCount}?
              <button type="button" onClick={resetProgress} className="font-medium text-flame-700 underline underline-offset-2">
                Yes, reset
              </button>
              <button type="button" onClick={() => setConfirmReset(false)} className="underline underline-offset-2">
                Keep
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirmReset(true)} className="underline underline-offset-2 hover:text-ink-800">
              Reset progress
            </button>
          ))}
      </div>

      {cards.length === 0 || !card ? (
        <div className="mt-8">
          <EmptyState
            glyph="memory"
            title="All caught up."
            action={
              <>
                <button type="button" onClick={() => setHideKnown(false)} className="btn btn-primary">
                  Show all the cards
                </button>
                <button type="button" onClick={resetProgress} className="btn btn-outline">
                  Reset progress
                </button>
              </>
            }
          >
            You&rsquo;ve marked every term as known. Show them all again to keep them fresh, or start over.
          </EmptyState>
        </div>
      ) : (
        <>
          {/* The card */}
          <button
            type="button"
            data-flashcard
            onClick={() => setFlipped((v) => !v)}
            aria-label={flipped ? `${card.word} — definition showing. Flip back.` : `${card.word} — flip to see the definition.`}
            className="group mt-6 block w-full text-left focus-visible:outline-none"
          >
            <span
              key={`${card.slug}-${flipped ? "b" : "f"}`}
              className={`animate-fade-in relative flex min-h-[22rem] flex-col items-center justify-center overflow-hidden rounded-[2rem] border p-7 text-center shadow-soft transition-[box-shadow,border-color] duration-300 group-hover:shadow-lift group-focus-visible:ring-4 group-focus-visible:ring-flame-500/25 md:min-h-[26rem] md:p-12 ${
                flipped ? "border-ink-200 bg-card" : "surface-night"
              }`}
            >
              {!flipped && <span aria-hidden className="night-wash" />}
              <span
                className={`absolute left-5 top-4 text-[10px] font-medium uppercase tracking-[0.2em] ${
                  flipped ? "text-flame-700" : "text-[rgb(var(--gold-bright))]"
                }`}
              >
                {flipped ? "Definition" : "Term"}
                {mounted && known.has(card.slug) && " · known"}
              </span>
              <span className={`absolute right-5 top-4 text-[10px] uppercase tracking-[0.2em] ${flipped ? "text-ink-400" : "text-white/45"}`}>
                Tap to flip
              </span>

              {!flipped ? (
                <span className="relative block space-y-5">
                  <span className="block text-balance font-serif text-4xl leading-tight text-white md:text-6xl">
                    {card.word}
                  </span>
                  {(card.hebrew || card.aramaic || card.greek || card.latin) && (
                    <span className="block space-y-1.5">
                      {card.hebrew && <CardOrig lang="Hebrew" script={card.hebrew.script} translit={card.hebrew.translit} />}
                      {card.aramaic && <CardOrig lang="Aramaic" script={card.aramaic.script} translit={card.aramaic.translit} />}
                      {card.greek && <CardOrig lang="Greek" script={card.greek.script} translit={card.greek.translit} />}
                      {card.latin && <CardOrig lang="Latin" script={card.latin.script} />}
                    </span>
                  )}
                </span>
              ) : (
                <span className="relative block max-w-2xl space-y-4">
                  <span className="block font-serif text-3xl text-ink-900 md:text-4xl">{card.word}</span>
                  <span className="block font-serif text-lg italic leading-snug text-flame-700 md:text-xl">
                    {card.short}
                  </span>
                  <span className="block leading-relaxed text-ink-700">{card.long}</span>
                </span>
              )}
            </span>
          </button>

          {flipped && card.refs && card.refs.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
              {card.refs.map((r) => (
                <RefChip key={r} reference={r} />
              ))}
              <button type="button" onClick={() => onOpenEntry(card.slug)} className="chip">
                Full entry
              </button>
            </div>
          )}

          {/* Actions */}
          <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <button type="button" onClick={prevCard} className="btn btn-outline">
              ← Previous
            </button>
            <button type="button" onClick={nextCard} className="btn btn-outline">
              Next →
            </button>
            <button type="button" onClick={() => mark(false)} className="btn btn-outline sm:ml-auto">
              Need more practice
            </button>
            <button type="button" onClick={() => mark(true)} className="btn btn-primary">
              I know this
            </button>
          </div>

          <p className="mt-5 hidden text-xs leading-relaxed text-ink-500 md:block">
            <span className="kbd">Space</span> flip · <span className="kbd">←</span> <span className="kbd">→</span>{" "}
            previous / next · <span className="kbd">K</span> known · <span className="kbd">U</span> need practice ·{" "}
            <span className="kbd">S</span> shuffle
          </p>
        </>
      )}
    </div>
  );
}

function CardOrig({ lang, script, translit }: { lang: string; script: string; translit?: string }) {
  const semitic = lang === "Hebrew" || lang === "Aramaic";
  return (
    <span className="flex flex-wrap items-baseline justify-center gap-x-2.5">
      <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[rgb(var(--gold-bright))]">{lang}</span>
      <span
        lang={semitic ? "he" : lang === "Greek" ? "el" : "la"}
        dir={semitic ? "rtl" : undefined}
        className={`font-serif text-2xl text-white ${lang === "Latin" ? "italic" : ""}`}
      >
        {script}
      </span>
      {translit && <span className="italic text-white/60">{translit}</span>}
    </span>
  );
}
