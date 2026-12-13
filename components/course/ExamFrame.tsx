"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { EXAM_PASS_PERCENT, type ExamQuestion } from "@/data/course";
import type { CourseId } from "@/data/courseTrack";
import { PageHero } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import CourseShell from "@/components/course/CourseShell";
import { QuizReview, QuizRunner } from "@/components/course/Quiz";
import { courseContext, type CourseVariant } from "@/components/course/courseMeta";
import { jumpToSection } from "@/components/grow/useScrollSpy";

export type ExamPhase = "intro" | "taking" | "results";

/**
 * ExamFrame — how a final exam looks, for Foundations and every track
 * course. The caller builds the exam, marks it and stores the result.
 */
export default function ExamFrame({
  courseId,
  variant,
  mounted,
  exam,
  phase,
  answers,
  onAnswer,
  onStart,
  onSubmit,
  onLeave,
  submitted,
  allWeeksDone,
  weeksDone,
  bestScore,
  everPassed,
  hero,
}: {
  courseId: CourseId;
  variant?: CourseVariant;
  mounted: boolean;
  exam: ExamQuestion[];
  phase: ExamPhase;
  answers: (number | null)[];
  onAnswer: (question: number, option: number) => void;
  onStart: () => void;
  onSubmit: () => void;
  /** Step out of an exam in progress, back to its front page. */
  onLeave: () => void;
  /** The attempt just marked on this visit, if any. */
  submitted: { correct: number; passed: boolean } | null;
  allWeeksDone: boolean;
  weeksDone: number;
  bestScore: number | undefined;
  everPassed: boolean;
  hero: {
    eyebrow: string;
    title: ReactNode;
    titleAccent?: ReactNode;
    intro: ReactNode;
    scripture?: string;
    scriptureRef?: string;
  };
}) {
  const ctx = courseContext(courseId, variant);
  const questions = useMemo(() => exam.map((q) => ({ ...q, tag: `Week ${q.week}` })), [exam]);
  if (!ctx) return null;
  const { course, base } = ctx;
  const total = exam.length;
  const needed = Math.ceil((EXAM_PASS_PERCENT / 100) * total);

  const top = () => window.setTimeout(() => jumpToSection("exam-top"), 0);

  const header =
    phase === "intro" || !mounted ? (
      <div id="exam-top" className="scroll-mt-24">
        <PageHero {...hero} />
      </div>
    ) : (
      <div id="exam-top" className="scroll-mt-24">
        <div className="eyebrow flex items-center gap-2.5">
          <span aria-hidden className="h-px w-7 bg-flame-500/70" />
          {course.title}
        </div>
        <h1 className="mt-2 text-balance font-serif text-2xl leading-tight tracking-tight text-ink-900 md:mt-3 md:text-4xl">
          Final exam {phase === "results" && <span className="text-ink-500">· your result</span>}
        </h1>
      </div>
    );

  let body: ReactNode;
  if (!mounted) {
    body = (
      <div className="card-subtle mt-10 p-8" aria-busy="true" aria-label="Loading the exam">
        <div className="skeleton h-4 w-32 rounded" />
        <div className="skeleton mt-4 h-8 w-3/4 rounded-lg" />
        <div className="skeleton mt-4 h-4 w-full rounded" />
      </div>
    );
  } else if (!allWeeksDone && phase === "intro") {
    body = (
      <div className="card mt-10 flex flex-col gap-5 p-6 sm:flex-row sm:items-start md:p-8">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ink-100 text-ink-500">
          <Glyph id="path" size={28} strokeWidth={1.5} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="eyebrow">Not yet</div>
          <h2 className="mt-1 font-serif text-2xl leading-snug text-ink-900">
            Walk all {course.weeks === 12 ? "twelve" : course.weeks} weeks first.
          </h2>
          <p className="mt-2 leading-relaxed text-ink-700">
            The exam draws two questions from every week. It opens once you have walked every week
            and passed each weekly quiz.
          </p>
          <div
            className="mt-5 h-1.5 overflow-hidden rounded-full bg-ink-100"
            role="progressbar"
            aria-label="Weeks completed"
            aria-valuemin={0}
            aria-valuemax={course.weeks}
            aria-valuenow={weeksDone}
          >
            <div
              className="h-full rounded-full bg-flame-500"
              style={{ width: `${(weeksDone / course.weeks) * 100}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-ink-500">
            You&rsquo;ve completed {weeksDone} of {course.weeks} weeks.
          </p>
          <Link href={base} className="btn btn-primary mt-5">
            Back to the course <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    );
  } else if (phase === "intro") {
    body = (
      <div className="surface-night relative mt-10 overflow-hidden rounded-[2rem] border p-6 md:p-10">
        <span aria-hidden className="night-wash" />
        <div className="relative">
          <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
            Ready when you are
          </div>
          <h2 className="mt-2 font-serif text-3xl leading-tight text-white md:text-4xl">
            {total} questions, with a pass mark of {EXAM_PASS_PERCENT}%
          </h2>
          <p className="mt-3 max-w-xl leading-relaxed text-white/75">
            Read each question carefully; there is no time limit. You can retake the exam as many
            times as you need, and the certificate is the same on the first attempt as on the tenth.
          </p>
          <ul className="mt-5 grid gap-2 text-sm text-white/70 sm:grid-cols-3">
            <li className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3">
              One question at a time
            </li>
            <li className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3">
              Review every answer before you submit
            </li>
            <li className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3">
              Stay on this page until you finish
            </li>
          </ul>
          {bestScore != null && (
            <p className="tabular mt-5 text-sm text-[rgb(var(--gold-bright))]">
              Best score so far: {bestScore}/{total}
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              onStart();
              top();
            }}
            className="btn btn-primary btn-lg mt-6"
          >
            Begin the exam <span aria-hidden>→</span>
          </button>
        </div>
      </div>
    );
  } else if (phase === "taking") {
    body = (
      <div className="mt-5 md:mt-8">
        <QuizRunner
          eyebrow="Final exam"
          note={`You need ${EXAM_PASS_PERCENT}% (${needed} of ${total}) to pass. Your answers are kept only while this page stays open.`}
          questions={questions}
          answers={answers}
          onAnswer={onAnswer}
          onSubmit={onSubmit}
          onExit={() => {
            onLeave();
            top();
          }}
          exitLabel="Leave the exam"
          submitLabel="Submit final exam"
        />
      </div>
    );
  } else {
    const lastCorrect = submitted?.correct ?? bestScore ?? 0;
    const pct = total > 0 ? Math.round((lastCorrect / total) * 100) : 0;
    body = (
      <div className="mt-5 md:mt-8">
        <div
          className="surface-night relative overflow-hidden rounded-[2rem] border p-6 md:p-10"
          role="status"
        >
          <span aria-hidden className="night-wash" />
          <div className="relative">
            <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
              {everPassed ? "Certified" : "Not passed yet, but keep going"}
            </div>
            <h2 className="tabular mt-2 font-serif text-4xl leading-tight text-white md:text-5xl">
              {lastCorrect}/{total} · {pct}%
            </h2>
            <p className="mt-3 max-w-xl leading-relaxed text-white/75">
              {everPassed
                ? `You passed the ${course.title} exam at the ${EXAM_PASS_PERCENT}% threshold. Your certificate is ready.`
                : `To pass you need ${EXAM_PASS_PERCENT}%, which is at least ${needed} of ${total}. Review the questions you missed, then try again.`}
            </p>
            <div className="no-print mt-6 flex flex-wrap gap-2">
              {everPassed && (
                <Link href={`${base}/certificate`} className="btn btn-primary">
                  Open your certificate <span aria-hidden>→</span>
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  onStart();
                  top();
                }}
                className={everPassed ? "btn btn-night" : "btn btn-primary"}
              >
                {everPassed ? "Take it again" : "Retake the exam"}
              </button>
              <Link href={base} className="btn btn-night">
                Back to the course
              </Link>
            </div>
          </div>
        </div>

        {/* The question-by-question review exists only for an attempt made on this visit. */}
        {submitted && (
          <div className="mt-10">
            <QuizReview questions={questions} answers={answers} />
          </div>
        )}
      </div>
    );
  }

  return (
    <CourseShell
      courseId={courseId}
      variant={variant}
      current="exam"
      width="narrow"
      header={header}
    >
      {body}
    </CourseShell>
  );
}
