"use client";

import Link from "next/link";
import { useState } from "react";
import { WEEKLY_QUIZ_PASS, type CourseWeek } from "@/data/course";
import type { CourseId } from "@/data/courseTrack";
import { PageHero } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import SaveButton from "@/components/ui/SaveButton";
import CourseShell, { WeekPager } from "@/components/course/CourseShell";
import WeekLesson, { weekSections } from "@/components/course/WeekLesson";
import { QuizReview, QuizRunner } from "@/components/course/Quiz";
import { courseContext, weekHref, type CourseVariant } from "@/components/course/courseMeta";
import { jumpToSection } from "@/components/grow/useScrollSpy";

export type WeekPhase = "read" | "quiz" | "results";

/**
 * WeekFrame — how a week looks, for Foundations and every track course.
 * All progress, scoring and storage stay with the caller; this only decides
 * what is on screen for each phase.
 */
export default function WeekFrame({
  courseId,
  variant,
  week,
  mounted,
  phase,
  onPhase,
  answers,
  onAnswer,
  attemptScore,
  bestScore,
  previousBest,
  weekDone,
  daysDone,
  onToggleDay,
  onSubmit,
  onRetake,
  daysRootId,
  autoMarksDays,
  audio,
  shareHref,
}: {
  courseId: CourseId;
  variant?: CourseVariant;
  week: CourseWeek;
  mounted: boolean;
  phase: WeekPhase;
  onPhase: (p: WeekPhase) => void;
  answers: (number | null)[];
  onAnswer: (question: number, option: number) => void;
  /** Score of the answers currently held (this attempt). */
  attemptScore: number;
  /** Best score on record after the last submit. */
  bestScore: number;
  /** Best score on record before this visit's attempt. */
  previousBest: number;
  weekDone: boolean;
  daysDone: Set<number>;
  onToggleDay: (day: number) => void;
  onSubmit: () => void;
  onRetake: () => void;
  daysRootId?: string;
  autoMarksDays?: boolean;
  audio?: boolean;
  /** Where "Share this week" goes, for courses that have a share page. */
  shareHref?: string;
}) {
  const ctx = courseContext(courseId, variant);
  // The review of a just-submitted attempt can be put away to re-read the lesson.
  const [reviewOpen, setReviewOpen] = useState(true);

  // Each of these swaps most of the page, so start the reader at its top.
  function switchTo(p: WeekPhase) {
    if (p === "quiz") setReviewOpen(true);
    onPhase(p);
    window.setTimeout(() => jumpToSection("week-top"), 0);
  }
  function retake() {
    setReviewOpen(true);
    onRetake();
  }
  function showReview(open: boolean) {
    setReviewOpen(open);
    window.setTimeout(() => jumpToSection("week-top"), 0);
  }

  if (!ctx) return null;
  const { course } = ctx;
  const total = week.quiz.length;
  const next = course.data.find((w) => w.week === week.week + 1);

  // A full set of answers outside the quiz means it was submitted on this visit.
  const justSubmitted = phase === "results" && total > 0 && answers.every((a) => a !== null);
  const showResult = justSubmitted && reviewOpen;
  const showLesson = phase !== "quiz" && !showResult;
  const attemptPassed = attemptScore >= WEEKLY_QUIZ_PASS;
  const hasDraft = phase === "read" && answers.some((a) => a !== null);
  const nextHref = next ? weekHref(ctx, next.week) : `${ctx.base}/exam`;
  const nextLabel = next ? `Next: Week ${next.week}` : "Take the final exam";

  const eyebrow = `Week ${week.week} of ${course.weeks} · ${course.title}${
    week.readingMinutes ? ` · ≈ ${week.readingMinutes} min full read` : ""
  }`;

  const header =
    phase === "quiz" || showResult ? (
      <div id="week-top" className="scroll-mt-24">
        <div className="eyebrow flex items-center gap-2.5">
          <span aria-hidden className="h-px w-7 bg-flame-500/70" />
          Week {week.week} of {course.weeks}
        </div>
        <h1 className="mt-2 text-balance font-serif text-2xl leading-tight tracking-tight text-ink-900 md:mt-3 md:text-4xl">
          {week.title}{" "}
          <span className="text-ink-500">· {showResult ? "your answers" : "quiz"}</span>
        </h1>
      </div>
    ) : (
      <div id="week-top" className="scroll-mt-24">
        <PageHero
          eyebrow={eyebrow}
          title={week.title}
          intro={<span className="italic">{week.tagline}</span>}
          actions={
            <span className="no-print contents">
              {mounted && weekDone && (
                <span className="chip chip-flame min-h-[2.5rem] !px-3.5 !text-[13px]">
                  <span aria-hidden>✓</span> Week complete
                </span>
              )}
              {mounted && !weekDone && daysDone.size > 0 && (
                <span className="chip min-h-[2.5rem] !px-3.5 !text-[13px]">
                  {daysDone.size} of 7 days
                </span>
              )}
              <SaveButton
                variant="pill"
                href={weekHref(ctx, week.week)}
                title={`${course.title} · Week ${week.week}: ${week.title}`}
                section="Grow"
                className="!px-4 !py-2.5"
              />
              <button
                type="button"
                onClick={() => typeof window !== "undefined" && window.print()}
                className="btn btn-ghost btn-sm !px-4 !py-2.5"
                title="Print or save as PDF"
              >
                <Glyph id="download" size={15} strokeWidth={1.8} /> Print this week
              </button>
            </span>
          }
        />
      </div>
    );

  return (
    <CourseShell
      courseId={courseId}
      variant={variant}
      week={week.week}
      header={header}
      toc={showLesson ? weekSections(week) : undefined}
      tocTitle="This week"
      tocFooter={
        <p className="text-xs leading-relaxed text-ink-500">
          <span className="tabular font-medium text-ink-700">{daysDone.size} of 7</span> days
          marked. Progress is kept on this device.
        </p>
      }
    >
      {showLesson && (
        <WeekLesson
          key={week.week}
          week={week}
          courseTitle={course.title}
          daysDone={daysDone}
          onToggleDay={onToggleDay}
          daysRootId={daysRootId}
          autoMarksDays={autoMarksDays}
          audio={audio}
        >
          {weekDone ? (
            <div className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center md:p-7">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-flame-50 text-flame-700">
                <Glyph id="wreath" size={30} strokeWidth={1.5} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="eyebrow">Week complete</div>
                <h2 className="mt-1 font-serif text-2xl leading-snug text-ink-900">
                  Best quiz score: {bestScore}/{total}
                </h2>
                <div className="no-print mt-4 flex flex-wrap gap-2">
                  <Link href={nextHref} className="btn btn-primary">
                    {nextLabel} <span aria-hidden>→</span>
                  </Link>
                  {shareHref && (
                    <Link href={shareHref} className="btn btn-outline">
                      Share this week
                    </Link>
                  )}
                  <button type="button" onClick={retake} className="btn btn-ghost">
                    Retake the quiz
                  </button>
                  {justSubmitted && (
                    <button
                      type="button"
                      onClick={() => showReview(true)}
                      className="btn btn-ghost"
                    >
                      See my last answers
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="surface-night relative overflow-hidden rounded-[2rem] border p-6 md:p-9">
              <span aria-hidden className="night-wash" />
              <div className="relative">
                <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
                  When you have read the week
                </div>
                <h2 className="mt-2 font-serif text-2xl leading-snug text-white md:text-3xl">
                  {total} questions on what you read
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">
                  Pick the best answer to each question. Get {WEEKLY_QUIZ_PASS} of {total} right to complete
                  the week. There is no timer, and you can retake it as often as you like.
                  {previousBest > 0 ? ` Best so far: ${previousBest}/${total}.` : ""}
                </p>
                <div className="no-print mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => switchTo("quiz")}
                    className="btn btn-primary"
                  >
                    {hasDraft ? "Continue the quiz" : `Take the Week ${week.week} quiz`}{" "}
                    <span aria-hidden>→</span>
                  </button>
                  {hasDraft && (
                    <span className="text-xs text-white/70">
                      Your answers so far are saved on this device.
                    </span>
                  )}
                  {justSubmitted && (
                    <button
                      type="button"
                      onClick={() => showReview(true)}
                      className="btn btn-night"
                    >
                      See my last answers
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </WeekLesson>
      )}

      {phase === "quiz" && (
        <div className="mt-5 md:mt-8">
          <QuizRunner
            eyebrow={`Week ${week.week} quiz`}
            note={`Pick the best answer to each question. Get ${WEEKLY_QUIZ_PASS} of ${total} right to complete the week.`}
            questions={week.quiz}
            answers={answers}
            onAnswer={onAnswer}
            onSubmit={onSubmit}
            onExit={() => switchTo("read")}
          />
        </div>
      )}

      {showResult && (
        <div className="mt-5 md:mt-8">
          <div
            className="surface-night relative overflow-hidden rounded-[2rem] border p-6 md:p-10"
            role="status"
          >
            <span aria-hidden className="night-wash" />
            <div className="relative">
              <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
                {attemptPassed ? `Week ${week.week} complete` : "Not quite yet"}
              </div>
              <h2 className="tabular mt-2 font-serif text-4xl leading-tight text-white md:text-5xl">
                {attemptScore} of {total}
              </h2>
              <p className="mt-3 max-w-xl leading-relaxed text-white/75">
                {attemptPassed
                  ? "Well done. Review the answers below, then go on to the next week."
                  : `You need ${WEEKLY_QUIZ_PASS} of ${total} to mark the week complete. Read the lesson again, then retake the quiz.`}
                {bestScore > attemptScore ? ` Your best is still ${bestScore}/${total}.` : ""}
              </p>
              <div className="no-print mt-6 flex flex-wrap gap-2">
                {(attemptPassed || weekDone) && (
                  <Link href={nextHref} className="btn btn-primary">
                    {nextLabel} <span aria-hidden>→</span>
                  </Link>
                )}
                {!attemptPassed && (
                  <button type="button" onClick={retake} className="btn btn-primary">
                    Retake the quiz
                  </button>
                )}
                {attemptPassed && shareHref && (
                  <Link href={shareHref} className="btn btn-night">
                    Share this week
                  </Link>
                )}
                <button type="button" onClick={() => showReview(false)} className="btn btn-night">
                  Back to the lesson
                </button>
              </div>
            </div>
          </div>

          <div className="mt-10">
            <QuizReview questions={week.quiz} answers={answers} />
          </div>
        </div>
      )}

      {phase !== "quiz" && <WeekPager courseId={courseId} variant={variant} week={week.week} />}
    </CourseShell>
  );
}
