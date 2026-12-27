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
  title: "Sermon library — Scripture Theory",
  description:
    "Sermons by the great preachers of the Church, free to read. Chrysostom, Augustine, Luther, Calvin, Wesley, Whitefield, Edwards, Spurgeon, M'Cheyne and Moody are all here, in public-domain sermons we have selected and linked to reputable free archives.",
};

export default function SermonLibraryPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow="Sermon library"
        title="Sit at the feet of the preachers"
        titleAccent="who came before us."
        intro="The Church did not start last Sunday. For two thousand years, faithful preachers have opened the Word and lifted up Christ. Below is a selection from the giants whose sermons are now in the public domain, and every entry links out to a trusted free archive."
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
