"use client";

import Link from "next/link";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { TOPICS, CATEGORIES, type Topic } from "@/data/resources/topics";
import { Pane } from "@/components/ui/Glass";
import { hang } from "@/lib/pictures";
import { referenceHref } from "@/lib/reference";
import { PageHero } from "@/components/ui/Tile";
import { EmptyState, Page, ScriptureBand } from "@/components/ui/kit";
import { Glyph } from "@/components/ui/Glyph";
import SaveButton from "@/components/ui/SaveButton";
import SearchField from "@/components/library/SearchField";
import { Highlight, queryTerms } from "@/components/library/Highlight";
import CopyLinkButton from "@/components/library/CopyLinkButton";
import { ChevronIcon } from "@/components/library/icons";
import { landOn, whenScrollSettles } from "@/components/library/scroll";
import { AlphaRail, useLetterSpy, walkEntries } from "@/components/library/AlphaRail";
import quotations from "@/data/quotes/components-library-TopicalIndex.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

/* ──────────────────────────────────────────────────────────────────
   /resources/topical-index — "what does the Bible say about…"

   A reference tool: an A–Z of life situations, each opening to its
   verses. Search reaches into the verses themselves; every topic has
   its own link (#anxiety); every verse links to its passage.
────────────────────────────────────────────────────────────────── */

type Category = (typeof CATEGORIES)[number];

const SORTED: Topic[] = [...TOPICS].sort((a, b) => a.title.localeCompare(b.title));
const BY_SLUG = new Map(TOPICS.map((t) => [t.slug, t]));
const TOTAL_VERSES = TOPICS.reduce((n, t) => n + t.verses.length, 0);

function firstChar(t: Topic) {
  return (t.title.replace(/^The\s+/, "")[0] ?? "?").toUpperCase();
}

