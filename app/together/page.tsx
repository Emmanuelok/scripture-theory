import type { Metadata } from "next";
import SectionHub from "@/components/SectionHub";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata: Metadata = {
  title: "Together — ScriptureID",
  description: "Find a church, join a group and pray for one another.",
};

export default function TogetherPage() {
  return (
    <SectionHub
      id="together"
      title="Together"
      intro="Find a church, join a group and pray for one another."
      scripture={bible("1 Corinthians 12:27")}
      scriptureRef="1 Corinthians 12:27"
      start={[
        { href: "/connect", when: "If you have no church home", label: "Find a local church" },
        { href: "/cohort", when: "If you want companions", label: "Join or start a cohort" },
        { href: "/pray/wall", when: "If you need prayer today", label: "Ask for prayer" },
      ]}
      closing={{
        text: bible("Hebrews 10:24"),
        reference: "Hebrews 10:24",
      }}
    />
  );
}
