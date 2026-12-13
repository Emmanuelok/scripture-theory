"use client";

import { useEffect, useMemo, useState } from "react";
import { useProfile, type CourseProgress } from "@/lib/profile";
import {
  buildFinalExamFor,
  EXAM_PASS_PERCENT,
  EXAM_QUESTION_COUNT,
  passed as passedFn,
  type ExamQuestion,
} from "@/data/course";
import { findCourse, type CourseId } from "@/data/courseTrack";
import ExamFrame from "@/components/course/ExamFrame";

export default function TrackExamView({ courseId }: { courseId: CourseId }) {
  const course = findCourse(courseId);
  const { profile, update, mounted } = useProfile();
  const cp: CourseProgress = profile.courses?.[courseId] ?? {};

  const exam: ExamQuestion[] = useMemo(
    () => (course ? buildFinalExamFor(course.data) : []),
    [course],
  );
  const allWeeksDone = course ? (cp.weeksComplete ?? []).length === course.weeks : false;

  const [phase, setPhase] = useState<"intro" | "taking" | "results">("intro");
  const [answers, setAnswers] = useState<(number | null)[]>(Array(exam.length).fill(null));
  const [submitted, setSubmitted] = useState<{ correct: number; passed: boolean } | null>(null);

  useEffect(() => {
    if (!mounted) return;
    if (cp.passed) setPhase("results");
  }, [mounted, cp.passed]);

  function start() {
    setAnswers(Array(exam.length).fill(null));
    setPhase("taking");
  }

  function submit() {
    const correct = answers.reduce(
      (acc: number, a, i) => acc + (a === exam[i].correctIndex ? 1 : 0),
      0,
    );
    const pass = passedFn(correct, exam.length);
    const bestScore = Math.max(cp.examScore ?? 0, correct);
    const nextCp: CourseProgress = {
      ...cp,
      examScore: bestScore,
      passed: cp.passed || pass,
    };
    if (pass && !cp.certifiedAt) nextCp.certifiedAt = new Date().toISOString();
    update({ courses: { ...(profile.courses ?? {}), [courseId]: nextCp } });
    setSubmitted({ correct, passed: pass });
    setPhase("results");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!course) return null;

  return (
    <ExamFrame
      courseId={courseId}
      variant="track"
      mounted={mounted}
      exam={exam}
      phase={phase}
      answers={answers}
      onAnswer={(i, oi) => setAnswers((prev) => prev.map((p, ix) => (ix === i ? oi : p)))}
      onStart={start}
      onSubmit={submit}
      onLeave={() => setPhase("intro")}
      submitted={submitted}
      allWeeksDone={allWeeksDone}
      weeksDone={(cp.weeksComplete ?? []).length}
      bestScore={cp.examScore}
      everPassed={!!(cp.passed || submitted?.passed)}
      hero={{
        eyebrow: "Final exam",
        title: course.title,
        titleAccent: "final exam",
        intro: `There are ${exam.length} questions, and you need ${EXAM_PASS_PERCENT}% to pass. There is no time limit, and you can retake it as often as you like.`,
      }}
    />
  );
}
