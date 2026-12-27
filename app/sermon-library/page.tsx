import Link from "next/link";
import { sermonLibraryNote } from "@/data/sermon-library";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";
import SermonLibraryView from "@/components/library/SermonLibraryView";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Sermon library — ScriptureID",
  description: "Sermons by great preachers, from Chrysostom to Spurgeon, free to read.",
};

export default function SermonLibraryPage() {
  return (
    <Page width="wide">
      <PageHero
        title="Sermon library"
        intro="Find sermons from two thousand years of preachers, each linked to a free archive."
        scripture={bible("Romans 10:17")}
        scriptureRef="Romans 10:17"
        actions={
          <Link href="/sermons" className="btn btn-outline">
            My sermon notes
          </Link>
        }
      />

      <div className="mt-10">
        <SermonLibraryView />
      </div>

      <aside className="card-subtle reveal mx-auto mt-16 max-w-3xl p-6 md:p-8">
        <h2 className="font-serif text-2xl text-ink-900">A note on the sources</h2>
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-600">
          {sermonLibraryNote}
        </p>
      </aside>
    </Page>
  );
}
