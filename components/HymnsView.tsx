"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { firstLine, hymnDate, hymns, hymnCategories, type Hymn } from "@/data/hymns";
import { EmptyState } from "@/components/ui/kit";
import SaveButton from "@/components/ui/SaveButton";
import Dialog from "@/components/library/Dialog";
import SearchField from "@/components/library/SearchField";
import CopyLinkButton from "@/components/library/CopyLinkButton";
import ReaderFooter from "@/components/library/ReaderFooter";
import RefLink from "@/components/library/RefLink";
import { Highlight, matchesQuery, queryTerms } from "@/components/library/Highlight";
import { ArrowIcon } from "@/components/library/icons";
import { Arch, Pane } from "@/components/ui/Glass";
import { HYMN_WINDOW, pictureFor } from "@/lib/pictures";

type Category = Hymn["category"];
const CATEGORIES = Object.entries(hymnCategories) as [
  Category,
  (typeof hymnCategories)[keyof typeof hymnCategories],
][];

function hymnText(h: Hymn) {
  return `${h.title} ${h.author} ${h.year} ${h.verses.join(" ")} ${h.refrain ?? ""}`;
}

/** The first line of the hymn that contains one of the query's words (for the card preview). */
function matchingLine(h: Hymn, query: string): string | null {
  const terms = queryTerms(query);
  if (terms.length === 0) return null;
  const lines = [...h.verses, h.refrain ?? ""].flatMap((v) => v.split("\n"));
  return lines.find((l) => terms.some((t) => l.toLowerCase().includes(t))) ?? null;
}

function setHash(id: string | null) {
  const url = id
    ? `${window.location.pathname}${window.location.search}#${id}`
    : `${window.location.pathname}${window.location.search}`;
  window.history.replaceState(window.history.state, "", url);
}

