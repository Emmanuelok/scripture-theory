import type { Metadata } from "next";
import SectionHub from "@/components/SectionHub";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata: Metadata = {
  title: "Grow — ScriptureID",
  description: "Courses, plans and practices that help you follow Jesus.",
};

export default function GrowPage() {
  return (
    <SectionHub
      id="grow"
      title="Grow"
      intro="Find courses, plans and practices that help you follow Jesus."
      scripture={bible("2 Peter 3:18 | But grow … Jesus Christ")}
      scriptureRef="2 Peter 3:18"
      start={[
        { href: "/gospel", when: "If you are still looking", label: "Hear the Gospel plainly" },
        { href: "/new-believer", when: "If you have just said yes", label: "Your first days with Jesus" },
        { href: "/course", when: "If you want solid ground", label: "Foundations of the Faith" },
      ]}
      closing={{
        text: bible("Philippians 1:6 | ^He who … Christ Jesus"),
        reference: "Philippians 1:6",
      }}
    />
  );
}
