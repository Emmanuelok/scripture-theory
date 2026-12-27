import HealingView from "@/components/HealingView";
import PracticeShell from "@/components/practice/PracticeShell";

export const metadata = {
  title: "Healing Prayer — Scripture Theory",
  description:
    "The James 5 pattern for praying for the sick (confession, anointing and the prayer of faith), with a private journal for keeping track of healing requests over time. It welcomes both faith and medicine, and it pairs bold prayer with humility before mystery.",
};

export default function HealPage() {
  return (
    <PracticeShell
      eyebrow="Practice · James 5"
      title={`"By His stripes`}
      titleAccent={`we are healed."`}
      intro="Jesus healed the sick, and He sent the church to do the same. The pattern is in James 5: call the elders, confess sin, anoint with oil and pray the prayer of faith. We pray boldly, with humility before the mystery of God's 'not yet' and 'no.'"
      scripture="He sent His word and healed them, and delivered them from their destructions."
      scriptureRef="Psalm 107:20"
      facts={{
        shape: "Three steps",
        time: "As long as you need",
        restsOn: "James 5:14–16",
        keeps: "On this device unless you sync",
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
