import CourseBegin from "@/components/CourseBegin";
import { COURSE_TITLE } from "@/data/course";

export const metadata = {
  title: `Begin — ${COURSE_TITLE} — Scripture Theory`,
  description:
    "A pastoral start to the twelve-week Foundations of the Faith course. Choose your pace and commit to walking it.",
};

export default function CourseBeginPage() {
  return <CourseBegin />;
}
