"use client";

import Link from "next/link";
import { useProfile } from "@/lib/profile";
import { COURSE_WEEKS, EXAM_QUESTION_COUNT } from "@/data/course";
import { PageHero } from "@/components/ui/Tile";
import { EmptyState } from "@/components/ui/kit";
import CourseShell from "@/components/course/CourseShell";
import quotations from "@/data/quotes/components-CourseHistory.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


function fmtDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function fmtRelative(iso?: string): string {
  if (!iso) return "—";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "—";
  const days = Math.floor((Date.now() - t) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return `${Math.floor(days / 365)} years ago`;
}

export default function CourseHistory() {
  const { profile, mounted } = useProfile();
  const course = profile.course ?? {};

  const hero = (
    <PageHero
      eyebrow="Your walk"
      title="Where you've been"
      titleAccent="in Foundations"
      intro="This is a record of when you walked each week, how the quizzes went, and what the Lord has done across the course. It is kept on this device, and in your account too if you turn on sync."
      scripture={bible("Deuteronomy 32:7 | Remember the … long past")}
      scriptureRef="Deuteronomy 32:7"
    />
  );

  if (!mounted) {
    return (
      <CourseShell
        courseId="foundations"
        variant="course"
        current="history"
        width="prose"
        header={hero}
      >
        <div className="card-subtle mt-10 p-8" aria-busy="true" aria-label="Loading your history">
          <div className="skeleton h-6 w-48 rounded" />
          <div className="skeleton mt-4 h-4 w-full rounded" />
          <div className="skeleton mt-2 h-4 w-2/3 rounded" />
        </div>
      </CourseShell>
    );
  }

  const done = new Set(course.weeksComplete ?? []);
  const total = COURSE_WEEKS.length;
  const completeCount = done.size;
  const pct = Math.round((completeCount / total) * 100);

  const totalDaysComplete = Object.values(course.daysComplete ?? {}).reduce(
    (acc: number, arr) => acc + ((arr as number[] | undefined)?.length ?? 0),
    0,
  );

  // Quiz scores summary
  const quizScores = course.quizScores ?? {};
  const totalCorrect = Object.values(quizScores).reduce((acc: number, n) => acc + (n ?? 0), 0);
  const totalPossible =
    Object.keys(quizScores).length > 0
      ? Object.keys(quizScores).reduce((acc, k) => {
          const w = COURSE_WEEKS.find((cw) => cw.week === Number(k));
          return acc + (w?.quiz.length ?? 0);
        }, 0)
      : 0;

  if (completeCount === 0 && !course.examScore && totalDaysComplete === 0) {
    return (
      <CourseShell
        courseId="foundations"
        variant="course"
        current="history"
        width="prose"
        header={hero}
      >
        <div className="mt-10">
          <EmptyState
            glyph="open-book"
            title="Nothing here yet"
            action={
              <Link href="/course" className="btn btn-primary">
                Open Foundations <span aria-hidden>→</span>
              </Link>
            }
          >
            You haven&rsquo;t walked any weeks yet. When you do, the dates, scores, and steps will
            appear here.
          </EmptyState>
        </div>
      </CourseShell>
    );
  }

  return (
    <CourseShell
      courseId="foundations"
      variant="course"
      current="history"
      width="prose"
      header={hero}
    >
      {/* Summary */}
      <section
        aria-label="Summary"
        className="surface-night relative mt-10 overflow-hidden rounded-[2rem] border p-6 md:p-8"
      >
        <span aria-hidden className="night-wash" />
        <div className="relative grid grid-cols-2 gap-x-6 gap-y-7 md:grid-cols-4">
          <Stat label="Weeks complete" value={`${completeCount}/${total}`} sub={`${pct}%`} />
          <Stat label="Days walked" value={String(totalDaysComplete)} sub={`of ${total * 7}`} />
          <Stat
            label="Quiz accuracy"
            value={totalPossible > 0 ? `${Math.round((totalCorrect / totalPossible) * 100)}%` : "—"}
            sub={totalPossible > 0 ? `${totalCorrect} / ${totalPossible}` : "no quizzes yet"}
          />
          <Stat
            label="Final exam"
            value={course.examScore != null ? `${course.examScore}/${EXAM_QUESTION_COUNT}` : "—"}
            sub={course.passed ? "Passed ✓" : course.examScore != null ? "Not yet" : "not taken"}
          />
        </div>
      </section>

      {/* Per-week timeline */}
      <section className="mt-14">
        <div className="eyebrow">Week by week</div>
        <h2 className="mt-2 font-serif text-3xl leading-tight text-ink-900 md:text-4xl">
          The road so far
        </h2>
        <p className="mt-2 text-sm text-ink-500">
          Open a week to see which of its seven days you marked.
        </p>
        <ol className="mt-6 space-y-2.5">
          {COURSE_WEEKS.map((w) => {
            const isDone = done.has(w.week);
            const completedAt = course.weekCompletedAt?.[w.week];
            const score = course.quizScores?.[w.week];
            const days = course.daysComplete?.[w.week] ?? [];
            const dayCount = days.length;
            const touched = isDone || score != null || dayCount > 0;

            return (
              <li key={w.week}>
                <details
                  className={[
                    "group rounded-2xl border transition-colors",
                    isDone
                      ? "border-flame-300 bg-flame-50/50"
                      : touched
                        ? "border-ink-300 bg-card"
                        : "border-ink-200 bg-card-subtle",
                  ].join(" ")}
                >
                  <summary className="flex min-h-[3.5rem] cursor-pointer list-none items-start gap-4 p-4 md:p-5 [&::-webkit-details-marker]:hidden">
                    <span
                      className={[
                        "tabular grid h-10 w-10 shrink-0 place-items-center rounded-xl border font-serif text-lg",
                        isDone
                          ? "border-flame-600 bg-flame-600 text-[rgb(var(--on-flame))]"
                          : touched
                            ? "border-flame-300 bg-flame-50 text-flame-700"
                            : "border-ink-200 bg-card text-ink-500",
                      ].join(" ")}
                    >
                      {w.week}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <span className="font-serif text-lg leading-snug text-ink-900">
                          {w.title}
                          {isDone && (
                            <span className="chip chip-flame ms-2 !px-2 !py-0.5 align-middle font-sans text-[10px] uppercase tracking-wider">
                              Complete
                            </span>
                          )}
                        </span>
                        {completedAt && (
                          <span className="text-xs text-ink-500">
                            {fmtDate(completedAt)} · {fmtRelative(completedAt)}
                          </span>
                        )}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-600">
                        {score != null && (
                          <span>
                            Quiz:{" "}
                            <strong className="tabular font-medium text-ink-900">
                              {score}/{w.quiz.length}
                            </strong>
                          </span>
                        )}
                        {dayCount > 0 && (
                          <span>
                            Days:{" "}
                            <strong className="tabular font-medium text-ink-900">
                              {dayCount}/7
                            </strong>
                          </span>
                        )}
                        {!touched && <span className="italic text-ink-500">Not yet started</span>}
                      </span>
                    </span>
                    <svg
                      aria-hidden
                      viewBox="0 0 24 24"
                      width="18"
                      height="18"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="mt-2.5 shrink-0 text-ink-400 transition-transform duration-200 group-open:rotate-180"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </summary>
                  <div className="border-t border-ink-200/70 px-4 pb-4 pt-4 md:px-5 md:pb-5">
                    <ul
                      className="flex flex-wrap gap-1.5"
                      aria-label={`Days marked in week ${w.week}`}
                    >
                      {w.days.map((d) => {
                        const on = days.includes(d.day);
                        return (
                          <li
                            key={d.day}
                            className={[
                              "rounded-full border px-3 py-1.5 text-xs",
                              on
                                ? "border-flame-300 bg-flame-50 text-flame-700"
                                : "border-ink-200 text-ink-500",
                            ].join(" ")}
                          >
                            <span aria-hidden>{on ? "✓ " : ""}</span>
                            Day {d.day} · {d.label}
                            <span className="sr-only">
                              {on ? ", marked done" : ", not marked"}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                    <Link
                      href={`/course/week/${w.week}`}
                      className="btn btn-outline btn-sm mt-4 !px-4 !py-2.5"
                    >
                      Open Week {w.week} <span aria-hidden>→</span>
                    </Link>
                  </div>
                </details>
              </li>
            );
          })}
        </ol>
      </section>

      {course.passed && (
        <Link
          href="/course/certificate"
          className="card card-hover group mt-6 flex items-center justify-between gap-4 border-flame-300 p-5 md:p-6"
        >
          <span>
            <span className="eyebrow block">Certified · {fmtDate(course.certifiedAt)}</span>
            <span className="mt-1 block font-serif text-xl text-ink-900">
              Your certificate is ready.
            </span>
          </span>
          <span
            aria-hidden
            className="text-ink-300 transition-all duration-300 group-hover:translate-x-1 group-hover:text-flame-600"
          >
            →
          </span>
        </Link>
      )}
    </CourseShell>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="min-w-0">
      <div className="tabular font-serif text-3xl leading-none text-white md:text-4xl">{value}</div>
      <div className="mt-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
        {label}
      </div>
      <div className="mt-1 text-xs text-white/70">{sub}</div>
    </div>
  );
}