export default function HymnsView() {
  const [filter, setFilter] = useState<Category | "all">("all");
  const [open, setOpen] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const searched = useMemo(() => hymns.filter((h) => matchesQuery(hymnText(h), q)), [q]);
  const filtered = useMemo(
    () => (filter === "all" ? searched : searched.filter((h) => h.category === filter)),
    [searched, filter],
  );

  // A link such as /hymns#amazing-grace opens that hymn straight away.
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id && hymns.some((h) => h.id === id)) setOpen(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const show = useCallback((id: string | null) => {
    setOpen(id);
    setHash(id);
  }, []);

  const current = open ? hymns.find((h) => h.id === open) : undefined;
  // Previous / next walk the list as it is currently filtered (or the whole hymnal for a deep link).
  const walk = current && filtered.some((h) => h.id === current.id) ? filtered : hymns;
  const at = current ? walk.findIndex((h) => h.id === current.id) : -1;
  const filtering = q.trim() !== "" || filter !== "all";

  return (
    <div>
      <div className="sticky top-[var(--header-h)] z-20 -mx-5 border-y border-ink-200/70 bg-ink-50 px-5 py-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchField
            id="hymn-search"
            label="Search the hymns"
            placeholder="Search a line, a title, an author…"
            value={q}
            onChange={setQ}
            count={filtering ? `${filtered.length} of ${hymns.length}` : `${hymns.length} hymns`}
            className="w-full lg:w-96 lg:shrink-0"
          />
          <div
            role="group"
            aria-label="Filter by theme"
            className="mask-fade-r -mx-5 flex gap-2 overflow-x-auto px-5 scrollbar-none lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:[mask-image:none] lg:[-webkit-mask-image:none]"
          >
            <FilterChip on={filter === "all"} onClick={() => setFilter("all")} n={searched.length}>
              All
            </FilterChip>
            {CATEGORIES.map(([id, info]) => (
              <FilterChip
                key={id}
                on={filter === id}
                onClick={() => setFilter(id)}
                n={searched.filter((h) => h.category === id).length}
              >
                {info.label}
              </FilterChip>
            ))}
            <span aria-hidden className="w-4 shrink-0 lg:hidden" />
          </div>
        </div>
      </div>

      <p className="mt-6 text-sm text-ink-600" aria-live="polite">
        <span className="font-medium text-ink-900">
          {filtered.length} {filtered.length === 1 ? "hymn" : "hymns"}
        </span>
        {filter !== "all" && <span className="ml-2 italic">— {hymnCategories[filter].sub}</span>}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            glyph="harp"
            title="No hymns match."
            action={
              <>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setQ("");
                    setFilter("all");
                  }}
                >
                  Clear the search
                </button>
                {q.trim() && (
                  <a href={`/search?q=${encodeURIComponent(q.trim())}`} className="btn btn-dark">
                    Search the Bible for “{q.trim()}”
                  </a>
                )}
              </>
            }
          >
            Try a different word, or clear the filter.
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((h) => {
            const hit = matchingLine(h, q);
            const titleHit = q.trim() && matchesQuery(`${h.title} ${h.author}`, q);
            return (
              <li key={h.id} id={h.id} className="scroll-mt-[calc(var(--header-h)+6rem)]">
                <button
                  type="button"
                  onClick={() => show(h.id)}
                  aria-haspopup="dialog"
                  className="card card-hover group grid h-full w-full grid-cols-[6.25rem_minmax(0,1fr)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame-500"
                >
                  <Pane name={HYMN_WINDOW[h.id] ?? pictureFor(h)} className="h-full min-h-[12rem]" />
                  <span className="flex min-w-0 flex-col p-4 md:p-5">
                  <span className="eyebrow">
                    {hymnCategories[h.category].label} · {hymnDate(h)}
                  </span>
                  <span className="mt-1.5 block font-display text-xl leading-tight text-ink-900 transition-colors group-hover:text-flame-700 md:text-2xl">
                    <Highlight text={h.title} query={q} />
                  </span>
                  <span className="mt-1 block text-sm text-ink-500">
                    <Highlight text={h.author} query={q} />
                  </span>
                  <span className="mt-3 line-clamp-3 font-serif text-[1.05rem] italic leading-relaxed text-ink-700">
                    {hit && !titleHit ? (
                      <Highlight text={hit} query={q} />
                    ) : h.held ? (
                      <>The words are still protected by copyright.</>
                    ) : (
                      <>{firstLine(h)}…</>
                    )}
                  </span>
                  <span className="mt-auto flex items-center gap-2 pt-4 text-xs font-medium text-flame-700">
                    {h.held ? "Where to sing it" : h.verses.length === 2 ? "Read both verses" : <>Read all {h.verses.length} {h.verses.length === 1 ? "verse" : "verses"}</>}
                    <ArrowIcon size={13} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {current && (
        <HymnReader
          hymn={current}
          onClose={() => show(null)}
          onPrev={at > 0 ? () => show(walk[at - 1].id) : undefined}
          onNext={at >= 0 && at < walk.length - 1 ? () => show(walk[at + 1].id) : undefined}
          position={at >= 0 ? `${at + 1} of ${walk.length}` : ""}
        />
      )}
    </div>
  );
}

function FilterChip({
  on,
  onClick,
  n,
  children,
}: {
  on: boolean;
  onClick: () => void;
  n: number;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`chip min-h-[2.5rem] shrink-0 ${on ? "chip-active" : ""}`}
    >
      {children}
      <span className="tabular font-normal">{n}</span>
    </button>
  );
}

