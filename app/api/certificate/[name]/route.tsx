import { COURSE_TITLE } from "@/data/course";
import quotations from "@/data/quotes/app.json";
import { certificate, cleanFact, cleanName, todayInWords } from "@/lib/card/certificate";
import { COURSE_WINDOW } from "@/lib/pictures";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const runtime = "nodejs";
export const revalidate = 86_400; // a day

export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const q = new URL(req.url).searchParams;
  const score = cleanFact(q.get("score"));
  return certificate({
    glass: COURSE_WINDOW.foundations,
    lead: "This certifies that",
    name: cleanName(decodeURIComponent(name || "")),
    did: "has faithfully completed the twelve-week course",
    title: COURSE_TITLE,
    facts: [
      ["Completed", cleanFact(q.get("date")) || todayInWords()],
      ...(score ? ([["Final exam", score]] as [string, string][]) : []),
    ],
    quote: { words: nested(bible("Philippians 1:6 | ^He who … Christ Jesus")), ref: "Philippians 1:6" },
  });
}
