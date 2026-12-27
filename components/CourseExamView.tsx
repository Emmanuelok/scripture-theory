"use client";

import { useEffect, useMemo, useState } from "react";
import { useProfile } from "@/lib/profile";
import {
  buildFinalExam,
  COURSE_WEEKS,
  EXAM_PASS_PERCENT,
  EXAM_QUESTION_COUNT,
  passed as passedFn,
  type ExamQuestion,
} from "@/data/course";
import ExamFrame from "@/components/course/ExamFrame";
import quotations from "@/data/quotes/components-CourseExamView.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export default function CourseExamView() {
  const { profile, update, mounted } = useProfile();
  const course = profile.course ?? {};

  const allWeeksDone = (course.weeksComplete ?? []).length === COURSE_WEEKS.length;

  const exam: ExamQuestion[] = useMemo(() => buildFinalExam(), []);
  const [phase, setPhase] = useState<"intro" | "taking" | "results">("intro");
  const [answers, setAnswers] = useState<(number | null)[]>(Array(exam.length).fill(null));
  const [submitted, setSubmitted] = useState<{ correct: number; passed: boolean } | null>(null);

  useEffect(() => {
    if (!mounted) return;
    if (course.passed) setPhase("results");
  }, [mounted, course.passed]);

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
    const bestScore = Math.max(course.examScore ?? 0, correct);
    update({
      course: {
        ...course,
        examScore: bestScore,
        passed: course.passed || pass,
      },
    });
    setSubmitted({ correct, passed: pass });
    setPhase("results");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <ExamFrame
      courseId="foundations"
      variant="course"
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
      weeksDone={(course.weeksComplete ?? []).length}
      bestScore={course.examScore}
      everPassed={!!(course.passed || submitted?.passed)}
      hero={{
        eyebrow: "Final exam",
        title: "One exam covering",
        titleAccent: "all twelve weeks.",
        intro: `There are ${EXAM_QUESTION_COUNT} questions, drawn from every week of the course. Pass at ${EXAM_PASS_PERCENT}% to earn the certificate, and retake it as many times as you like.`,
        scripture:
          bible("2 Timothy 2:15"),
        scriptureRef: "2 Timothy 2:15",
      }}
    />
  );
}
