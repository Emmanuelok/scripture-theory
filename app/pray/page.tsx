import PrayerGuide from "@/components/PrayerGuide";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Pray — Scripture Theory",
  description:
    "Learn to pray the way Jesus taught, in eight languages, with a line-by-line walk through the Lord's Prayer, the ACTS pattern, and a daily habit of praying for the world.",
};

export default function PrayPage() {
  return (
    <Page>
      <PrayerGuide />
    </Page>
  );
}
