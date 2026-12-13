import PrayerGuide from "@/components/PrayerGuide";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Pray — Scripture Theory",
  description:
    "Learn to pray the way Jesus taught — in eight languages: the Lord's Prayer walked line-by-line, the ACTS pattern, and a daily rhythm of praying for the world.",
};

export default function PrayPage() {
  return (
    <Page>
      <PrayerGuide />
    </Page>
  );
}