function HymnReader({
  hymn,
  onClose,
  onPrev,
  onNext,
  position,
}: {
  hymn: Hymn;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  position: string;
}) {
  // ← / → turn to the neighbouring hymn while the reader is open.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowLeft" && onPrev) onPrev();
      else if (e.key === "ArrowRight" && onNext) onNext();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onPrev, onNext]);

  const text = [
    hymn.title,
    `${hymn.author}, ${hymnDate(hymn)}`,
    "",
    ...hymn.verses.map((v) => (hymn.refrain ? `${v}\n\n${hymn.refrain}` : v)).join("\n\n").split("\n"),
  ].join("\n");

  return (
    <Dialog onClose={onClose} labelledBy="hymn-title" size="lg">
      <article key={hymn.id}>
        <header className="flow-root border-b border-ink-200 px-6 pb-5 pt-6 md:px-9 md:pt-8">
          <Arch name={HYMN_WINDOW[hymn.id] ?? pictureFor(hymn)} eager className="mb-5 w-32 md:float-right md:mb-0 md:ml-6 md:mt-10 md:w-36" />
          <p className="eyebrow pr-12">
            {hymnCategories[hymn.category].label} · {hymnDate(hymn)}
          </p>
          <h2
            id="hymn-title"
            data-autofocus
            tabIndex={-1}
            className="mt-2 pr-10 font-display text-3xl leading-tight text-ink-900 outline-none md:text-5xl"
          >
            {hymn.title}
          </h2>
          <p className="mt-1.5 text-sm text-ink-500">{hymn.author}</p>
        </header>

        <div className="space-y-7 px-6 py-7 md:px-9">
          {hymn.held && (
            <section>
              <p className="text-ink-800 leading-relaxed">{hymn.held.why}</p>
              <p className="mt-4">
                <a href={hymn.held.sing.href} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                  {hymn.held.sing.label} ↗
                </a>
              </p>
            </section>
          )}
          {hymn.verses.map((v, i) => (
            <section key={i} aria-label={`Verse ${i + 1}`} className="flex gap-4">
              <span
                aria-hidden
                className="tabular mt-1 w-5 shrink-0 text-right font-serif text-lg text-flame-700"
              >
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="whitespace-pre-line font-serif text-[1.15rem] leading-[1.75] text-ink-900 md:text-[1.25rem]">
                  {v}
                </p>
                {hymn.refrain && (
                  <p className="mt-3 whitespace-pre-line border-l-2 border-flame-500/50 pl-4 font-serif text-[1.05rem] italic leading-[1.7] text-flame-700">
                    {hymn.refrain}
                  </p>
                )}
              </div>
            </section>
          ))}

          <section className="border-t border-ink-200 pt-5">
            <h3 className="eyebrow">Scripture</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {hymn.scriptures.map((s) => (
                <li key={s}>
                  <RefLink reference={s} className="chip !text-flame-700" />
                </li>
              ))}
            </ul>
          </section>

          {!hymn.held && (
            <p className="text-sm italic text-ink-500">
              These words are in the public domain
              {hymn.died
                ? " in the United States, and wherever copyright ends 70 years after a writer's death"
                : " as far as we know: their makers are unknown"}
              , so you're free to sing them, pray them or pass them on to a friend. A modern tune or
              arrangement may still belong to someone.
            </p>
          )}
        </div>

        <ReaderFooter
          noun="hymn"
          position={position}
          onPrev={onPrev}
          onNext={onNext}
          actions={
            <>
              {!hymn.held && <CopyLinkButton text={text} label="Copy the words" done={`${hymn.title} copied`} />}
              <CopyLinkButton hash={hymn.id} done="Link to this hymn copied" />
              <SaveButton variant="pill" href={`/hymns#${hymn.id}`} title={hymn.title} section="Hymns" />
            </>
          }
          compactActions={
            <>
              {!hymn.held && (
                <CopyLinkButton variant="icon" text={text} label="Copy the words" done={`${hymn.title} copied`} />
              )}
              <CopyLinkButton variant="icon" hash={hymn.id} done="Link to this hymn copied" />
              <SaveButton href={`/hymns#${hymn.id}`} title={hymn.title} section="Hymns" />
            </>
          }
        />
      </article>
    </Dialog>
  );
}
