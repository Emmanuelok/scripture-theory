"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/bible/icons";
import { Glyph } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import type { TranslationId } from "@/data/bible/translations";
import { chosenTranslation, loadLastRead, TRANSLATION_PREF } from "@/lib/bible-reading";
import { matchesEdition, type ReadingLink } from "@/lib/bible-catalogue";
import { toast } from "@/lib/shell";

export type TranslationCard = {
  id: TranslationId;
  name: string;
  /** the name an English reader would look for, where the Bible's own name is in another language */
  nameEn?: string;
  abbrev: string;
  language: string;
  languageNative: string;
  year: number | string;
  publisher: string;
  license: string;
  note?: string;
  requiresKey?: boolean;
  /** held whole on our own server, with this many verses */
  verses?: number;
  attribution?: string;
  source?: string;
  licenceUrl?: string | null;
};

type Entry = TranslationCard | ReadingLink;

function OutsideEdition({ entry }: { entry: ReadingLink }) {
  return (
    <li className="card flex min-w-0 flex-col p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-serif text-xl text-ink-900 [overflow-wrap:anywhere]">{entry.abbrev}</span>
        <span className="text-sm text-ink-600">{entry.scope}</span>
      </div>
      <p dir="auto" className="mt-2 text-base text-ink-900 [overflow-wrap:anywhere]">{entry.name}</p>
      {entry.nameEn && entry.nameEn !== entry.name && (
        <p className="mt-1 text-sm text-ink-600">{entry.nameEn}</p>
      )}
      <p className="mt-2 text-sm leading-snug text-ink-600">{entry.publisher}</p>
      <div className="mt-auto pt-5">
        <a href={entry.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm min-h-[2.75rem] h-auto whitespace-normal py-2">
          Open on {entry.provider} <span aria-hidden="true">↗</span>
          <span className="sr-only"> {entry.name} in a new tab</span>
        </a>
      </div>
    </li>
  );
}

/**
 * Every edition, searchable and narrowed by language — and one tap to
 * start reading in any of them.
 */
export default function TranslationFinder({ items, links }: { items: TranslationCard[]; links: ReadingLink[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [lang, setLang] = useState<string | null>(null);
  const [where, setWhere] = useState("all");
  const [limit, setLimit] = useState(24);
  const [pref, setPref] = useState<string | null>(null);

  useEffect(() => {
    setPref(chosenTranslation(items.map((t) => t.id)));
  }, [items]);

  const catalogue = useMemo<Entry[]>(() => [...items, ...links], [items, links]);
  const languages = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of catalogue) counts.set(t.language, (counts.get(t.language) ?? 0) + 1);
    return Array.from(counts.entries()).sort(([a], [b]) => a.localeCompare(b, "en"));
  }, [catalogue]);

  const visible = catalogue.filter((t) =>
    (!lang || t.language === lang) && matchesEdition(t, query) &&
    (where === "all" || (where === "here" ? !("url" in t) : "url" in t)),
  );
  const groups = new Map<string, Entry[]>();
  for (const t of visible.slice(0, limit)) {
    const rows = groups.get(t.language) ?? [];
    rows.push(t);
    groups.set(t.language, rows);
  }

  function reset() {
    setQuery("");
    setLang(null);
    setWhere("all");
    setLimit(24);
  }

  function readIn(t: TranslationCard) {
    try {
      window.localStorage.setItem(TRANSLATION_PREF, t.id);
    } catch {
      /* the reader simply opens in its default */
    }
    setPref(t.id);
    const last = loadLastRead();
    toast(`Reading in the ${t.abbrev}`);
    router.push(last ? `/bible/${last.bookId}/${last.chapter}` : "/bible/john/1");
  }

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative block min-w-0 flex-1 md:max-w-md">
          <span className="sr-only">Find an edition</span>
          <Glyph
            id="search"
            size={18}
            strokeWidth={1.8}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400"
          />
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setLimit(24); }}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.preventDefault();
                setQuery("");
              }
            }}
            placeholder="Search by name, language, code or year"
            className="input !py-3 !pl-11 text-[16px]"
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        <label className="min-w-0 md:max-w-xs md:flex-1">
          <span className="sr-only">Language</span>
          <select className="input w-full text-[16px]" value={lang ?? ""}
            onChange={(e) => { setLang(e.target.value || null); setLimit(24); }}>
            <option value="">All languages and variants ({languages.length})</option>
            {languages.map(([name, count]) => <option key={name} value={name}>{name} ({count})</option>)}
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Where to read">
        {[["all", "All editions"], ["here", "In ScriptureID"], ["away", "Other sites"]].map(([value, label]) => (
          <button type="button" key={value} onClick={() => { setWhere(value); setLimit(24); }}
            aria-pressed={where === value} className={`chip h-11 !px-4 !text-sm ${where === value ? "chip-active" : ""}`}>
            {label}
          </button>
        ))}
        {(lang || query || where !== "all") && <button type="button" onClick={reset} className="btn btn-sm">Clear filters</button>}
        <p className="tabular text-sm text-ink-600 md:ml-auto" aria-live="polite">
          {visible.length} of {catalogue.length} results
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            glyph="search"
            title="No editions match these filters."
            action={
              <button
                type="button"
                className="btn btn-outline"
                onClick={reset}
              >
                Show all {catalogue.length}
              </button>
            }
          >
            Try an abbreviation, a language or a year.
          </EmptyState>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {Array.from(groups, ([language, editions]) => (
            <section key={language} aria-label={language}>
              <div className="mb-4 flex items-baseline gap-3 border-b border-ink-200 pb-2">
                <h2 className="font-serif text-2xl text-ink-900">{language}</h2>
                <span className="text-sm font-medium text-flame-700">
                  {editions.length} shown
                </span>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {editions.map((t) => {
                  if ("url" in t) return <OutsideEdition key={t.id} entry={t} />;
                  const mine = pref === t.id;
                  const status = t.requiresKey
                    ? { label: "Licensed", title: "Read live from its publisher, and never stored" }
                    : t.verses
                      ? { label: "Held here", title: `The whole Bible, ${t.verses.toLocaleString("en-US")} verses, on our own server` }
                      : { label: "Read live", title: "Read from another service when you open it" };
                  return (
                    <li
                      key={t.id}
                      className={`card flex min-w-0 flex-col p-5 ${mine ? "!border-flame-400 ring-2 ring-flame-500/15" : ""}`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-serif text-2xl text-ink-900">{t.abbrev}</span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-sm font-medium ${
                            t.requiresKey ? "text-flame-700" : "text-ink-500"
                          }`}
                          title={status.title}
                        >
                          <span
                            aria-hidden
                            className={`h-1.5 w-1.5 rounded-full ${
                              t.requiresKey ? "bg-flame-600" : t.verses ? "bg-ink-700" : "border border-ink-400"
                            }`}
                          />
                          {status.label}
                        </span>
                      </div>
                      <div dir="auto" className="mt-1 text-sm text-ink-800 [overflow-wrap:anywhere]">{t.name}</div>
                      {t.nameEn && t.nameEn !== t.name && <div className="mt-0.5 text-xs text-ink-600">{t.nameEn}</div>}
                      <div className="mt-1 text-xs text-ink-500">
                        {t.languageNative} · {t.year}
                      </div>
                      <div className="mt-2 text-sm leading-snug text-ink-500">{t.publisher}</div>
                      <div
                        className={`mt-1 text-sm leading-snug ${t.requiresKey ? "text-flame-700" : "text-ink-500"}`}
                      >
                        {t.license}
                      </div>
                      {t.note && (
                        <div className="mt-2 text-sm italic leading-snug text-flame-700">{t.note}</div>
                      )}
                      {t.attribution && (
                        <details className="mt-2 text-sm leading-snug text-ink-500">
                          <summary className="cursor-pointer">Source and credit</summary>
                          <p className="mt-1 break-words">{t.attribution}</p>
                          <div className="mt-2 flex flex-wrap gap-4">
                            {t.source && <a className="underline" href={t.source} rel="noopener noreferrer" target="_blank">Source ↗</a>}
                            {t.licenceUrl && <a className="underline" href={t.licenceUrl} rel="noopener noreferrer" target="_blank">Licence ↗</a>}
                          </div>
                        </details>
                      )}
                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                        <button
                          type="button"
                          onClick={() => readIn(t)}
                          className={`btn btn-sm min-h-[2.5rem] ${mine ? "btn-primary" : "btn-outline"}`}
                        >
                          Read in {t.abbrev}
                          <Icon id="arrow-right" size={14} />
                        </button>
                        {mine && (
                          <span className="inline-flex items-center gap-1 text-sm text-flame-700">
                            <Icon id="check" size={12} strokeWidth={2.4} />
                            Your translation
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          {limit < visible.length && (
            <button type="button" className="btn btn-outline btn-lg" onClick={() => setLimit((n) => n + 24)}>
              Show {Math.min(24, visible.length - limit)} more results
            </button>
          )}
        </div>
      )}
    </div>
  );
}
