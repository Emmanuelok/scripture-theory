import TodayDashboard from "@/components/TodayDashboard";
import { recentDailyVerses } from "@/data/daily-verses";
import { Page } from "@/components/ui/kit";
import { carryPaths } from "@/data/carry";

export const metadata = {
  title: "Today — ScriptureID",
  description: "Today's reading, prayer and next step.",
};

// The day turns at the reader's own midnight, so the page carries the verses of
// a week and of tomorrow, and the dashboard takes the one for the reader's date.
export const revalidate = 3600;

export default function TodayPage() {
  return (
    <Page>
      <TodayDashboard verses={recentDailyVerses(new Date(Date.now() + 86_400_000), 9)} carry={carryPaths()} />
    </Page>
  );
}
