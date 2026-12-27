"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/bible/icons";
import { Glyph } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import type { TranslationId } from "@/data/bible/translations";
import { chosenTranslation, loadLastRead, TRANSLATION_PREF } from "@/lib/bible-reading";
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
};


function fold(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

/**
 * Every edition, searchable and narrowed by language — and one tap to
 * start reading in any of them.
 */
export default function TranslationFinder({ items }: { items: TranslationCard[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [lang, setLang] = useState<string | null>(null);
  const [pref, setPref] = useState<string | null>(null);

  useEffect(() => {
    setPref(chosenTranslation(items.map((t) => t.id)));
  }, [items]);

  const languages = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of items) counts.set(t.language, (counts.get(t.language) ?? 0) + 1);
    return Array.from(counts.entries());
  }, [items]);

  const q = fold(query.trim());
  const visible = items.filter((t) => {
    if (lang && t.language !== lang) return false;
    if (!q) return true;
    return [t.abbrev, t.name, t.nameEn ?? "", t.language, t.languageNative, String(t.year), t.publisher].some((s) =>
      fold(s).includes(q),
    );
  });

  const groups: { language: string; items: TranslationCard[] }[] = [];
  for (const t of visible) {
    const g = groups.find((x) => x.language === t.language);
    if (g) g.items.push(t);
    else groups.push({ language: t.language, items: [t] });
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
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.preventDefault();
                setQuery("");
              }
            }}
            placeholder="Find an edition — KJV, Luther, español…"
            className="input !rounded-full !py-3 !pl-11 text-[16px]"
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        <p className="tabular text-sm text-ink-500" aria-live="polite">
          {visible.length === items.length
            ? `All ${items.length} editions`
            : `${visible.length} of ${items.length} editions`}
        </p>
      </div>

      <div
        className="mask-fade-r -mx-5 mt-4 flex items-center gap-1.5 overflow-x-auto px-5 pb-1 scrollbar-none md:mx-0 md:flex-wrap md:px-0 md:[mask-image:none]"
        role="group"
        aria-label="Language"
      >
        <button
          type="button"
          aria-pressed={lang === null}
          onClick={() => setLang(null)}
          className={`chip h-10 shrink-0 !px-4 !text-[13px] ${lang === null ? "chip-active" : ""}`}
        >
          All languages
        </button>
        {languages.map(([name, count]) => (
          <button
            key={name}
            type="button"
            aria-pressed={lang === name}
            onClick={() => setLang(lang === name ? null : name)}
            className={`chip h-10 shrink-0 !px-4 !text-[13px] ${lang === name ? "chip-active" : ""}`}
          >
            {name}
            <span className={`tabular text-[11px] ${lang === name ? "opacity-70" : "text-ink-400"}`}>
              {count}
            </span>
          </button>
        ))}
        <span aria-hidden className="w-6 shrink-0 md:hidden" />
      </div>

      {visible.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            glyph="search"
            title="No edition by that name."
            action={
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setQuery("");
                  setLang(null);
                }}
              >
                Show all {items.length}
              </button>
            }
          >
            Try an abbreviation, a language or a year.
          </EmptyState>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {groups.map((g) => (
            <section key={g.language} aria-label={g.language}>
              <div className="mb-4 flex items-baseline gap-3 border-b border-ink-200 pb-2">
                <h2 className="font-serif text-2xl text-ink-900">{g.language}</h2>
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-flame-700">
                  {g.items.length} {g.items.length === 1 ? "edition" : "editions"}
                </span>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map((t) => {
                  const mine = pref === t.id;
                  const status = t.requiresKey
                    ? { label: "Licensed", title: "Read live from its publisher, and never stored" }
                    : t.verses
                      ? { label: "Held here", title: `The whole Bible, ${t.verses.toLocaleString("en-US")} verses, on our own server` }
                      : { label: "Read live", title: "Read from another service when you open it" };
                  return (
                    <li
                      key={t.id}
                      className={`card flex flex-col p-5 ${mine ? "!border-flame-400 ring-2 ring-flame-500/15" : ""}`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-serif text-2xl text-ink-900">{t.abbrev}</span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.16em] ${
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
                      <div className="mt-1 text-sm text-ink-800">{t.name}</div>
                      {t.nameEn && t.nameEn !== t.name && <div className="mt-0.5 text-xs text-ink-600">{t.nameEn}</div>}
                      <div className="mt-1 text-xs text-ink-500">
                        {t.languageNative} · {t.year}
                      </div>
                      <div className="mt-2 text-[11px] leading-snug text-ink-500">{t.publisher}</div>
                      <div
                        className={`mt-1 text-[11px] leading-snug ${t.requiresKey ? "text-flame-700" : "text-ink-500"}`}
                      >
                        {t.license}
                      </div>
                      {t.note && (
                        <div className="mt-2 text-[11px] italic leading-snug text-flame-700">{t.note}</div>
                      )}
                      {t.attribution && (
                        <details className="mt-2 text-[11px] leading-snug text-ink-500">
                          <summary className="cursor-pointer">How to credit it</summary>
                          <p className="mt-1">{t.attribution}</p>
                        </details>
                      )}
                      <div className="mt-auto flex items-center gap-2 pt-4">
                        <button
                          type="button"
                          onClick={() => readIn(t)}
                          className={`btn btn-sm min-h-[2.5rem] ${mine ? "btn-primary" : "btn-outline"}`}
                        >
                          Read in the {t.abbrev}
                          <Icon id="arrow-right" size={14} />
                        </button>
                        {mine && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-flame-700">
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
        </div>
      )}
    </div>
  );
}
