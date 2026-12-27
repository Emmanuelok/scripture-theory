import ExamenView from "@/components/Examen";
import ExamenFlow from "@/components/ExamenFlow";
import PracticeShell from "@/components/practice/PracticeShell";
import quotations from "@/data/quotes/app.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Examen — ScriptureID",
  description: "Look back on your day with God in four questions. It takes five minutes.",
};

export default function ExamenPage() {
  return (
    <PracticeShell
      title="Examen"
      intro="Look back on your day with God in four questions. It takes five minutes."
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
