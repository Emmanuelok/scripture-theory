import ExamenView from "@/components/Examen";
import ExamenFlow from "@/components/ExamenFlow";
import PracticeShell from "@/components/practice/PracticeShell";

export const metadata = {
  title: "Examen — Scripture Theory",
  description:
    "A five-minute evening reflection — thank, notice, repent, ask. The lost rhythm of the soul, recovered for every believer.",
};

export default function ExamenPage() {
  return (
    <PracticeShell
      eyebrow="Practice · Five minutes · Examen"
      title="End the day"
      titleAccent="with Him."
      intro="Five minutes. Four questions. The day is a letter from God — and most days we never open it. This is how saints have closed the day for centuries: thanksgiving, noticing, repentance, asking. Saved only on your device."
      scripture="Search me, O God, and know my heart; try me, and know my anxieties; and see if there is any wicked way in me, and lead me in the way everlasting."
      scriptureRef="Psalm 139:23–24"
      facts={{
        shape: "Four questions",
        time: "Five minutes",
        restsOn: "Psalm 139:23–24",
        keeps: "Only on this device",
      }}
      begin="Begin tonight's examen"
      closing={{
        text: (
          <>
            &ldquo;It is because of Yahweh’s loving kindnesses that we are not consumed, because his
            compassion doesn’t fail. They are new every morning. Great is your faithfulness.&rdquo;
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
