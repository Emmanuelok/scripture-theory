import { COURSE_WEEKS, COURSE_TITLE, COURSE_SUBTITLE, type CourseWeek } from "@/data/course";
import { STORY_WEEKS, STORY_TITLE, STORY_SUBTITLE } from "@/data/storyOfGod";
import { DISCIPLINES_WEEKS, DISCIPLINES_TITLE, DISCIPLINES_SUBTITLE } from "@/data/disciplines";
import { SERMON_WEEKS, SERMON_TITLE, SERMON_SUBTITLE } from "@/data/sermon";
import { MAKING_WEEKS, MAKING_TITLE, MAKING_SUBTITLE } from "@/data/makingDisciples";
import { KNOWING_WEEKS, KNOWING_TITLE, KNOWING_SUBTITLE } from "@/data/knowingGod";

/* ──────────────────────────────────────────────────────────────────
   Growth Tract — the path of courses the platform offers, each
   building on the last. Completion of an earlier course is the
   prerequisite for the next.

   Course 1: Foundations of the Faith (12 weeks)
   Course 2: The Story of God (12 weeks)
   Course 3+: Planned. The tract is meant to keep growing.
────────────────────────────────────────────────────────────────── */

export type CourseId = "foundations" | "story-of-god" | "disciplines" | "sermon" | "making" | "knowing";

export type TrackCourse = {
  id: CourseId;
  /** URL slug for the course (kept stable; Foundations also lives at /course/* for backward compat). */
  slug: string;
  title: string;
  subtitle: string;
  /** One-paragraph summary for the track listing. */
  tagline: string;
  /** Prerequisite course ids that must be passed first. Empty = no prereq. */
  prerequisites: CourseId[];
  /** Total weeks in the course. */
  weeks: number;
  /** Underlying course data — used by /track/[id]/week/[n] routes. */
  data: CourseWeek[];
  /** Path to the course's primary entry page. */
  href: string;
  /** Lightweight aesthetic accent for the track view. */
  accent: "flame" | "blue" | "emerald" | "violet" | "amber" | "rose";
  /** Whether the course is currently shippable or in development. */
  status: "live" | "coming-soon";
};

export const TRACK: TrackCourse[] = [
  {
    id: "foundations",
    slug: "foundations",
    title: COURSE_TITLE,
    subtitle: COURSE_SUBTITLE,
    tagline:
      "Twelve weeks on the doctrine every Christian life stands on: who God is, who Jesus is, what the Spirit is doing, what the Church is, and what salvation is. The course is for new believers and for any believer who wants to go back over the basics.",
    prerequisites: [],
    weeks: COURSE_WEEKS.length,
    data: COURSE_WEEKS,
    href: "/course",
    accent: "flame",
    status: "live",
  },
  {
    id: "story-of-god",
    slug: "story-of-god",
    title: STORY_TITLE,
    subtitle: STORY_SUBTITLE,
    tagline:
      "The Bible read as one Story, from Creation and the Fall through Israel, Christ, and the Church to the New Creation. Over twelve weeks you trace that larger story, so that every passage you read finds its place and you find your own place in it too.",
    prerequisites: ["foundations"],
    weeks: STORY_WEEKS.length,
    data: STORY_WEEKS,
    href: "/track/story-of-god",
    accent: "blue",
    status: "live",
  },
  {
    id: "disciplines",
    slug: "disciplines",
    title: DISCIPLINES_TITLE,
    subtitle: DISCIPLINES_SUBTITLE,
    tagline:
      "Now that you know who God is and where the Story is going, you learn how to live in the chapter you're in. The course spends twelve weeks on the historic disciplines: prayer, study, fasting, solitude, simplicity, service, submission, confession, Sabbath, worship, guidance, and celebration. Each week takes you into the practice tool that's already built into Scripture Theory.",
    prerequisites: ["foundations", "story-of-god"],
    weeks: DISCIPLINES_WEEKS.length,
    data: DISCIPLINES_WEEKS,
    href: "/track/disciplines",
    accent: "emerald",
    status: "live",
  },
  {
    id: "sermon",
    slug: "sermon",
    title: SERMON_TITLE,
    subtitle: SERMON_SUBTITLE,
    tagline:
      "A slow walk through Matthew 5–7, Jesus's longest recorded sermon and the most demanding ethical teaching in human history. It covers the Beatitudes, the antitheses, the Lord's Prayer, the warning about treasures and anxiety, the command to love your enemies, the narrow gate, and the two builders. Here the disciplines you have been walking in are cut deeper by the Teacher Himself.",
    prerequisites: ["foundations", "story-of-god", "disciplines"],
    weeks: SERMON_WEEKS.length,
    data: SERMON_WEEKS,
    href: "/track/sermon",
    accent: "violet",
    status: "live",
  },
  {
    id: "making",
    slug: "making",
    title: MAKING_TITLE,
    subtitle: MAKING_SUBTITLE,
    tagline:
      "After forty-eight weeks of being formed yourself, you learn to form others. These twelve weeks put the Great Commission into practice: your story, the gospel in plain words, praying for the lost, friendship before evangelism, listening, invitation, the first thirty days, into the Body, reproducing reproducers, the hard cases, and your part in the global mission. It is 2 Timothy 2:2 made concrete.",
    prerequisites: ["foundations", "story-of-god", "disciplines", "sermon"],
    weeks: MAKING_WEEKS.length,
    data: MAKING_WEEKS,
    href: "/track/making",
    accent: "amber",
    status: "live",
  },
  {
    id: "knowing",
    slug: "knowing",
    title: KNOWING_TITLE,
    subtitle: KNOWING_SUBTITLE,
    tagline:
      "Having been formed inwardly and turned outward, you return to the deepest question: who is the God you know? The course spends twelve unhurried weeks on His revealed character (holy, love, sovereign, wise, merciful, just, unchanging, faithful, present, knowing, good, glorious). It is a course to walk for a lifetime.",
    prerequisites: ["foundations", "story-of-god", "disciplines", "sermon", "making"],
    weeks: KNOWING_WEEKS.length,
    data: KNOWING_WEEKS,
    href: "/track/knowing",
    accent: "rose",
    status: "live",
  },
];

export function findCourse(id: string): TrackCourse | undefined {
  return TRACK.find((c) => c.id === id || c.slug === id);
}

export function nextCourseAfter(id: CourseId): TrackCourse | null {
  const idx = TRACK.findIndex((c) => c.id === id);
  if (idx === -1 || idx === TRACK.length - 1) return null;
  return TRACK[idx + 1];
}

/**
 * True if all prerequisites for a course are passed in the believer's profile.
 * For now, only Foundations has tracked completion (`profile.course.passed`).
 * Future courses will share the same per-course progress shape.
 */
export function meetsPrerequisites(
  course: TrackCourse,
  passedCourses: CourseId[]
): boolean {
  return course.prerequisites.every((p) => passedCourses.includes(p));
}
