"use client";

import Link from "next/link";
import { useState } from "react";
import type { CourseId } from "@/data/courseTrack";
import WorkbookActions from "@/components/WorkbookActions";
import CourseShell from "@/components/course/CourseShell";
import { courseContext, type CourseVariant } from "@/components/course/courseMeta";
import quotations from "@/data/quotes/components-course-Workbook.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

/**
 * Workbook — a whole course laid out for paper. On screen it has a contents
 * list and a "just this week" picker; in print it is nothing but the weeks.
 */
export default function Workbook({
  courseId,
  variant,
}: {
  courseId: CourseId;
  variant?: CourseVariant;
}) {
  const ctx = courseContext(courseId, variant);
  // null = every week; a number = only that week is shown (and printed).
  const [only, setOnly] = useState<number | null>(null);
  if (!ctx) return null;
  const { course, base } = ctx;

  const totalMinutes = course.data.reduce((acc, w) => acc + (w.readingMinutes ?? 0), 0);
  const weeks = only === null ? course.data : course.data.filter((w) => w.week === only);
  const shownMinutes = weeks.reduce((acc, w) => acc + (w.readingMinutes ?? 0), 0);

  return (
    <CourseShell
      courseId={courseId}
      variant={variant}
      current="workbook"
      toc={weeks.map((w) => ({ id: `week-${w.week}`, label: `${w.week} · ${w.title}` }))}
      tocTitle="In this workbook"
      header={
        <div className="border-b border-ink-200 pb-8">
          <div className="eyebrow flex items-center gap-2.5">
            <span aria-hidden className="no-print h-px w-7 bg-flame-500/70" />
            {course.title}
          </div>
          <h1 className="display mt-4">The full workbook</h1>
          <p className="lede mt-5">
            This is the whole {course.weeks === 12 ? "twelve" : course.weeks}-week course on one page,
            ready to print, bind, and mark up. The total reading time is about {totalMinutes} minutes.
          </p>

          <div className="no-print mt-7">
            <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-500">
              What to show and print
            </div>
            <div
              role="group"
              aria-label="Weeks to show and print"
              className="mask-fade-r -mx-5 mt-2.5 flex items-center gap-1.5 overflow-x-auto px-5 pe-10 scrollbar-none"
            >
              <button
                type="button"
                onClick={() => setOnly(null)}
                aria-pressed={only === null}
                className={`chip min-h-[2.75rem] shrink-0 !px-4 !text-[13px] ${only === null ? "chip-active" : ""}`}
              >
                All {course.weeks} weeks
              </button>
              {course.data.map((w) => (
                <button
                  key={w.week}
                  type="button"
                  onClick={() => setOnly(w.week)}
                  aria-pressed={only === w.week}
                  aria-label={`Only week ${w.week}: ${w.title}`}
                  title={w.title}
                  className={`chip tabular min-h-[2.75rem] min-w-[2.75rem] shrink-0 justify-center !px-0 !text-[13px] ${
                    only === w.week ? "chip-active" : ""
                  }`}
                >
                  {w.week}
                </button>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <WorkbookActions
                label={only === null ? "Print or save as PDF" : `Print week ${only} or save as PDF`}
              />
              <span className="text-sm text-ink-500" aria-live="polite">
                {only === null
                  ? `${course.weeks} weeks · ≈ ${totalMinutes} min`
                  : `Week ${only} only · ≈ ${shownMinutes} min`}
              </span>
            </div>
            <p className="mt-4 max-w-2xl text-xs italic leading-relaxed text-ink-500">
              Quizzes, discussion questions, and journal prompts are left out of the print on purpose,
              because they work best on screen. Print this workbook for the lessons, memory verses,
              daily readings, and witnesses.
            </p>
          </div>
        </div>
      }
    >
      {weeks.map((w) => (
        <article
          key={w.week}
          id={`week-${w.week}`}
          className="scroll-mt-28 border-b border-ink-200 py-12 last:border-b-0 lg:scroll-mt-24"
          style={{ pageBreakAfter: "always" }}
        >
          <div className="eyebrow">
            Week {w.week} of {course.weeks}
            {w.readingMinutes ? ` · ≈ ${w.readingMinutes} min` : ""}
          </div>
          <h2 className="mt-2 font-serif text-3xl leading-tight text-ink-900 md:text-4xl">
            {w.title}
          </h2>
          <p className="mt-2 italic text-ink-700">{w.tagline}</p>

          {/* Anchor scripture */}
          <section className="mt-6 rounded-2xl border border-ink-200 bg-card-subtle p-5">
            <div className="eyebrow">Anchor · {w.scripture.ref}</div>
            <blockquote className="prose-scripture mt-2 italic leading-relaxed text-ink-900">
              &ldquo;{w.scripture.text}&rdquo;
            </blockquote>
          </section>

          {/* Memory verse */}
          <section className="mt-6 rounded-2xl border border-flame-300 bg-flame-50/40 p-5">
            <div className="eyebrow">Memory verse · {w.memoryVerse.ref}</div>
            <blockquote className="prose-scripture mt-2 italic leading-relaxed text-ink-900">
              &ldquo;{w.memoryVerse.text}&rdquo;
            </blockquote>
          </section>

          {/* Seven daily steps */}
          <section className="mt-8">
            <h3 className="mb-3 font-serif text-xl text-ink-900">Seven daily steps</h3>
            <ol className="space-y-3">
              {w.days.map((d) => (
                <li
                  key={d.day}
                  className="rounded-xl border border-ink-200 p-4"
                  style={{ pageBreakInside: "avoid" }}
                >
                  <div className="eyebrow">
                    Day {d.day} · {d.label}
                  </div>
                  <div className="mt-0.5 font-serif text-base text-ink-900">
                    {d.title} <span className="text-sm text-ink-500">· {d.passage}</span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-ink-700">{d.meditation}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Long-form lesson */}
          <section className="mt-8">
            <h3 className="mb-3 font-serif text-xl text-ink-900">The teaching</h3>
            <div className="prose-scripture leading-relaxed text-ink-800">
              {w.lesson.map((p, i) => (
                <p key={i} className="mb-3">
                  {p}
                </p>
              ))}
            </div>
          </section>

          {/* Witnesses */}
          <section className="mt-8">
            <h3 className="mb-3 font-serif text-xl text-ink-900">Voices across the centuries</h3>
            <ul className="space-y-3">
              {w.witnesses.map((wi) => (
                <li
                  key={wi.who}
                  className="rounded-xl border border-ink-200 p-4"
                  style={{ pageBreakInside: "avoid" }}
                >
                  <div className="eyebrow">
                    {wi.doubt ? "Attributed to " : ""}{wi.who} · {wi.when}
                  </div>
                  {wi.source && <div className="text-xs italic text-ink-500">{wi.source}</div>}
                  <blockquote className="mt-2 text-sm italic leading-relaxed text-ink-800">
                    &ldquo;{wi.quote}&rdquo;
                  </blockquote>
                  {wi.doubt && <p className="mt-2 text-xs leading-relaxed text-ink-600">{wi.doubt}</p>}
                </li>
              ))}
            </ul>
          </section>

          {/* Practice */}
          <section className="mt-6 rounded-xl border border-flame-300 bg-flame-50/40 p-4">
            <div className="eyebrow">Practice this week</div>
            <p className="mt-1 font-serif text-base italic text-ink-900">{w.practice}</p>
          </section>

          {/* Multi-tradition voices */}
          {w.traditions && w.traditions.length > 0 && (
            <section className="mt-8">
              <h3 className="mb-3 font-serif text-xl text-ink-900">How the Body has spoken</h3>
              <ul className="space-y-3">
                {w.traditions.map((t) => (
                  <li
                    key={t.tradition}
                    className="rounded-xl border border-ink-200 p-4"
                    style={{ pageBreakInside: "avoid" }}
                  >
                    <div className="eyebrow">{t.tradition}</div>
                    <p className="mt-1 text-sm leading-relaxed text-ink-800">{t.voice}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Catechism crosswalk */}
          {w.crosswalk && w.crosswalk.length > 0 && (
            <section className="mt-6 rounded-xl border border-ink-200 bg-card-subtle p-4">
              <div className="eyebrow">Historic crosswalk</div>
              <ul className="mt-2 space-y-1 text-sm text-ink-700">
                {w.crosswalk.map((c, i) => (
                  <li key={i}>
                    <strong>{c.catechism}:</strong> {c.refs}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="no-print mt-8">
            <Link href={`${base}/week/${w.week}`} className="btn btn-outline btn-sm !px-4 !py-2.5">
              Open week {w.week} for the quiz, discussion, and journal <span aria-hidden>→</span>
            </Link>
          </div>
        </article>
      ))}

      {/* A div, not a <footer>: the print stylesheet hides page chrome by tag. */}
      <div className="border-t border-ink-200 pt-8 text-center italic text-ink-500">
        <p className="font-serif text-lg">
          &ldquo;{bible("Philippians 1:6 | ^He who … Christ Jesus")}&rdquo; — Philippians 1:6
        </p>
        <p className="mt-2 text-xs">
          Scripture Theory · {course.title} · printed from the live course at{" "}
          <Link href={base} className="underline">
            {base}
          </Link>
          .
        </p>
      </div>
    </CourseShell>
  );
}
