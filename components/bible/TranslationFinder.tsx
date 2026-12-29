"use client";

import Link from "next/link";
import codes from "@/data/bibles/language-codes.json";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/bible/icons";
import { Glyph } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import type { TranslationId } from "@/data/bible/translations";
import { chosenTranslation, loadLastRead, TRANSLATION_PREF } from "@/lib/bible-reading";
import { matchesEdition, editionPath, type WorldEdition } from "@/lib/bible-catalogue";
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
  iso: string;
};

type Entry = TranslationCard | WorldEdition;

function languageKey(t: Entry) {
  if ("scope" in t) return t.iso;
  return (codes as Record<string, string>)[t.iso.split("-")[0]];
}

function OnlineEdition({ entry }: { entry: WorldEdition }) {
  return (
    <li className="card flex min-w-0 flex-col p-5 [overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span dir="auto" className="font-serif text-xl text-ink-900">{entry.abbrev}</span>
        <span className="text-sm font-medium text-flame-700">{entry.scope}</span>
      </div>
      <p dir="auto" lang={entry.iso} className="mt-2 text-base text-ink-900">{entry.name}</p>
      {entry.nameEn && <p className="mt-1 text-sm text-ink-600">{entry.nameEn}</p>}
      <p className="mt-2 text-sm text-ink-600">
        {entry.languageNative && <><bdi>{entry.languageNative}</bdi> · </>}
        {entry.books} {entry.books === 1 ? "book" : "books"} · {entry.chapters.toLocaleString("en-US")} {entry.chapters === 1 ? "chapter" : "chapters"}
      </p>
      <p dir="auto" className="mt-2 text-sm text-ink-600">{entry.publisher}</p>
      <p className="mt-1 text-sm text-ink-500">{entry.license}</p>
      <div className="mt-auto pt-5">
        <Link href={editionPath(entry.id)} prefetch={false}
          className="btn btn-outline btn-sm h-auto min-h-[2.75rem] max-w-full whitespace-normal py-2">
          Read in <bdi>{entry.abbrev}</bdi>
          <span className="sr-only"> {entry.name}</span>
          <Icon id="arrow-right" size={14} />
        </Link>
      </div>
    </li>
  );
}

/**
 * Every edition, searchable and narrowed by language — and one tap to
 * start reading in any of them.
 */
export default function TranslationFinder({ items, world }: { items: TranslationCard[]; world: WorldEdition[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [lang, setLang] = useState<string | null>(null);
  const [where, setWhere] = useState("all");
  const [limit, setLimit] = useState(24);
  const [pref, setPref] = useState<string | null>(null);

  useEffect(() => {
    setQuery(new URLSearchParams(window.location.search).get("q")?.slice(0, 160) ?? "");
    setPref(chosenTranslation(items.map((t) => t.id)));
  }, [items]);

  const catalogue = useMemo<Entry[]>(() => [...items, ...world], [items, world]);
  const languages = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();
    for (const t of catalogue) {
      const key = languageKey(t);
      const old = counts.get(key);
      if (old) old.count++;
      else counts.set(key, { name: key === "twi" ? "Twi" : t.language, count: 1 });
    }
    return Array.from(counts).sort(([, a], [, b]) => a.name.localeCompare(b.name, "en"));
  }, [catalogue]);

  const visible = catalogue.filter((t) => {
    if (lang && languageKey(t) !== lang) return false;
    const scope = "scope" in t ? t.scope : "Complete Bible";
    if (where === "offline" ? !("verses" in t && t.verses) : where !== "all" && where !== scope) return false;
    return matchesEdition(t, query);
  });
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
            <option value="">All languages ({languages.length.toLocaleString("en-US")})</option>
            {languages.map(([key, { name, count }]) => <option key={key} value={key}>{name} · {key} ({count})</option>)}
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter editions">
        {[["all", "All editions"], ["Complete Bible", "Complete Bibles"], ["New Testament", "New Testaments"], ["Old Testament", "Old Testaments"], ["Other collection", "Other collections"], ["offline", "Available offline"]].map(([value, label]) => (
          <button type="button" key={value} onClick={() => { setWhere(value); setLimit(24); }}
            aria-pressed={where === value} className={`chip h-11 !px-4 !text-sm ${where === value ? "chip-active" : ""}`}>
            {label}
          </button>
        ))}
        <button type="button" className={`chip h-11 !px-4 !text-sm ${lang === "eng" ? "chip-active" : ""}`}
          aria-pressed={lang === "eng"} onClick={() => { setLang(lang === "eng" ? null : "eng"); setLimit(24); }}>
          English
        </button>
        {(lang || query || where !== "all") && <button type="button" onClick={reset} className="btn btn-sm">Clear filters</button>}
        <p className="tabular text-sm text-ink-600 md:ml-auto" aria-live="polite">
          {visible.length.toLocaleString("en-US")} of {catalogue.length.toLocaleString("en-US")} editions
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
                  if ("scope" in t) return <OnlineEdition key={t.id} entry={t} />;
                  const mine = pref === t.id;
                  const status = t.requiresKey
                    ? { label: "Licensed", title: "Read live from its publisher, and never stored" }
                    : t.verses
                      ? { label: "Available offline", title: `The whole Bible, ${t.verses.toLocaleString("en-US")} verses, on our own server` }
                      : { label: "Read online", title: "An internet connection is required" };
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
                          <summary className="cursor-pointer">Credits</summary>
                          <p className="mt-1 break-words">{t.attribution}</p>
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
