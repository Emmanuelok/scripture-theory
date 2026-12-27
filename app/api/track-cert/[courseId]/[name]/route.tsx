import { findCourse } from "@/data/courseTrack";
import quotations from "@/data/quotes/app.json";
import { certificate, cleanFact, cleanName, todayInWords } from "@/lib/card/certificate";
import { COURSE_WINDOW } from "@/lib/pictures";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const runtime = "nodejs";
export const revalidate = 86_400;

export async function GET(req: Request, { params }: { params: Promise<{ courseId: string; name: string }> }) {
  const { courseId, name } = await params;
  const course = findCourse(courseId);
  if (!course) return new Response("Course not found", { status: 404 });
  const q = new URL(req.url).searchParams;
  const score = cleanFact(q.get("score"));
  return certificate({
    glass: COURSE_WINDOW[course.id] ?? "grow",
    lead: "This certifies that",
    name: cleanName(decodeURIComponent(name || "")),
    did: "has faithfully completed the twelve-week course",
    title: course.title,
    facts: [
      ["Completed", cleanFact(q.get("date")) || todayInWords()],
      ...(score ? ([["Final exam", score]] as [string, string][]) : []),
    ],
    quote: { words: nested(bible("Philippians 1:6 | ^He who … Christ Jesus")), ref: "Philippians 1:6" },
  });
}
