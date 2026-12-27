import { readingPlans } from "@/data/readings";
import quotations from "@/data/quotes/app.json";
import { certificate, cleanFact, cleanName, todayInWords } from "@/lib/card/certificate";
import { PLAN_WINDOW } from "@/lib/pictures";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const runtime = "nodejs";
export const revalidate = 86_400;

export async function GET(req: Request, { params }: { params: Promise<{ planId: string }> }) {
  const { planId } = await params;
  const plan = readingPlans.find((p) => p.id === planId);
  if (!plan) return new Response("Plan not found", { status: 404 });
  const q = new URL(req.url).searchParams;
  return certificate({
    glass: PLAN_WINDOW[plan.id] ?? "bible",
    lead: "This honours the faithfulness of",
    name: cleanName(q.get("name")),
    did: `for reading every day of the ${plan.totalDays}-day plan`,
    title: plan.name,
    facts: [
      ["Completed", cleanFact(q.get("date")) || todayInWords()],
      ["Days read", `${plan.totalDays} of ${plan.totalDays}`],
    ],
    quote: { words: nested(bible("Deuteronomy 11:18 | Fix these … and minds")), ref: "Deuteronomy 11:18" },
  });
}
