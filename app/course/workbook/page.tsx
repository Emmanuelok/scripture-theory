import { COURSE_TITLE } from "@/data/course";
import Workbook from "@/components/course/Workbook";

export const metadata = {
  title: `${COURSE_TITLE} — Full workbook — Scripture Theory`,
  description:
    "The whole twelve-week Foundations of the Faith course, consolidated for printing or saving as a single PDF.",
};

export default function CourseWorkbookPage() {
  return <Workbook courseId="foundations" variant="course" />;
}
