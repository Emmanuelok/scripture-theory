import ReadingPlanBuilder from "@/components/ReadingPlanBuilder";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Build a reading plan — Scripture Theory",
  description:
    "Make your own Bible reading plan — a Lenten walk, a small-group study, a path through one of Paul's letters. Saved on this device, per walk.",
};

export default function ReadingPlanBuilderPage() {
  return (
    <Page width="prose">
      <PageHero
        eyebrow="Make your own"
        title="A plan you'll"
        titleAccent="actually keep."
        intro="A Lenten walk through Mark. A summer through Paul. A 30-day catechism for a new believer. Add one day, one reference at a time — saved on this device, per walk."
        scripture="Lay these words of mine in your heart and in your soul."
        scriptureRef="Deuteronomy 11:18"
      />

      <div className="mt-10">
        <ReadingPlanBuilder />
      </div>
    </Page>
  );
}
