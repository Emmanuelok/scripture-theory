import TwoTongues from "@/components/tongues/TwoTongues";
import { Page, ScriptureBand } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Two Tongues, One Bible — ScriptureID",
  description: "Read the Bible together in the language of home and the language of now. Tap a word to see its partner, and keep the voice of the one who reads.",
};

export default function TwoTonguesPage() {
  return (
    <Page width="wide">
      <PageHero title="Two tongues," titleAccent="one Bible" intro="One of you reads aloud in the language of home. The other follows in theirs." />
      <TwoTongues />
      <p className="mt-14 max-w-2xl text-[15px] leading-relaxed text-ink-600">
        The word pairs are counted, not translated. Two words that keep turning up in the same verses, across the whole Bible, are shown as partners. That can be wrong, so ask the one beside you.
      </p>
      <ScriptureBand text={<>&ldquo;{bible("Psalm 78:4")}&rdquo;</>} reference="Psalm 78:4" />
    </Page>
  );
}
