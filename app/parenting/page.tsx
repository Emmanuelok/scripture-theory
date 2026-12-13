import ParentingView from "@/components/ParentingView";
import PracticeShell from "@/components/practice/PracticeShell";

export const metadata = {
  title: "Parenting Prayer Rhythm — Scripture Theory",
  description:
    "A daily prayer rhythm for parents — seven daily themes (their hearts, my example, friends, salvation, weariness, calling, faith handed on), Scripture, prayer, and a list of children by name.",
};

export default function ParentingPage() {
  return (
    <PracticeShell
      eyebrow="Practice · Psalm 78:4"
      title="Pray your children."
      titleAccent="By name."
      intro="Of everything you will do for your children — your prayer is the most consequential and the most invisible. Seven daily themes shaped by Scripture, with space to add each child by name and today's focus."
      scripture="Train up a child in the way he should go: and when he is old, he will not depart from it."
      scriptureRef="Proverbs 22:6"
      facts={{
        shape: "Seven daily themes",
        time: "Two minutes a day",
        restsOn: "Psalm 78:1–7",
        keeps: "Only on this device",
      }}
      begin="Pray today's prayer"
      closing={{
        text: "I have no greater joy than this: to hear about my children walking in truth.",
        reference: "3 John 1:4",
      }}
    >
      <ParentingView />
    </PracticeShell>
  );
}