export default function TopicalIndex() {
  const [cat, setCat] = useState<Category | "all">("all");
  const [q, setQ] = useState("");
  const [openSlugs, setOpenSlugs] = useState<Set<string>>(new Set());
  const [flash, setFlash] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [barH, setBarH] = useState(120);

  const deferredQ = useDeferredValue(q);
  const query = deferredQ.trim();
  const terms = useMemo(() => queryTerms(query), [query]);

  const filtered = useMemo(() => {
    let xs = SORTED;
    if (cat !== "all") xs = xs.filter((t) => t.category === cat);
    if (terms.length === 0) return xs;
    return xs.filter((t) => {
      const hay = `${t.title} ${t.blurb} ${t.category} ${t.verses.map((v) => `${v.ref} ${v.text}`).join(" ")}`.toLowerCase();
      return terms.every((term) => hay.includes(term));
    });
  }, [cat, terms]);

  const byLetter = useMemo(() => {
    const m = new Map<string, Topic[]>();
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

  useEffect(() => {
    const el = barRef.current;
    if (!el || !("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(() => setBarH(el.offsetHeight));
    ro.observe(el);
    setBarH(el.offsetHeight);
    return () => ro.disconnect();
  }, []);

  /** Open a topic, bring it into view and light it briefly. */
  const reveal = useCallback((slug: string, arriving = false) => {
    if (!BY_SLUG.has(slug)) return;
    setQ("");
    setCat("all");
    setOpenSlugs((s) => new Set(s).add(slug));
    setFlash(slug);
    if (!arriving) window.history.replaceState(window.history.state, "", `#${slug}`);
    const focusRow = (el: HTMLElement) =>
      el.querySelector<HTMLElement>("button[data-entry]")?.focus({ preventScroll: true });
    if (arriving) {
      // The browser is already gliding to the anchor; correct the landing after.
      whenScrollSettles(() => {
        const el = document.getElementById(slug);
        if (!el) return;
        landOn(el);
        focusRow(el);
      });
    } else {
      window.setTimeout(() => {
        const el = document.getElementById(slug);
        if (!el) return;
        el.scrollIntoView({ block: "start" });
        focusRow(el);
      }, 60);
    }
    window.setTimeout(() => setFlash((f) => (f === slug ? null : f)), 3200);
  }, []);

  // Land on /resources/topical-index#anxiety → anxiety, opened and lit.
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
  const narrowed = Boolean(query) || cat !== "all";

  return (
    <Page width="prose">
      <PageHero
        eyebrow="Library · Topical index"
        title="Topical Scripture"
        titleAccent="by life situation"
        intro={
          <>
            {TOPICS.length} situations of an ordinary life, and {TOTAL_VERSES} verses for them.
          </>
        }
      >
        <div role="group" aria-label="Filter by area of life" className="mask-fade-r -mx-5 flex gap-1.5 overflow-x-auto px-5 scrollbar-none md:mx-0 md:flex-wrap md:px-0 md:[mask-image:none] md:[-webkit-mask-image:none]">
          <button
            type="button"
            onClick={() => setCat("all")}
            aria-pressed={cat === "all"}
            className={`chip !min-h-[2.75rem] !px-4 md:!min-h-0 ${cat === "all" ? "chip-active" : ""}`}
          >
            All <span className="tabular font-normal">{TOPICS.length}</span>
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(cat === c ? "all" : c)}
              aria-pressed={cat === c}
              className={`chip !min-h-[2.75rem] !px-4 md:!min-h-0 ${cat === c ? "chip-active" : ""}`}
            >
              {c} <span className="tabular font-normal">{TOPICS.filter((t) => t.category === c).length}</span>
            </button>
          ))}
          <span aria-hidden className="w-6 shrink-0 md:hidden" />
        </div>
      </PageHero>

      <div className="mt-8" style={{ "--index-bar": `${barH}px` } as CSSProperties}>
        <div
          ref={barRef}
          className="sticky z-20 -mx-5 border-y border-ink-200/70 bg-ink-50 px-5 py-3"
          style={{ top: "var(--header-h)" }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" && (e.target as HTMLElement).id === "topic-search") {
              e.preventDefault();
              listRef.current?.querySelector<HTMLElement>("button[data-entry]")?.focus();
            }
          }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <SearchField
              id="topic-search"
              label="Search topics and their verses"
              value={q}
              onChange={setQ}
              placeholder="anxiety, forgiveness, money…"
              count={narrowed ? `${filtered.length} of ${TOPICS.length}` : `${TOPICS.length} topics`}
              className="min-w-0 flex-1 md:max-w-md"
            />
            {filtered.length > 0 && filtered.length <= 24 && (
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
          <AlphaRail present={present} active={activeLetter} onJump={jumpToLetter} noun="topics" className="mt-2.5" />
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              glyph="open-book"
              title={query ? <>No topic matches &ldquo;{query}&rdquo;</> : "No topics here yet"}
              action={
                <>
                  {query && (
                    <Link href={`/search?q=${encodeURIComponent(query)}`} className="btn btn-primary">
                      <Glyph id="search" size={16} strokeWidth={1.8} />
                      Search the Bible for &ldquo;{query}&rdquo;
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setQ("");
                      setCat("all");
                    }}
                    className="btn btn-outline"
                  >
                    Show every topic
                  </button>
                </>
              }
            >
              This index is a selection and doesn&rsquo;t cover everything, but you can search the whole of
              Scripture for the word you have in mind.
            </EmptyState>
          </div>
        ) : (
          <div
            ref={listRef}
            onKeyDown={(e) => walkEntries(e, listRef.current, "topic-search")}
            className="mt-8 space-y-10"
          >
            {byLetter.map(([ch, items]) => (
              <section
                key={ch}
                id={`letter-${ch}`}
                data-letter={ch}
                aria-labelledby={`letter-${ch}-h`}
                style={{ scrollMarginTop: "var(--index-bar)" }}
              >
                <div className="mb-3 flex items-baseline gap-3">
                  <h2 id={`letter-${ch}-h`} className="font-serif text-5xl leading-none text-flame-600/50">
                    {ch}
                  </h2>
                  <span className="text-[13px] text-ink-500">
                    {items.length} {items.length === 1 ? "topic" : "topics"}
                  </span>
                </div>
                <ul className="grid items-start gap-3 lg:grid-cols-2">
                  {items.map((t) => (
                    <TopicRow
                      key={t.slug}
                      topic={t}
                      query={query}
                      terms={terms}
                      open={openSlugs.has(t.slug)}
                      flash={flash === t.slug}
                      onToggle={() => toggle(t.slug)}
                      onRelated={reveal}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        <p className="mt-10 text-xs leading-relaxed text-ink-500">
          Every verse is from the Berean Standard Bible (public domain) and links to its passage.{" "}
          <span className="kbd">↑</span> <span className="kbd">↓</span> move between topics,{" "}
          <span className="kbd">Enter</span> opens, <span className="kbd">Esc</span> clears the search.
        </p>
      </div>

      <ScriptureBand
        text={<>&ldquo;{nested(bible("Psalm 119:105"))}&rdquo;</>}
        reference="Psalm 119:105"
      />
    </Page>
  );
}

const TOPIC_NAMES = hang(TOPICS.map((t) => ({ title: t.title, about: t.blurb })));
const TOPIC_GLASS = new Map(TOPICS.map((t, i) => [t.slug, TOPIC_NAMES[i]]));

function TopicRow({
  topic: t,
  query,
  terms,
  open,
  flash,
  onToggle,
  onRelated,
}: {
  topic: Topic;
  query: string;
  terms: string[];
  open: boolean;
  flash: boolean;
  onToggle: () => void;
  onRelated: (slug: string) => void;
}) {
  const panelId = `${t.slug}-panel`;
  // When the search hit is inside a verse, show which one before opening.
  const verseHit =
    terms.length > 0 && !open
      ? t.verses.find((v) => terms.some((term) => `${v.ref} ${v.text}`.toLowerCase().includes(term)))
      : undefined;
  const verseHits = terms.length
    ? t.verses.filter((v) => terms.some((term) => `${v.ref} ${v.text}`.toLowerCase().includes(term))).length
    : 0;

  return (
    <li
      id={t.slug}
      style={{ scrollMarginTop: "var(--index-bar)" }}
      className={`card overflow-hidden transition-[border-color,box-shadow] duration-500 ${open ? "lg:col-span-2" : ""} ${
 flash ? "!border-flame-500 " : open ? "border-flame-300" : "hover:border-flame-500/60"
 }`}
    >
      <h3>
        <button
          type="button"
          data-entry
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="group flex w-full items-stretch gap-4 text-left transition-colors hover:bg-flame-50/50 focus-visible:bg-flame-50/50 focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_rgb(var(--flame-500))] md:gap-6"
        >
          <Pane name={TOPIC_GLASS.get(t.slug)} className="w-24 shrink-0 md:w-28" />
          <span className="min-w-0 flex-1 py-4 md:py-6">
            <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-display text-2xl leading-tight text-ink-900 md:text-3xl">
                <Highlight text={t.title} query={query} />
              </span>
              <span className="text-[13px] font-medium text-flame-700">{t.category}</span>
              <span className="tabular text-xs text-ink-500">
                {t.verses.length} verses
                {verseHits > 0 && <> · {verseHits} matching</>}
              </span>
            </span>
            <span className="mt-1.5 block font-serif text-[1.02rem] italic leading-relaxed text-ink-600">
              <Highlight text={t.blurb} query={query} />
            </span>
            {verseHit && (
              <span className="mt-3 line-clamp-2 block border-l-2 border-flame-300 pl-3 text-sm leading-relaxed text-ink-700">
                <span className="font-medium text-ink-900">{verseHit.ref}</span> — <Highlight text={verseHit.text} query={query} />
              </span>
            )}
          </span>
          <ChevronIcon
            size={18}
            className={`mr-4 mt-6 shrink-0 text-ink-500 transition-transform duration-200 group-hover:text-flame-600 md:mr-6 md:mt-8 ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h3>

      {open && (
        <div id={panelId} className="border-t border-ink-200 px-5 pb-6 pt-5 md:px-6">
          <ol className="space-y-4">
            {t.verses.map((v) => {
              const href = referenceHref(v.ref);
              return (
                <li key={v.ref}>
                  <blockquote className="border-l-2 border-flame-500/70 pl-4">
                    <p className="prose-scripture text-[1.08rem] text-ink-900">
                      &ldquo;
                      <Highlight text={v.text} query={query} />
                      &rdquo;
                    </p>
                    <footer className="mt-1 flex items-center justify-between gap-3 text-sm text-ink-600">
                      {href ? (
                        <Link href={href} className="py-2 font-medium text-flame-700 hover:text-flame-800">
                          <span className="link-underline">{v.ref}</span> <span aria-hidden>→</span>
                        </Link>
                      ) : (
                        <span>{v.ref}</span>
                      )}
                      <span className="-mr-2 flex shrink-0 items-center">
                        <CopyLinkButton
                          variant="icon"
                          text={`“${v.text}” — ${v.ref} (BSB)`}
                          label={`Copy ${v.ref}`}
                          done={`${v.ref} copied`}
                        />
                        {href && <SaveButton href={href} title={v.ref} section="Bible" className="!h-10 !w-10" />}
                      </span>
                    </footer>
                  </blockquote>
                </li>
              );
            })}
          </ol>

          {t.cross && t.cross.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-1.5 border-t border-ink-100 pt-4">
              <span className="mr-1 text-[13px] text-ink-500">Related topics</span>
              {t.cross.map((s) => {
                const t2 = BY_SLUG.get(s);
                if (!t2) return null;
                return (
                  <button key={s} type="button" onClick={() => onRelated(s)} className="chip">
                    {t2.title}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <CopyLinkButton hash={t.slug} done={`Link to “${t.title}” copied`} />
            <Link href={`/search?q=${encodeURIComponent(t.title)}`} className="btn btn-ghost btn-sm">
              <Glyph id="search" size={14} strokeWidth={1.8} />
              More on this in Scripture
            </Link>
          </div>
        </div>
      )}
    </li>
  );
}
