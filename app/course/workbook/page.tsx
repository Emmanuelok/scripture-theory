import { COURSE_TITLE } from "@/data/course";
import Workbook from "@/components/course/Workbook";

export const metadata = {
  title: `${COURSE_TITLE} — Full workbook — Scripture Theory`,
  description:
    "The whole twelve-week Foundations of the Faith course in one document, ready to print or save as a single PDF.",
};

export default function CourseWorkbookPage() {
  return <Workbook courseId="foundations" variant="course" />;
}
