import CourseHome from "@/components/CourseHome";
import { COURSE_TITLE } from "@/data/course";

export const metadata = {
  title: `${COURSE_TITLE} — Scripture Theory`,
  description: `${COURSE_TITLE} is a twelve-week course for new believers (and anyone returning to Christ). Each week has readings, reflection, a practice, and a quiz, and when you finish there is a final exam and a printable certificate.`,
};

export default function CoursePage() {
  return <CourseHome />;
}
