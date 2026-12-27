import ExamenView from "@/components/Examen";
import ExamenFlow from "@/components/ExamenFlow";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Examen — ScriptureID",
  description:
    "A five-minute evening reflection in which you give thanks, notice, repent, and ask. It is an old practice, long neglected, that any believer can take up.",
};

export default function ExamenPage() {
  return (
    <PracticeShell
      eyebrow="Practice · Five minutes · Examen"
      title="End the day"
      titleAccent="with Him."
      intro="It takes five minutes and four questions. Each day is a letter from God, and most days we never open it. For centuries saints have closed the day this way, with thanksgiving, noticing, repentance, and asking. Anything you save stays on your device unless you choose your examens for sync."
      scripture={bible("Psalm 139:23-24")}
      scriptureRef="Psalm 139:23–24"
      facts={{
        shape: "Four questions",
        time: "Five minutes",
        restsOn: "Psalm 139:23–24",
        keeps: "On this device unless you sync",
      }}
      begin="Begin tonight's examen"
      closing={{
        text: (
          <>
            &ldquo;{nested(bible("Lamentations 3:22-23"))}&rdquo;
          </>
        ),
        reference: "Lamentations 3:22–23",
      }}
    >
      <ExamenView>
        <div className="reveal">
          <ExamenFlow />
        </div>
      </ExamenView>
    </PracticeShell>
  );
}
