"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/bible/icons";
import { translations, type TranslationId } from "@/data/bible/translations";
import { parallel } from "@/lib/bible-study";
import type { Cell } from "@/lib/server/bible/chapter";
import BiblePicker from "./BiblePicker";

type Data = NonNullable<Awaited<ReturnType<typeof parallel>>>;
export const MOST_BESIDE = 5;

/** Several Bibles, the same verse on the same line. A phone sets them one under the other. */
export default function SideBySide({
  bookId,
  chapter,
  first,
  others,
  available,
  selection,
  onVerse,
  onChange,
  fontSize,
}: {
  bookId: string;
  chapter: number;
  first: TranslationId;
  others: TranslationId[];
  available: TranslationId[];
  selection: number[];
  onVerse: (v: number) => void;
  onChange: (ids: TranslationId[]) => void;
  fontSize: string;
}) {
  const [data, setData] = useState<Data | null | "gone">(null);
  const [picking, setPicking] = useState(false);
  const [again, setAgain] = useState(0);
  const beside = others.filter((x) => x !== first);
  const ids = [first, ...beside];
  const key = ids.join(",");

  useEffect(() => {
    const ctl = new AbortController();
    void parallel(key.split(",") as TranslationId[], bookId, chapter, {}, ctl.signal).then((r) => {
      if (!ctl.signal.aborted) setData(r ?? "gone");
    });
    return () => ctl.abort();
  }, [key, bookId, chapter, again]);

  const toggle = (id: TranslationId) => onChange(beside.includes(id) ? beside.filter((x) => x !== id) : [...beside, id].slice(0, MOST_BESIDE));
  const shown = data && data !== "gone" ? data : null;
  // While a newly chosen Bible is on its way, the ones already here stay up.
  const cols = shown ? shown.versions : ids;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {beside.map((id) => (
          <button key={id} type="button" onClick={() => toggle(id)} className="chip chip-active h-11" title={`Take away the ${translations[id].nameEn}`}>
            {translations[id].abbrev}
            <Icon id="close" size={13} />
            <span className="sr-only">Take away</span>
          </button>
        ))}
        <button type="button" onClick={() => setPicking(true)} className="btn btn-outline btn-sm min-h-[2.75rem]">
          <Icon id="plus" size={16} /> {beside.length ? "Add or change" : "Choose a Bible to set beside it"}
        </button>
      </div>

      {data === "gone" ? (
        <p className="mt-8 text-ink-600">
          Side by side needs a connection.{" "}
          <button type="button" className="link-underline text-flame-700" onClick={() => { setData(null); setAgain((n) => n + 1); }}>
            Try again
          </button>
        </p>
      ) : (
        <div className="beside mt-6" style={{ "--cols": cols.length, fontSize } as React.CSSProperties} aria-busy={!shown}>
          <div className="beside-row beside-head">
            <span aria-hidden />
            {cols.map((id) => (
              <div key={id}>
                <span className="block font-display text-lg leading-tight text-ink-900">{translations[id].abbrev}</span>
                <span className="block text-[13px] leading-snug text-ink-600">
                  {translations[id].nameEn}, {translations[id].year}
                </span>
              </div>
            ))}
          </div>
          {shown?.titles.some(Boolean) && (
            <div className="beside-row">
              <span aria-hidden />
              {cols.map((id, i) => (
                <p key={id} className="italic text-ink-600" lang={translations[id].iso} dir={translations[id].dir}>
                  {shown.titles[i]}
                </p>
              ))}
            </div>
          )}
          {shown?.rows.map((row) => {
            const on = selection.includes(row.v);
            return (
              <div key={row.v} id={`v${row.v}`} className={`beside-row beside-live ${on ? "is-on" : ""}`} onClick={() => onVerse(row.v)}>
                <button type="button" aria-pressed={on} aria-label={`Verse ${row.v}`} className="beside-num">
                  {row.v}
                </button>
                {row.cells.map((c, i) => {
                  const t = translations[cols[i]];
                  return (
                    <div key={t.id}>
                      <span className="beside-tag">{t.abbrev}</span>
                      <p lang={t.iso} dir={t.dir} className="font-serif text-ink-900" style={{ fontFamily: "var(--font-serif)" }}>
                        <Words cell={c} bookId={bookId} chapter={chapter} />
                      </p>
                    </div>
                  );
                })}
              </div>
            );
          })}
          {!shown && <p className="py-10 text-ink-600">Opening them…</p>}
          {shown && shown.unavailable.length > 0 && (
            <p className="mt-4 text-[15px] text-ink-600">
              {shown.unavailable.map((id) => translations[id].nameEn).join(" and ")} could not be read just now.
            </p>
          )}
        </div>
      )}

      <BiblePicker
        open={picking}
        onClose={() => setPicking(false)}
        available={available.filter((x) => x !== first)}
        chosen={beside}
        many
        max={MOST_BESIDE}
        onChoose={toggle}
      />
    </div>
  );
}

function Words({ cell, bookId, chapter }: { cell: Cell | null; bookId: string; chapter: number }) {
  if (!cell) return <span className="text-[14px] text-ink-500">Not here just now</span>;
  if ("t" in cell) return <>{cell.t}</>;
  const g = cell.gap;
  return (
    <span className="font-sans text-[14px] text-ink-500" lang="en" dir="ltr">
      {g.kind === "joined" ? (
        `Printed with verse ${g.with}`
      ) : g.kind === "elsewhere" ? (
        <>
          Printed at{" "}
          <Link href={`/bible/${bookId}/${g.chapter}#v${g.verse}`} className="link-underline" onClick={(e) => e.stopPropagation()}>
            {g.chapter === chapter ? `verse ${g.verse}` : `${g.chapter}:${g.verse}`}
          </Link>
        </>
      ) : (
        "This Bible leaves the verse out"
      )}
    </span>
  );
}
