"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { useProfile } from "@/lib/profile";
import { EXAM_PASS_PERCENT, EXAM_QUESTION_COUNT, WEEKLY_QUIZ_PASS } from "@/data/course";
import { nextCourseAfter, type CourseId } from "@/data/courseTrack";
import { PageHero } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import { Pane } from "@/components/ui/Glass";
import { hang } from "@/lib/pictures";
import { EmptyState, LinkCard, NightPanel, Section } from "@/components/ui/kit";
import CourseShell from "@/components/course/CourseShell";
import {
  COURSE_GLYPH,
  courseContext,
  readProgress,
  weekHref,
  weekState,
  type CourseVariant,
} from "@/components/course/courseMeta";

type Filter = "all" | "open" | "done";

/**
 * CourseOverview — a course's front page: what it is, where this device is
 * in it, the one next thing to do, and every week at a glance.
 */
export default function CourseOverview({
  courseId,
  variant,
  eyebrow,
  title,
  titleAccent,
  intro,
  scripture,
  scriptureRef,
  beginHref,
  refreshHref,
  footnote,
}: {
  courseId: CourseId;
  variant?: CourseVariant;
  eyebrow: string;
  title: ReactNode;
  titleAccent?: ReactNode;
  intro: ReactNode;
  scripture?: string;
  scriptureRef?: string;
  /** A "begin here" page for someone who has not started (Foundations has one). */
  beginHref?: string;
  /** Where the yearly "walk it again" nudge sends people to refresh. */
  refreshHref?: string;
  footnote?: ReactNode;
}) {
  const ctx = courseContext(courseId, variant);
  const { profile, mounted } = useProfile();
  const [filter, setFilter] = useState<Filter>("all");
  const [now] = useState(() => Date.now());

  const cp = useMemo(
    () => (ctx && mounted ? readProgress(profile, ctx) : {}),
    [ctx, mounted, profile],
  );

  if (!ctx) return null;
  const { course, base } = ctx;

  const done = new Set((cp.weeksComplete ?? []).filter((n) => n >= 1 && n <= course.weeks));
  const doneCount = done.size;
  const allDone = doneCount === course.weeks;
  const pct = Math.round((doneCount / course.weeks) * 100);
  const next = course.data.find((w) => !done.has(w.week));
  const untouched =
    doneCount === 0 && course.data.every((w) => weekState(cp, w.week) === "fresh") && !cp.passed;
  const perWeek = course.data[0]?.quiz.length ?? 0;
  const following = cp.passed ? nextCourseAfter(courseId) : null;

  // Annual recall — a gentle nudge to walk it again after about a year.
  let recallYears = 0;
  if (cp.passed && cp.certifiedAt) {
    const days = Math.floor((now - new Date(cp.certifiedAt).getTime()) / 86_400_000);
    if (days >= 330) recallYears = Math.max(1, Math.floor(days / 365));
  }

  const primary = allDone
    ? cp.passed
      ? { href: `${base}/certificate`, label: "View your certificate" }
      : { href: `${base}/exam`, label: "Take the final exam" }
    : next
      ? untouched && beginHref
        ? { href: beginHref, label: "Begin here" }
        : { href: weekHref(ctx, next.week), label: `Open Week ${next.week}` }
      : null;

  const glassNames = hang(course.data.map((w) => ({ title: w.title, reference: w.scripture.ref, about: w.tagline })));
  const weekGlass = Object.fromEntries(course.data.map((w, i) => [w.week, glassNames[i]]));
  const weeks = course.data.filter((w) =>
    filter === "all" ? true : filter === "done" ? done.has(w.week) : !done.has(w.week),
  );

  const panel = (
    <NightPanel>
      <div className="text-[13px] font-medium text-[rgb(var(--gold-bright))]">
        {untouched ? "Where to start" : allDone ? "Where you are" : "Your next step"}
      </div>
      {!mounted ? (
        <div className="mt-4 space-y-3" aria-hidden>
          <div className="h-8 w-3/4 rounded-lg bg-white/10" />
          <div className="h-4 w-full rounded bg-white/10" />
          <div className="h-10 w-40 rounded-full bg-white/10" />
        </div>
      ) : (
        <>
          <h2 className="mt-3 text-balance font-serif text-3xl leading-tight text-white">
            {allDone
              ? cp.passed
                ? "You've finished the course and earned the certificate."
                : `You've finished all ${course.weeks === 12 ? "twelve" : course.weeks} weeks. Now take the exam.`
              : next
                ? `Week ${next.week} · ${next.title}`
                : "Begin"}
          </h2>
          {next && !allDone && <p className="mt-2 leading-relaxed text-white/70">{next.tagline}</p>}
          <div className="mt-6">
            <div className="flex items-baseline justify-between text-xs text-white/70">
              <span>On this device</span>
              <span className="tabular text-[rgb(var(--gold-bright))]">
                {doneCount} of {course.weeks} weeks
              </span>
            </div>
            <div
              className="mt-2 h-1.5 overflow-hidden bg-white/10"
              role="progressbar"
              aria-label="Weeks completed"
              aria-valuemin={0}
              aria-valuemax={course.weeks}
              aria-valuenow={doneCount}
            >
              <div
                className="h-full rounded-full bg-[rgb(var(--fl-500))] transition-[width] duration-700 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {primary && (
              <Link href={primary.href} className="btn btn-primary">
                {primary.label} <span aria-hidden>→</span>
              </Link>
            )}
            {untouched && beginHref && next && (
              <Link href={weekHref(ctx, next.week)} className="btn btn-night">
                Or go straight to Week {next.week}
              </Link>
            )}
            {allDone && cp.passed && (
              <Link href={weekHref(ctx, 1)} className="btn btn-night">
                Walk it again
              </Link>
            )}
          </div>
        </>
      )}
    </NightPanel>
  );

  return (
    <CourseShell
      courseId={courseId}
      variant={variant}
      current="home"
      header={
        <PageHero
          eyebrow={eyebrow}
          title={title}
          titleAccent={titleAccent}
          intro={intro}
          scripture={scripture}
          scriptureRef={scriptureRef}
          aside={panel}
        />
      }
    >
      {recallYears > 0 && (
        <div className="card mt-10 flex flex-col gap-5 border-flame-300 bg-flame-50/60 p-6 sm:flex-row sm:items-center md:p-7">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-card text-flame-700">
            <Glyph id="wreath" size={30} strokeWidth={1.5} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="eyebrow">
              {recallYears === 1 ? "One year ago" : `${recallYears} years ago`} · time to refresh
            </div>
            <h2 className="mt-1 font-serif text-2xl leading-snug text-ink-900">
              You finished {course.title}. Would you like to walk it again?
            </h2>
            <p className="mt-1 max-w-2xl leading-relaxed text-ink-700">
              A second pass deepens what&rsquo;s already there, as you come to the same Christ with
              fresh eyes. Retake the weeks at your own pace, and your certificate stays.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={weekHref(ctx, 1)} className="btn btn-primary">
                Begin again at Week 1 <span aria-hidden>→</span>
              </Link>
              {refreshHref && (
                <Link href={refreshHref} className="btn btn-outline">
                  Refresh the twelve verses
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* What the course asks of you */}
      <div className="card mt-10 grid grid-cols-3 gap-4 p-5 md:gap-8 md:p-8">
        {[
          {
            value: course.weeks,
            label: "Weeks",
            hint: "Anchor scripture · seven days · a long lesson",
          },
          {
            value: perWeek,
            label: "Questions a week",
            hint: `Pass at ${WEEKLY_QUIZ_PASS} of ${perWeek} to complete a week`,
          },
          {
            value: EXAM_QUESTION_COUNT,
            label: "Exam questions",
            hint: `Pass at ${EXAM_PASS_PERCENT}% for the certificate`,
          },
        ].map((st) => (
          <div key={st.label} className="min-w-0">
            <div className="tabular font-serif text-3xl leading-none text-ink-900 md:text-5xl">
              {st.value}
            </div>
            <div className="mt-2 text-[13px] font-medium leading-snug text-ink-500 md:text-[11px] md:tracking-[0.18em]">
              {st.label}
            </div>
            <div className="mt-1 hidden text-xs text-ink-500 sm:block">{st.hint}</div>
          </div>
        ))}
      </div>

      {following && (
        <div className="mt-6">
          <LinkCard
            href={following.href}
            glyph={COURSE_GLYPH[following.id]}
            badge="Next in the growth tract"
            title={following.title}
            desc={following.tagline}
          />
        </div>
      )}

      {/* The weeks */}
      <Section
        id="weeks"
        eyebrow="The road"
        title={`${course.weeks === 12 ? "Twelve" : course.weeks} weeks, one at a time`}
        action={
          <div role="group" aria-label="Which weeks to show" className="no-print flex gap-1.5">
            {(
              [
                { id: "all", label: `All ${course.weeks}` },
                { id: "open", label: `To walk · ${course.weeks - doneCount}` },
                { id: "done", label: `Completed · ${doneCount}` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={`chip min-h-[2.5rem] !px-3.5 !text-[13px] ${filter === f.id ? "chip-active" : ""}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      >
        {weeks.length === 0 ? (
          <EmptyState
            glyph={filter === "done" ? "path" : "wreath"}
            title={filter === "done" ? "No weeks completed yet" : "You've walked every week"}
            action={
              <button type="button" onClick={() => setFilter("all")} className="btn btn-outline">
                Show all weeks
              </button>
            }
          >
            {filter === "done"
              ? "A week is complete once you pass its quiz. Begin with the first one; there is no hurry."
              : "Nothing left to walk here. The final exam and the certificate are waiting."}
          </EmptyState>
        ) : (
          <ol className="space-y-3">
            {weeks.map((w) => {
              const state = weekState(cp, w.week);
              const isNext = !!next && next.week === w.week && !allDone;
              const score = cp.quizScores?.[w.week];
              const days = cp.daysComplete?.[w.week]?.length ?? 0;
              return (
                <li key={w.week}>
                  <Link
                    href={weekHref(ctx, w.week)}
                    className={[
                      "card card-hover group flex items-stretch gap-4 pr-4 md:gap-6 md:pr-6",
                      isNext ? "border-flame-500" : "",
                    ].join(" ")}
                  >
                    <span className="relative w-24 shrink-0 self-stretch md:w-48">
                      <Pane name={weekGlass[w.week]} className="h-full min-h-[9rem]" />
                      <span
                        className={[
                          "tabular absolute left-0 top-0 grid h-11 min-w-[2.75rem] place-items-center px-2 font-display text-xl md:h-14 md:min-w-[3.5rem] md:text-3xl",
                          state === "done" || isNext ? "bg-[rgb(var(--gold))] text-[rgb(28_23_20)]" : "bg-[rgb(13_11_10)] text-white",
                        ].join(" ")}
                      >
                        {w.week}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1 py-4 md:py-6">
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="font-display text-2xl leading-tight text-ink-900 md:text-3xl">
                          {w.title}
                        </span>
                        {state === "done" ? (
                          <span className="chip chip-flame !px-2.5 !py-0.5 text-[13px]">
                            <span aria-hidden>✓</span> Completed
                            {score != null ? ` · ${score}/${w.quiz.length}` : ""}
                          </span>
                        ) : isNext ? (
                          <span className="chip chip-active !px-2.5 !py-0.5 text-[13px]">
                            Up next
                          </span>
                        ) : state === "started" ? (
                          <span className="chip !px-2.5 !py-0.5 text-[13px]">
                            Started{days > 0 ? ` · ${days} of 7 days` : ""}
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-1 block italic leading-relaxed text-ink-700">
                        {w.tagline}
                      </span>
                      <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-500">
                        <span className="text-flame-700">{w.scripture.ref}</span>
                        {w.readingMinutes ? (
                          <>
                            <span aria-hidden>·</span>
                            <span>≈ {w.readingMinutes} min full read</span>
                          </>
                        ) : null}
                        <span aria-hidden>·</span>
                        <span>7 daily steps</span>
                        <span aria-hidden>·</span>
                        <span>{w.quiz.length}-question quiz</span>
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className="hidden self-center text-xl text-ink-500 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-flame-700 md:block"
                    >
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </Section>

      {/* Final exam & certificate */}
      <div
        className={`mt-6 flex flex-col gap-5 p-6 sm:flex-row sm:items-center md:p-7 ${
          allDone ? "card border-flame-500" : "card-subtle"
        }`}
      >
        <span
          className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${
            allDone ? "bg-flame-50 text-flame-700" : "bg-ink-100 text-ink-500"
          }`}
        >
          <Glyph id="wreath" size={30} strokeWidth={1.5} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="eyebrow">Final exam &amp; certificate</div>
          <h2 className="mt-1 font-serif text-2xl leading-snug text-ink-900">
            {cp.passed
              ? "You passed, and your certificate is ready."
              : allDone
                ? "You've finished the weeks, so the exam is ready."
                : `The exam opens when you complete all ${course.weeks === 12 ? "twelve" : course.weeks} weeks.`}
          </h2>
          <p className="mt-1 max-w-2xl leading-relaxed text-ink-700">
            The exam has {EXAM_QUESTION_COUNT} questions from across the course. Pass at{" "}
            {EXAM_PASS_PERCENT}% to earn a ScriptureID certificate with your name on it. You
            can retake the exam as many times as you like.
          </p>
          {(allDone || cp.passed) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {cp.passed && (
                <Link href={`${base}/certificate`} className="btn btn-primary">
                  Open your certificate <span aria-hidden>→</span>
                </Link>
              )}
              <Link
                href={`${base}/exam`}
                className={cp.passed ? "btn btn-outline" : "btn btn-primary"}
              >
                {cp.passed ? "Take the exam again" : "Open the exam"}
              </Link>
            </div>
          )}
        </div>
      </div>

      {ctx.variant === "course" && (
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <LinkCard
            href="/cohort"
            glyph="people"
            title="Walk it with others"
            desc="Create a cohort or join one with a code. The group can see which weeks each person has finished."
          />
          <LinkCard
            href="/track"
            glyph="path"
            title="What comes after"
            desc="The growth tract is a series of courses that follow this one, each building on the one before."
          />
        </div>
      )}

      {footnote && (
        <p className="mx-auto mt-12 max-w-2xl text-center text-sm italic leading-relaxed text-ink-500">
          {footnote}
        </p>
      )}
    </CourseShell>
  );
}
