import CourseExamView from "@/components/CourseExamView";
import { EXAM_PASS_PERCENT, EXAM_QUESTION_COUNT } from "@/data/course";

export const metadata = {
  title: "Final exam — Foundations of the Faith — Scripture Theory",
  description: `${EXAM_QUESTION_COUNT}-question final exam for Foundations of the Faith. Pass at ${EXAM_PASS_PERCENT}% for the Scripture Theory certificate.`,
};

export default function CourseExamPage() {
  return <CourseExamView />;
}
