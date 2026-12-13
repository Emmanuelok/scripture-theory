import type { Metadata } from "next";
import SectionHub from "@/components/SectionHub";

export const metadata: Metadata = {
  title: "Grow — Scripture Theory",
  description:
    "This section helps you grow from your first yes to a lifetime of following Jesus, with the Gospel, first steps, a twelve-week foundations course, growth tracks, cohorts, gifts, calling and hard questions.",
};

export default function GrowPage() {
  return (
    <SectionHub
      id="grow"
      title="From your first yes"
      titleAccent="to a lifetime of following Jesus"
      intro="Everything here is meant to help you become more like Jesus over time: the Gospel itself, your first days, a foundations course you can take alone or with others, and the longer road of gifts, fruit and calling. Take one step, and then the next."
      scripture="But grow in the grace and knowledge of our Lord and Savior Jesus Christ."
      scriptureRef="2 Peter 3:18"
      start={[
        { href: "/gospel", when: "If you are still looking", label: "Hear the Gospel plainly" },
        { href: "/new-believer", when: "If you have just said yes", label: "Your first days with Jesus" },
        { href: "/course", when: "If you want solid ground", label: "Foundations of the Faith" },
      ]}
      closing={{
        text: "He who began a good work in you will complete it until the day of Jesus Christ.",
        reference: "Philippians 1:6",
      }}
    />
  );
}
