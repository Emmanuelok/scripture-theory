"use client";

import { useEffect, useMemo, useState } from "react";
import { useProfile } from "@/lib/profile";
import { WEEKLY_QUIZ_PASS, type CourseWeek } from "@/data/course";
import { useRecordActivity } from "@/lib/lastActivity";
import { getActiveCohortId, publishWeekComplete } from "@/lib/cohorts";
import WeekFrame from "@/components/course/WeekFrame";

type Phase = "read" | "quiz" | "results";

export default function CourseWeekView({ week }: { week: CourseWeek }) {
  const { profile, update, mounted } = useProfile();
  const course = profile.course ?? {};
  const previouslyDone = (course.weeksComplete ?? []).includes(week.week);
  const previousBest = course.quizScores?.[week.week] ?? 0;

  const [phase, setPhase] = useState<Phase>(previouslyDone ? "results" : "read");
  const [answers, setAnswers] = useState<(number | null)[]>(Array(week.quiz.length).fill(null));
  const [submittedScore, setSubmittedScore] = useState<number>(previousBest);

  // Per-day completion (persisted in profile)
  const daysDone = useMemo(
    () => new Set(course.daysComplete?.[week.week] ?? []),
    [course.daysComplete, week.week],
  );

  // Track this view as the last activity, so /me can offer resume
  useRecordActivity(
    mounted
      ? {
          type: "course-week",
          href: `/course/week/${week.week}`,
          label: `Foundations · Week ${week.week}`,
          sublabel: week.title,
        }
      : null,
    [mounted, week.week],
  );

  useEffect(() => {
    if (!mounted) return;
    setPhase(previouslyDone ? "results" : "read");
    // Restore any saved draft for this week
    const draft = course.quizDrafts?.[week.week];
    if (draft && draft.length === week.quiz.length) {
      setAnswers([...draft]);
    } else {
      setAnswers(Array(week.quiz.length).fill(null));
    }
    setSubmittedScore(previousBest);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [week.week, mounted]);

  // Save quiz draft whenever the answers array changes while taking the quiz
  useEffect(() => {
    if (!mounted) return;
    if (phase !== "quiz") return;
    // Only persist if any answer is set, to avoid empty noise
    const hasAny = answers.some((a) => a !== null);
    if (!hasAny) return;
    const nextDrafts = { ...(course.quizDrafts ?? {}), [week.week]: [...answers] };
    update({ course: { ...course, quizDrafts: nextDrafts } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, phase]);

  function toggleDay(day: number) {
    const set = new Set(course.daysComplete?.[week.week] ?? []);
    if (set.has(day)) set.delete(day);
    else set.add(day);
    const sorted = Array.from(set).sort((a, b) => a - b);
    const next = { ...(course.daysComplete ?? {}), [week.week]: sorted };
    update({ course: { ...course, daysComplete: next } });
  }

  function markDayDone(day: number) {
    const existing = course.daysComplete?.[week.week] ?? [];
    if (existing.includes(day)) return;
    const sorted = Array.from(new Set([...existing, day])).sort((a, b) => a - b);
    const nextMap = { ...(course.daysComplete ?? {}), [week.week]: sorted };
    update({ course: { ...course, daysComplete: nextMap } });
  }

  // Auto-mark-done: when a day's card stays in view ≥ 6s, count it as read.
  // The believer can still uncheck manually. Skip days already done.
  useEffect(() => {
    if (!mounted) return;
    if (phase === "quiz") return;
    if (typeof window === "undefined") return;
    const root = document.getElementById(`week-days-${week.week}`);
    if (!root) return;

    const dwellTimers = new Map<number, ReturnType<typeof setTimeout>>();
    const DWELL_MS = 6000;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const dayAttr = (e.target as HTMLElement).dataset.day;
          if (!dayAttr) continue;
          const day = Number(dayAttr);
          if (e.isIntersecting && e.intersectionRatio >= 0.6) {
            if (dwellTimers.has(day)) continue;
            const t = setTimeout(() => {
              markDayDone(day);
              dwellTimers.delete(day);
            }, DWELL_MS);
            dwellTimers.set(day, t);
          } else {
            const t = dwellTimers.get(day);
            if (t) {
              clearTimeout(t);
              dwellTimers.delete(day);
            }
          }
        }
      },
      { threshold: [0, 0.6, 1] },
    );

    const nodes = root.querySelectorAll<HTMLElement>("[data-day]");
    nodes.forEach((n) => observer.observe(n));

    return () => {
      observer.disconnect();
      dwellTimers.forEach((t) => clearTimeout(t));
      dwellTimers.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, phase, week.week, daysDone.size]);

  const score = useMemo(
    () => answers.reduce((acc: number, a, i) => acc + (a === week.quiz[i].correctIndex ? 1 : 0), 0),
    [answers, week.quiz],
  );

  function submitQuiz() {
    const correct = score;
    const best = Math.max(previousBest, correct);
    const isPass = correct >= WEEKLY_QUIZ_PASS;

    const nextCourse = { ...course };
    nextCourse.quizScores = { ...(course.quizScores ?? {}), [week.week]: best };
    // Clear the draft now that the quiz has been submitted
    const draftsClean = { ...(course.quizDrafts ?? {}) };
    delete draftsClean[week.week];
    nextCourse.quizDrafts = draftsClean;

    if (isPass) {
      const setComplete = new Set(course.weeksComplete ?? []);
      setComplete.add(week.week);
      nextCourse.weeksComplete = Array.from(setComplete).sort((a, b) => a - b);
      nextCourse.weekCompletedAt = {
        ...(course.weekCompletedAt ?? {}),
        [week.week]: course.weekCompletedAt?.[week.week] ?? new Date().toISOString(),
      };
    }
    update({ course: nextCourse });
    setSubmittedScore(best);
    setPhase("results");

    // If a cohort is active, publish the week so the group sees it lit up.
    if (isPass) {
      const cohortId = getActiveCohortId();
      if (cohortId) {
        publishWeekComplete(cohortId, week.week).catch(() => {});
      }
    }

    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function retake() {
    setAnswers(Array(week.quiz.length).fill(null));
    setPhase("quiz");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <WeekFrame
      courseId="foundations"
      variant="course"
      week={week}
      mounted={mounted}
      phase={phase}
      onPhase={setPhase}
      answers={answers}
      onAnswer={(i, oi) => setAnswers((prev) => prev.map((p, ix) => (ix === i ? oi : p)))}
      attemptScore={score}
      bestScore={submittedScore}
      previousBest={previousBest}
      weekDone={previouslyDone}
      daysDone={daysDone}
      onToggleDay={toggleDay}
      onSubmit={submitQuiz}
      onRetake={retake}
      daysRootId={`week-days-${week.week}`}
      autoMarksDays
      audio
      shareHref={`/course/week/${week.week}/share`}
    />
  );
}
