"use client";

import type { CourseId } from "@/data/courseTrack";
import Workbook from "@/components/course/Workbook";

export default function TrackWorkbook({ courseId }: { courseId: CourseId }) {
  return <Workbook courseId={courseId} variant="track" />;
}
