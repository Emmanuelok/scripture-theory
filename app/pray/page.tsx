import PrayerGuide from "@/components/PrayerGuide";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Pray — ScriptureID",
  description: "Learn to pray the Lord's Prayer line by line, and pray for people and countries.",
};

export default function PrayPage() {
  return (
    <Page>
      <PrayerGuide />
    </Page>
  );
}
