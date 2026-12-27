import MeDashboard from "@/components/MeDashboard";
import MeTabs, { MeDoors } from "@/components/me/MeTabs";
import PracticeHeatmap from "@/components/PracticeHeatmap";
import HeartCompass from "@/components/HeartCompass";
import DeviceBridge from "@/components/DeviceBridge";
import NamesPanel from "@/components/NamesPanel";
import DailyReminderSettings from "@/components/DailyReminderSettings";
import MakeItYours from "@/components/MakeItYours";
import FigureBoundary from "@/components/figure-utils/FigureBoundary";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "My walk — ScriptureID",
  description: "Your reading, prayer and courses in one place, kept on this device.",
};

export default function MePage() {
  return (
    <Page>
      <PageHero
        title="My walk"
        intro="Your plans, prayers and people are kept here, on this device, unless you turn on sync."
      />

      <div className="mt-10">
        <MeTabs
          walk={<MeDashboard />}
          rhythm={
            <div className="space-y-6">
              <FigureBoundary label="How I am">
                <HeartCompass />
              </FigureBoundary>
              <FigureBoundary label="Practice Heatmap">
                <PracticeHeatmap />
              </FigureBoundary>
            </div>
          }
          people={
            <div id="names" className="scroll-mt-36">
              <NamesPanel />
            </div>
          }
          settings={
            <div className="space-y-12">
              <div id="yours" className="scroll-mt-36">
                <MakeItYours />
              </div>
              <div id="reminders" className="scroll-mt-36">
                <DailyReminderSettings />
              </div>
              <div id="device" className="scroll-mt-36">
                <DeviceBridge />
              </div>
              <MeDoors />
            </div>
          }
        />
      </div>
    </Page>
  );
}
