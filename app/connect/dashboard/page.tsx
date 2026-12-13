import PastorDashboardLive from "@/components/PastorDashboardLive";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Pastor dashboard — Scripture Theory",
  description:
    "A small, sober dashboard that hands you the names of newcomers in your city, and never the other way around, so you can reply in your own voice and in your own time. We're here to support your work, not to oversee it.",
};

export default function PastorDashboardPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow="For pastors"
        title="Welcome,"
        titleAccent="pastor."
        intro="This is a small, sober dashboard. It gives you the names of newcomers who asked to meet a pastor in your city, so you can reply in your own voice and in your own time. Mark each one when you've reached out. We won't badger you, and we won't badger them."
        scripture="Shepherd the flock of God that is among you… eagerly… being examples to the flock."
        scriptureRef="1 Peter 5:2–3"
      />

      <div className="mx-auto mt-12 max-w-4xl">
        <PastorDashboardLive />
      </div>
    </Page>
  );
}
