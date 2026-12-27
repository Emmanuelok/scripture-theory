import MyBible from "@/components/MyBible";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "My Bible — ScriptureID",
  description: "Every verse you have highlighted, bookmarked or written a note on.",
};

export default function MyBiblePage() {
  return (
    <Page width="prose">
      <PageHero
        title="My Bible"
        intro="Your highlights, bookmarks and notes are listed here in Bible order."
        scripture={bible("Psalm 119:11")}
        scriptureRef="Psalm 119:11"
      />

      <div className="mt-10">
        <MyBible />
      </div>
    </Page>
  );
}
