import type { Metadata } from "next";
import SectionHub from "@/components/SectionHub";

export const metadata: Metadata = {
  title: "Together — Scripture Theory",
  description:
    "The Christian life is not lived alone. Find a local church, join a cohort, share your story, pray with the global Body, remember the persecuted, and go.",
};

export default function TogetherPage() {
  return (
    <SectionHub
      id="together"
      title="You were never meant"
      titleAccent="to walk alone."
      intro="A screen is no substitute for a church, so everything in this section points you toward real people: a local body to belong to, others to grow beside, a world to pray for and be sent into, and brothers and sisters to carry."
      scripture="Now you are the body of Christ, and members individually."
      scriptureRef="1 Corinthians 12:27"
      start={[
        { href: "/connect", when: "If you have no church home", label: "Find a local church" },
        { href: "/cohort", when: "If you want companions", label: "Join or start a cohort" },
        { href: "/pray/wall", when: "If you need prayer today", label: "Ask the Body to pray" },
      ]}
      closing={{
        text: "Let’s consider how to provoke one another to love and good works.",
        reference: "Hebrews 10:24",
      }}
    />
  );
}
