"use client";

import { useEffect, useMemo, useState } from "react";
import { useProfile, type CourseProgress } from "@/lib/profile";
import { findCourse, type CourseId } from "@/data/courseTrack";
import { WEEKLY_QUIZ_PASS, type CourseWeek } from "@/data/course";
import { useRecordActivity } from "@/lib/lastActivity";
import WeekFrame from "@/components/course/WeekFrame";

type Phase = "read" | "quiz" | "results";

export default function TrackWeekView({
  courseId,
  week,
}: {
  courseId: CourseId;
  week: CourseWeek;
}) {
  const course = findCourse(courseId);
  const { profile, update, mounted } = useProfile();
  const cp: CourseProgress = profile.courses?.[courseId] ?? {};
  const previouslyDone = (cp.weeksComplete ?? []).includes(week.week);
  const previousBest = cp.quizScores?.[week.week] ?? 0;

  const [phase, setPhase] = useState<Phase>(previouslyDone ? "results" : "read");
  const [answers, setAnswers] = useState<(number | null)[]>(Array(week.quiz.length).fill(null));
  const [submittedScore, setSubmittedScore] = useState<number>(previousBest);

  const daysDone = useMemo(
    () => new Set(cp.daysComplete?.[week.week] ?? []),
    [cp.daysComplete, week.week],
  );

  useRecordActivity(
    mounted && course
      ? {
          type: "track-week",
          href: `/track/${course.slug}/week/${week.week}`,
          label: `${course.title} · Week ${week.week}`,
          sublabel: week.title,
        }
      : null,
    [mounted, courseId, week.week],
  );

  useEffect(() => {
    if (!mounted) return;
    setPhase(previouslyDone ? "results" : "read");
    const draft = cp.quizDrafts?.[week.week];
    if (draft && draft.length === week.quiz.length) setAnswers([...draft]);
    else setAnswers(Array(week.quiz.length).fill(null));
    setSubmittedScore(previousBest);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [week.week, mounted]);

  function patchCourse(patch: Partial<CourseProgress>) {
    const nextCp = { ...cp, ...patch };
    const nextCourses = { ...(profile.courses ?? {}), [courseId]: nextCp };
    update({ courses: nextCourses });
  }

  function toggleDay(day: number) {
    const set = new Set(cp.daysComplete?.[week.week] ?? []);
    if (set.has(day)) set.delete(day);
    else set.add(day);
    const sorted = Array.from(set).sort((a, b) => a - b);
    patchCourse({
      daysComplete: { ...(cp.daysComplete ?? {}), [week.week]: sorted },
    });
  }

  const score = useMemo(
    () => answers.reduce((acc: number, a, i) => acc + (a === week.quiz[i].correctIndex ? 1 : 0), 0),
    [answers, week.quiz],
  );

  function submitQuiz() {
    const correct = score;
    const best = Math.max(previousBest, correct);
    const isPass = correct >= WEEKLY_QUIZ_PASS;

    const patch: Partial<CourseProgress> = {
      quizScores: { ...(cp.quizScores ?? {}), [week.week]: best },
    };
    const draftsClean = { ...(cp.quizDrafts ?? {}) };
    delete draftsClean[week.week];
    patch.quizDrafts = draftsClean;

    if (isPass) {
      const setComplete = new Set(cp.weeksComplete ?? []);
      setComplete.add(week.week);
      patch.weeksComplete = Array.from(setComplete).sort((a, b) => a - b);
      patch.weekCompletedAt = {
        ...(cp.weekCompletedAt ?? {}),
        [week.week]: cp.weekCompletedAt?.[week.week] ?? new Date().toISOString(),
      };
    }
    patchCourse(patch);
    setSubmittedScore(best);
    setPhase("results");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function retake() {
    setAnswers(Array(week.quiz.length).fill(null));
    setPhase("quiz");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!course) return null;

  return (
    <WeekFrame
      courseId={courseId}
      variant="track"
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
    />
  );
}
