"use client";

import { COURSE_SUBTITLE, COURSE_TITLE, COURSE_WEEKS, EXAM_QUESTION_COUNT } from "@/data/course";
import CourseOverview from "@/components/course/CourseOverview";
import quotations from "@/data/quotes/components-CourseHome.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export default function CourseHome() {
  const words = COURSE_TITLE.split(" ");
  const perWeek = COURSE_WEEKS[0]?.quiz.length ?? 8;
  return (
    <CourseOverview
      courseId="foundations"
      variant="course"
      eyebrow="A twelve-week course"
      title={words.slice(0, -2).join(" ")}
      titleAccent={words.slice(-2).join(" ")}
      intro={`${COURSE_SUBTITLE} Each week has a lesson, readings, reflection questions, a practical step, and a quiz of ${perWeek} questions. Pass the final exam (${EXAM_QUESTION_COUNT} questions across the twelve weeks) and you can print a Scripture Theory certificate. It costs nothing, and there are no streaks and no shame.`}
      scripture={bible("Philippians 1:6 | ^He who … Christ Jesus")}
      scriptureRef="Philippians 1:6"
      beginHref="/course/begin"
      refreshHref="/course/memory"
      footnote={
        <>
          Doctrine is held ecumenically where Christians have legitimately differed for centuries
          (baptism mode, communion theology, charismata, church order). Where Scripture is clear —
          the gospel, the Trinity, the resurrection, Scripture&rsquo;s authority, salvation by grace
          through faith — so are we.
        </>
      }
    />
  );
}
