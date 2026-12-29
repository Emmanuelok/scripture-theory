"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/bible/icons";
import { translations, type TranslationId } from "@/data/bible/translations";
import { lockScroll } from "@/lib/shell";
import { FACTS } from "@/lib/facts";
import { matchesEdition, editionPath, type WorldEdition } from "@/lib/bible-catalogue";

/**
 * Every Bible the reader can open, found by name or language. Choosing one
 * changes the page at once; choosing several sets them side by side.
 */
export default function BiblePicker({
  open,
  onClose,
  available,
  chosen,
  many = false,
  max = 5,
  onChoose,
}: {
  open: boolean;
  onClose: () => void;
  available: TranslationId[];
  chosen: TranslationId[];
  many?: boolean;
  max?: number;
  onChoose: (id: TranslationId) => void;
}) {
  const [query, setQuery] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const before = document.activeElement as HTMLElement | null;
    const unlock = lockScroll();
    const fine = window.matchMedia("(pointer: fine)").matches;
    const t = window.setTimeout(() => (fine ? input.current : box.current)?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
      if (e.key === "Tab" && box.current) {
        const all = [...box.current.querySelectorAll<HTMLElement>("button, input, a[href]")].filter((x) => !x.hasAttribute("disabled"));
        const [first, last] = [all[0], all[all.length - 1]];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      unlock();
      before?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  const groups = useMemo(() => {
    const out: { language: string; native: string; items: TranslationId[] }[] = [];
    for (const id of available) {
      const t = translations[id];
      if (!matchesEdition(t, query)) continue;
      let g = out.find((x) => x.language === t.language);
      if (!g) out.push((g = { language: t.language, native: t.languageNative, items: [] }));
      g.items.push(id);
    }
    return out;
  }, [available, query]);

  // Fetch the wider index only for a search, keeping the offline reader
  // light. Comparison still needs the study reader's aligned chapters.
  const [online, setOnline] = useState<WorldEdition[] | null>(null);
  const wider = open && !many && !!query.trim();
  useEffect(() => {
    if (!wider || online) return;
    let active = true;
    import("@/data/bibles/world.json").then(({ default: rows }) => {
      if (active) setOnline(rows as WorldEdition[]);
    }).catch(() => { if (active) setOnline([]); });
    return () => { active = false; };
  }, [wider, online]);
  const suggestions = useMemo(() => wider && online
    ? online.filter(t => matchesEdition(t, query)).slice(0, 12) : [], [wider, online, query]);

  if (!open) return null;
  const full = many && chosen.length >= max;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-[rgb(28_23_20/0.72)] sm:items-center sm:p-6" onClick={onClose}>
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label={many ? "Choose Bibles to read side by side" : "Choose a Bible"}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88svh] w-full max-w-2xl animate-sheet-up flex-col bg-card outline-none"
      >
        <div className="flex items-start gap-3 px-5 pb-3 pt-5">
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl text-ink-900">{many ? "Read side by side" : "Choose a Bible"}</h2>
            <p className="mt-0.5 text-[15px] text-ink-600">
              {many ? `Pick up to ${max}. They line up verse by verse.` : `${available.length} study editions · ${FACTS.editions.toLocaleString("en-US")} editions in all.`}
            </p>
          </div>
          <button type="button" onClick={onClose} className="btn btn-outline btn-sm min-h-[2.75rem]">
            Done
          </button>
        </div>
        <label className="block px-5 pb-3">
          <span className="sr-only">Find a Bible</span>
          <input
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="A name or a language: Twi, Luther, King James"
            className="input text-[16px]"
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        <div className="overflow-y-auto overscroll-contain border-t border-ink-200 pb-[env(safe-area-inset-bottom)]">
          {groups.length === 0 && !suggestions.length && <p role="status" className="px-5 py-6 text-ink-600">
            {wider && !online ? "Searching editions…" : "No matching Bible in this reader."}
          </p>}
          {groups.map((g) => (
            <section key={g.language} aria-label={g.language}>
              <h3 className="sticky top-0 z-10 border-b border-ink-200 bg-card-subtle px-5 py-2 font-sans text-sm font-medium text-ink-600">
                {g.language}
                {g.native !== g.language && <span className="font-normal"> · {g.native}</span>}
              </h3>
              <ul>
                {g.items.map((id) => {
                  const t = translations[id];
                  const on = chosen.includes(id);
                  return (
                    <li key={id} className="border-b border-ink-200">
                      <button
                        type="button"
                        aria-pressed={on}
                        disabled={full && !on}
                        onClick={() => onChoose(id)}
                        className={`flex w-full items-center gap-4 px-5 py-3 text-left transition-colors disabled:opacity-40 ${on ? "bg-flame-50" : "hover:bg-ink-100"}`}
                      >
                        <span className={`grid h-6 w-6 shrink-0 place-items-center border ${on ? "border-flame-600 bg-flame-600 text-[rgb(var(--on-flame))]" : "border-ink-300"} ${many ? "" : "rounded-full"}`}>
                          {on && <Icon id="check" size={14} strokeWidth={2.6} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[17px] leading-snug text-ink-900" lang={t.iso}>
                            {t.name}
                          </span>
                          <span className="block text-sm text-ink-600">
                            {t.nameEn !== t.name ? `${t.nameEn} · ` : ""}
                            {t.year}
                          </span>
                        </span>
                        <span className="shrink-0 text-sm font-medium text-ink-600">{t.abbrev}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          {!!suggestions.length && (
            <section aria-label="Online editions">
              <h3 className="border-y border-ink-200 bg-card-subtle px-5 py-2 text-sm font-medium text-ink-600">
                Read online in ScriptureID
              </h3>
              <ul className="divide-y divide-ink-200">
                {suggestions.map(t => (
                  <li key={t.id}>
                    <Link href={editionPath(t.id)} prefetch={false} onClick={onClose}
                      className="block px-5 py-3 hover:bg-ink-100 [overflow-wrap:anywhere]">
                      <span dir="auto" lang={t.iso} className="block text-[17px] text-ink-900">{t.name}</span>
                      <span className="text-sm text-ink-600">{t.language} · {t.scope} · <bdi>{t.abbrev}</bdi> →</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        {!many && <Link href={`/bible/translations${query.trim() ? "?q=" + encodeURIComponent(query.trim()) : ""}#editions`} className="block border-t border-ink-200 px-5 py-3 text-sm font-medium text-flame-700">
          {query.trim() ? "Search" : "Browse"} all {FACTS.editions.toLocaleString("en-US")} editions →
        </Link>}
      </div>
    </div>
  );
}
