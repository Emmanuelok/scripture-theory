"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { COURSE_WEEKS } from "@/data/course";
import { EmptyState } from "@/components/ui/kit";
import { Glyph } from "@/components/ui/Glyph";
import { referenceHref } from "@/lib/reference";
import { toast } from "@/lib/shell";

/**
 * The twelve memory verses, searchable, with a "cover the words" mode for
 * checking yourself before opening the full memory trainer.
 */
export default function CourseMemoryList() {
  const [query, setQuery] = useState("");
  const [covered, setCovered] = useState(false);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());

  const q = query.trim().toLowerCase();
  const weeks = useMemo(
    () =>
      q
        ? COURSE_WEEKS.filter((w) =>
            `${w.memoryVerse.ref} ${w.memoryVerse.text} ${w.title} week ${w.week}`
              .toLowerCase()
              .includes(q),
          )
        : COURSE_WEEKS,
    [q],
  );

  async function copy(ref: string, text: string) {
    try {
      await navigator.clipboard.writeText(`“${text}” — ${ref}`);
      toast("Verse copied");
    } catch {
      toast("Couldn't copy. Try selecting the words instead.");
    }
  }

  function toggleCover() {
    setCovered((c) => !c);
    setRevealed(new Set());
  }

  return (
    <div className="mt-10">
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search the twelve verses</span>
          <Glyph
            id="search"
            size={18}
            strokeWidth={1.8}
            className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-ink-400"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by reference, word or week…"
            className="input !ps-11"
          />
        </label>
        <button
          type="button"
          onClick={toggleCover}
          aria-pressed={covered}
          className={`chip min-h-[2.75rem] shrink-0 justify-center !px-4 !text-[13px] ${covered ? "chip-active" : ""}`}
        >
          {covered ? "Showing references only" : "Cover the words to test myself"}
        </button>
      </div>
      <p className="no-print mt-2 text-sm text-ink-500" aria-live="polite">
        {q
          ? `${weeks.length} of ${COURSE_WEEKS.length} verses`
          : covered
            ? "Say each verse aloud, then tap it to check."
            : "Tap “Practice this verse” under any verse to work on it in the memory trainer."}
      </p>

      {weeks.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            glyph="search"
            title="No verse matches that"
            action={
              <button type="button" onClick={() => setQuery("")} className="btn btn-outline">
                Show all twelve
              </button>
            }
          >
            Try a book name, a word from the verse, or a week number.
          </EmptyState>
        </div>
      ) : (
        <ol className="mt-6 space-y-4">
          {weeks.map((w) => {
            const practiceHref = `/memory?ref=${encodeURIComponent(
              w.memoryVerse.ref,
            )}&text=${encodeURIComponent(w.memoryVerse.text)}&from=BSB`;
            const refHref = referenceHref(w.memoryVerse.ref);
            const hidden = covered && !revealed.has(w.week);
            return (
              <li key={w.week}>
                <article className="card p-6 md:p-7">
                  <div className="flex items-start gap-4">
                    <span className="tabular grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-flame-50 font-serif text-xl text-flame-700">
                      {w.week}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="eyebrow">
                        Week {w.week} · {w.title}
                      </div>
                      <h2 className="mt-0.5 font-serif text-2xl text-ink-900">
                        {refHref ? (
                          <Link href={refHref} className="link-underline hover:text-flame-700">
                            {w.memoryVerse.ref}
                          </Link>
                        ) : (
                          w.memoryVerse.ref
                        )}
                      </h2>
                    </div>
                  </div>

                  {hidden ? (
                    <button
                      type="button"
                      onClick={() => setRevealed((prev) => new Set(prev).add(w.week))}
                      className="no-print mt-4 flex min-h-[5rem] w-full items-center justify-center rounded-2xl border border-dashed border-ink-300 bg-card-subtle px-4 text-sm text-ink-600 transition-colors hover:border-flame-500 hover:text-flame-700"
                    >
                      Say it aloud, then tap to see {w.memoryVerse.ref}
                    </button>
                  ) : null}
                  <blockquote
                    className={`prose-scripture mt-4 border-s-2 border-flame-500/70 ps-4 text-lg italic leading-relaxed text-ink-800 ${
                      hidden ? "hidden print:block" : ""
                    }`}
                  >
                    &ldquo;{w.memoryVerse.text}&rdquo;
                  </blockquote>

                  <div className="no-print mt-5 flex flex-wrap gap-2">
                    <Link href={practiceHref} className="btn btn-primary">
                      Practice this verse <span aria-hidden>→</span>
                    </Link>
                    <Link href={`/course/week/${w.week}`} className="btn btn-outline">
                      Open Week {w.week}
                    </Link>
                    <button
                      type="button"
                      onClick={() => copy(w.memoryVerse.ref, w.memoryVerse.text)}
                      className="btn btn-ghost"
                    >
                      Copy
                    </button>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
