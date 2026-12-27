import MyBible from "@/components/MyBible";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "My Bible — Scripture Theory",
  description:
    "Every verse you've highlighted, bookmarked, or written a note on, saved on your device.",
};

export default function MyBiblePage() {
  return (
    <Page width="prose">
      <PageHero
        eyebrow="On this device · never synced"
        title="My"
        titleAccent="Bible"
        intro="Everything you've highlighted, bookmarked, or written a note on is gathered here in canonical order."
        scripture={bible("Psalm 119:11")}
        scriptureRef="Psalm 119:11"
      />

      <div className="mt-10">
        <MyBible />
      </div>
    </Page>
  );
}
