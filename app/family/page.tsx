import FamilyAltarView from "@/components/FamilyAltar";
import PracticeShell from "@/components/practice/PracticeShell";

export const metadata = {
  title: "Family Altar — Scripture Theory",
  description:
    "The family altar is a lost habit of Christian families, and this ten-minute daily devotional rebuilds it for the whole household (parents, spouses, and roommates) in seven steps adapted by age group. Each day of the week has its own pillar, and the scripture, prayer, question, and activity change from week to week.",
};

export default function FamilyPage() {
  return (
    <PracticeShell
      width="wide"
      eyebrow="Daily devotional · Deuteronomy 6:7"
      title="Bring the Word"
      titleAccent="home."
      intro="It takes ten minutes a day. The week moves through seven pillars (Gather, Creation, Christ, Listening, Cross, One Another, Sabbath), and the scripture, prayer, question, and activity rotate so the food stays fresh. The home was always meant to be the first sanctuary. Start tonight."
      scripture="You shall teach them diligently to your children, and shall talk of them when you sit in your house, when you walk by the way, when you lie down, and when you rise up."
      scriptureRef="Deuteronomy 6:7"
      facts={{
        shape: "Seven simple steps",
        time: "Ten minutes",
        restsOn: "Deuteronomy 6:4–9",
        keeps: "Log on this device",
      }}
      begin="Gather for today"
      closing={{
        text: "… as for me and my house, we will serve Yahweh.",
        reference: "Joshua 24:15",
      }}
    >
      <FamilyAltarView />
    </PracticeShell>
  );
}
