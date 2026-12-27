"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/bible/icons";
import { originalWord } from "@/lib/bible-study";

type Found = NonNullable<Awaited<ReturnType<typeof originalWord>>>;
const PAGE = 6;

/**
 * One Greek or Hebrew word: how it is written and said, what it means, how
 * the Berean Bible puts it into English, and where else it stands.
 */
export default function WordPanel({
  strongs,
  said,
  at,
  onClose,
}: {
  strongs: string;
  /** the English that was tapped */
  said: string;
  /** "John 3:16" */
  at: string;
  onClose: () => void;
}) {
  const [data, setData] = useState<Found | null | "gone">(null);
  const [more, setMore] = useState(false);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctl = new AbortController();
    setData(null);
    void originalWord(strongs, { limit: PAGE }, ctl.signal).then((r) => {
      if (!ctl.signal.aborted) setData(r ?? "gone");
    });
    body.current?.scrollTo({ top: 0 });
    return () => ctl.abort();
  }, [strongs]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function loadMore() {
    if (!data || data === "gone") return;
    setMore(true);
    const next = await originalWord(strongs, { limit: 20, offset: data.hits.length });
    setMore(false);
    if (next) setData({ ...data, hits: [...data.hits, ...next.hits] });
  }

  const e = data && data !== "gone" ? data.entry : null;
  const most = e ? Math.max(...e.renderings.map((r) => r.count), 1) : 1;

  return (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-0 z-40">
      <div
        role="region"
        aria-label={`The word behind “${said}”`}
        aria-live="polite"
        data-theme="dark"
        data-no-swipe
        className="nave pointer-events-auto mx-auto max-w-3xl animate-sheet-up text-ink-900 sm:mb-4"
      >
        <div className="flex items-start gap-4 px-5 pt-4 sm:px-6">
          <div className="min-w-0 flex-1">
            {e ? (
              <>
                <p className="font-serif text-[2.4rem] leading-none text-[rgb(var(--gold))]" lang={e.lang} dir={e.dir} style={{ fontFamily: "var(--font-serif)" }}>
                  {e.word}
                </p>
                <p className="mt-2 text-[15px] text-ink-700">
                  <em>{e.sound}</em> · {e.language}
                  {e.part ? ` ${e.part}` : ""}
                </p>
              </>
            ) : (
              <p className="py-3 text-[15px] text-ink-700">{data === "gone" ? "This word needs a connection to look up." : "Looking it up…"}</p>
            )}
          </div>
          <button type="button" onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center text-ink-700 hover:bg-ink-100 hover:text-ink-900" aria-label="Close the word">
            <Icon id="close" />
          </button>
        </div>
        {e && data && data !== "gone" && (
          <div ref={body} className="max-h-[42vh] overflow-y-auto overscroll-contain px-5 pb-5 pt-3 sm:px-6">
            <p className="font-display text-[1.35rem] leading-snug text-white">{e.meaning}</p>
            <p className="mt-1 text-[14px] text-ink-600">
              “{said}” in {at}. The form above is the one in the dictionary.
            </p>
            {e.entry && <p className="mt-2 text-[15px] leading-relaxed text-ink-700 first-letter:uppercase">{e.entry}</p>}

            <h3 className="mt-5 font-display text-lg text-white">How the Berean Bible says it</h3>
            <ul className="mt-2 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
              {e.renderings.slice(0, 8).map((r) => (
                <li key={r.text} className="grid grid-cols-[1fr_5.5rem_2.25rem] items-center gap-2 text-[15px]">
                  <span className="truncate text-ink-800 first-letter:uppercase">{r.text}</span>
                  <span aria-hidden className="h-2 bg-ink-200">
                    <span className="block h-full bg-[rgb(var(--gold))]" style={{ width: `${(r.count / most) * 100}%` }} />
                  </span>
                  <span className="tabular text-right text-ink-600">{r.count}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-5 font-display text-lg text-white">
              In {data.verses.toLocaleString("en-US")} {data.verses === 1 ? "verse" : "verses"}
            </h3>
            <ul className="mt-2 divide-y divide-ink-200">
              {data.hits.map((h) => (
                <li key={`${h.book}${h.chapter}:${h.verse}`}>
                  <Link href={`/bible/${h.book}/${h.chapter}#v${h.verse}`} className="group block py-2.5">
                    <span className="block text-[14px] font-medium text-[rgb(var(--gold))]">
                      {h.bookName} {h.chapter}:{h.verse}
                    </span>
                    <span className="block font-serif text-[1.05rem] leading-snug text-ink-800 group-hover:text-white" style={{ fontFamily: "var(--font-serif)" }}>
                      <Marked text={h.text} marks={h.marks} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {data.hits.length < data.total && (
              <button type="button" onClick={loadMore} disabled={more} className="btn btn-outline btn-sm mt-3 min-h-[2.75rem]">
                {more ? "Loading…" : "Show more verses"}
              </button>
            )}
            <p className="mt-4 text-[13px] leading-relaxed text-ink-600">{data.credit.text}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Marked({ text, marks }: { text: string; marks: [number, number][] }) {
  const out: React.ReactNode[] = [];
  let p = 0;
  for (const [a, z] of [...marks].sort((x, y) => x[0] - y[0])) {
    if (a < p) continue;
    out.push(text.slice(p, a), <mark key={a} className="bg-transparent font-semibold text-[rgb(var(--gold))]">{text.slice(a, z)}</mark>);
    p = z;
  }
  out.push(text.slice(p));
  return <>{out}</>;
}
