import HealingView from "@/components/HealingView";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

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
      scripture={bible("Psalm 107:20")}
      scriptureRef="Psalm 107:20"
      facts={{
        shape: "Three steps",
        time: "As long as you need",
        restsOn: "James 5:14–16",
        keeps: "On this device unless you sync",
      }}
      begin="Add someone to pray for"
      closing={{
        text: bible("James 5:16"),
        reference: "James 5:16",
      }}
    >
      <HealingView />
    </PracticeShell>
  );
}
