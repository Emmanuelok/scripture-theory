import HealingView from "@/components/HealingView";
import PracticeShell from "@/components/practice/PracticeShell";

export const metadata = {
  title: "Healing Prayer — Scripture Theory",
  description:
    "The James 5 pattern for praying for the sick — confession, anointing, the prayer of faith — with a private journal for tracking healing requests over time. Faith and medicine. Bold prayer with humility before mystery.",
};

export default function HealPage() {
  return (
    <PracticeShell
      eyebrow="Practice · James 5"
      title={`"By His stripes`}
      titleAccent={`we are healed."`}
      intro="Jesus healed the sick — and He sent the church to do the same. The pattern is in James 5: call the elders, confess sin, anoint with oil, pray the prayer of faith. Bold prayer with humility before the mystery of God's 'not yet' and 'no.'"
      scripture="He sent His word and healed them, and delivered them from their destructions."
      scriptureRef="Psalm 107:20"
      facts={{
        shape: "Three steps",
        time: "As long as it takes",
        restsOn: "James 5:14–16",
        keeps: "Journal on this device",
      }}
      begin="Add someone to pray for"
      closing={{
        text: "Confess your offenses to one another, and pray for one another, that you may be healed. The insistent prayer of a righteous person is powerfully effective.",
        reference: "James 5:16",
      }}
    >
      <HealingView />
    </PracticeShell>
  );
}
