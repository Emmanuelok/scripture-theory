import ForgiveView from "@/components/Forgive";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Forgiveness — Scripture Theory",
  description:
    "A pastoral, biblical walk through forgiveness, for someone else, for yourself, or for an offense toward God. Its seven steps draw on the Gospels, the cross of Christ, and centuries of pastoral care.",
};

export default function ForgivePage() {
  return (
    <PracticeShell
      eyebrow="Practice · Seventy times seven"
      title="Lay down"
      titleAccent="the debt."
      intro="Jesus said to forgive seventy times seven, and to do it from the heart. He would not command what He does not also empower. This walk is private. It does not minimize what was done, but it hands the debt over to the One who keeps the books."
      scripture={bible("Ephesians 4:32")}
      scriptureRef="Ephesians 4:32"
      facts={{
        shape: "Seven steps",
        time: "Unhurried",
        restsOn: "Matthew 18:21–35",
        keeps: "On this device unless you sync",
      }}
      begin="Begin the walk"
      closing={{
        text: bible("Colossians 3:13"),
        reference: "Colossians 3:13",
      }}
    >
      <ForgiveView />
    </PracticeShell>
  );
}
