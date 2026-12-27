"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Glyph } from "@/components/ui/Glyph";
import {
  keepBook,
  loadKept,
  offlineSupported,
  removeBook,
  subscribeKept,
  type BookRef,
  type KeptBook,
} from "@/lib/offline-books";
import { toast } from "@/lib/shell";
import { BUNDLED_IDS, DEFAULT_TRANSLATION, isTranslationId, translations } from "@/data/bible/translations";
import { chosenTranslation } from "@/lib/bible-reading";

/* ──────────────────────────────────────────────────────────────────
   Keep a book offline.

   <KeepOffline book={…} />   one book: keep it, watch it save, remove it
   <KeptBooks />              the shelf of everything kept on this device

   Both render nothing until mounted, and nothing at all where the
   browser has no Cache Storage — the page reads the same either way.
────────────────────────────────────────────────────────────────── */

function useKept(): KeptBook[] | null {
  const [kept, setKept] = useState<KeptBook[] | null>(null);
  useEffect(() => {
    if (!offlineSupported()) return;
    const read = () => setKept(loadKept());
    read();
    return subscribeKept(read);
  }, []);
  return kept;
}

const bibleName = (id: string) => (isTranslationId(id) ? translations[id].name : id);

function Tick() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none">
      <path
        d="M5 12.5l4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function KeepOffline({ book, className = "" }: { book: BookRef; className?: string }) {
  const kept = useKept();
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => () => abort.current?.abort(), []);

  if (kept === null) return null;

  const held = kept.find((b) => b.id === book.id);
  const isKept = Boolean(held);
  const noun = book.chapters === 1 ? "chapter" : "chapters";

  const start = async () => {
    setFailed(false);
    setProgress({ done: 0, total: book.chapters });
    const ctl = new AbortController();
    abort.current = ctl;
    // The Bible this reader opens, beside the one the pages are printed in.
    const mine = chosenTranslation(BUNDLED_IDS);
    const also = mine === DEFAULT_TRANSLATION ? [] : [mine];
    const res = await keepBook(book, (done, total) => setProgress({ done, total }), ctl.signal, also);
    abort.current = null;
    setProgress(null);
    if (ctl.signal.aborted) return;
    if (res.ok) toast(`${book.name} is kept on this device`);
    else setFailed(true);
  };

  const cancel = () => {
    abort.current?.abort();
    abort.current = null;
    setProgress(null);
  };

  const remove = async () => {
    await removeBook(book);
    toast(`${book.name} removed from this device`);
  };

  const pct = progress ? Math.round((progress.done / Math.max(1, progress.total)) * 100) : 0;

  return (
    <div
      className={`rounded-2xl border border-ink-200 bg-card p-4 shadow-soft sm:flex sm:items-center sm:gap-4 ${className}`}
    >
      <span
        className={`mb-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:mb-0 ${
          isKept ? "bg-flame-600 text-[rgb(var(--on-flame))]" : "bg-flame-50 text-flame-700"
        }`}
        aria-hidden="true"
      >
        {isKept ? <Tick /> : <Glyph id="download" size={18} />}
      </span>

      <div className="min-w-0 flex-1">
        {progress ? (
          <>
            <p className="text-sm font-medium text-ink-900" role="status" aria-live="polite">
              Saving {book.name}… {progress.done} of {progress.total}
            </p>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label={`Saving ${book.name}`}
            >
              <div
                className="h-full rounded-full bg-flame-600 transition-[width] duration-300 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>
          </>
        ) : isKept ? (
          <>
            <p className="text-sm font-medium text-ink-900">{book.name} is kept on this device</p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-500">
              All {book.chapters} {noun} open with no connection, in the {(held?.bibles ?? ["WEB"]).map(bibleName).join(" and the ")}.
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-medium text-ink-900">Keep {book.name} offline</p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-500">
              {failed
                ? "The connection dropped before it finished. What was saved is still here, so try again when you have signal."
                : `Save all ${book.chapters} ${noun} to this device, to read with no connection. Nothing is sent anywhere.`}
            </p>
          </>
        )}
      </div>

      <div className="mt-3 shrink-0 sm:mt-0">
        {progress ? (
          <button type="button" onClick={cancel} className="btn-ghost text-sm">
            Cancel
          </button>
        ) : isKept ? (
          <button type="button" onClick={remove} className="btn-ghost text-sm">
            Remove
          </button>
        ) : (
          <button type="button" onClick={start} className="btn-primary text-sm">
            {failed ? "Try again" : "Keep offline"}
          </button>
        )}
      </div>
    </div>
  );
}

/** Everything kept on this device — for /offline and the Bible room. */
export function KeptBooks({
  className = "",
  emptyHint = false,
}: {
  className?: string;
  /** Explain the feature when nothing is kept yet (instead of rendering nothing). */
  emptyHint?: boolean;
}) {
  const kept = useKept();
  if (kept === null) return null;

  if (kept.length === 0) {
    if (!emptyHint) return null;
    return (
      <div className={`rounded-2xl border border-dashed border-ink-200 p-5 text-left ${className}`}>
        <p className="text-sm font-medium text-ink-900">No books kept on this device yet</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-600">
          Next time you have signal, open any book of the Bible and choose{" "}
          <span className="font-medium text-ink-800">Keep offline</span>. Its chapters will then open
          here with no connection.
        </p>
      </div>
    );
  }

  return (
    <div className={`text-left ${className}`}>
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-flame-700">
        Kept on this device
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {kept.map((b) => (
          <li
            key={b.id}
            className="flex items-center gap-3 rounded-2xl border border-ink-200 bg-card p-3 shadow-soft"
          >
            <Link
              href={`/bible/${b.id}`}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame-500"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-flame-50 text-flame-700"
                aria-hidden="true"
              >
                <Glyph id="open-book" size={16} />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-serif text-base text-ink-900">{b.name}</span>
                <span className="block text-xs text-ink-500">
                  {b.chapters} {b.chapters === 1 ? "chapter" : "chapters"} · reads offline
                </span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => {
                void removeBook(b).then(() => toast(`${b.name} removed from this device`));
              }}
              className="shrink-0 rounded-full px-3 py-1.5 text-xs font-medium text-ink-500 hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame-500"
              aria-label={`Remove ${b.name} from this device`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
