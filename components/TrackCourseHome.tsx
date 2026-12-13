"use client";

import { TRACK, findCourse, type CourseId } from "@/data/courseTrack";
import CourseOverview from "@/components/course/CourseOverview";

export default function TrackCourseHome({ courseId }: { courseId: CourseId }) {
  const course = findCourse(courseId);
  if (!course) return null;
  const position = TRACK.findIndex((c) => c.id === course.id) + 1;

  return (
    <CourseOverview
      courseId={courseId}
      variant="track"
      eyebrow={`Course ${position} of ${TRACK.length} · ${course.weeks} weeks`}
      title={course.title}
      intro={
        <>
          <span className="italic">{course.subtitle}</span> {course.tagline}
        </>
      }
    />
  );
}
