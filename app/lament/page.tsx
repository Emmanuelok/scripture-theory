import LamentView from "@/components/Lament";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Lament — Scripture Theory",
  description:
    "A guided lament for grief, anger, fear, and unanswered prayer, shaped by the Psalms. It walks you through five movements (turn, complaint, ask, trust, vow), and nothing is stored: your lament is spoken to God.",
};

export default function LamentPage() {
  return (
    <PracticeShell
      eyebrow="Practice · The Psalms · Lament"
      title="Bring the wound"
      titleAccent="to the One who can hold it."
      intro="Lament is the prayer language of the Bible most modern Christians never learned. It is how the psalmists, the prophets, Job, and Jesus Himself spoke from inside grief. Five movements walk you through a lament of your own, in private, and nothing is saved."
      scripture={bible("Psalm 56:8")}
      scriptureRef="Psalm 56:8"
      facts={{
        shape: "Five movements",
        time: "Unhurried",
        restsOn: "Psalm 13",
        keeps: "Nothing is saved",
      }}
      begin="Begin the lament"
      closing={{
        text: bible("Psalm 34:18"),
        reference: "Psalm 34:18",
      }}
    >
      <LamentView />
    </PracticeShell>
  );
}
