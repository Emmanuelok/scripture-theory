import TrackHub from "@/components/TrackHub";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Growth tract — Scripture Theory",
  description:
    "A series of courses that begins with Foundations of the Faith, moves on to The Story of God and continues from there, each building on the one before. Take it slowly, and take it with others.",
};

export default function TrackPage() {
  return (
    <Page width="prose">
      <PageHero
        eyebrow="Long-form formation"
        title="The growth"
        titleAccent="tract"
        intro="Foundations of the Faith is the doorway. After it comes a series of courses, each building on the last, to keep you going deeper into the Word for years. It is meant to be a pilgrimage rather than a sprint."
        scripture={bible("1 Peter 2:2")}
        scriptureRef="1 Peter 2:2"
      />
      <div className="mt-10 md:mt-12">
        <TrackHub />
      </div>
    </Page>
  );
}
