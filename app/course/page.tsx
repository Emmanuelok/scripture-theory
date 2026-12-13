import CourseHome from "@/components/CourseHome";
import { COURSE_TITLE } from "@/data/course";

export const metadata = {
  title: `${COURSE_TITLE} — Scripture Theory`,
  description: `${COURSE_TITLE}: a twelve-week course for new believers (and anyone returning to Christ). Weekly readings, reflection, practice, and a quiz. Final exam and a printable certificate when you finish.`,
};

export default function CoursePage() {
  return <CourseHome />;
}
