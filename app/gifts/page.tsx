import { PageHero } from "@/components/ui/Tile";
import GiftsView from "@/components/GiftsView";
import SpiritualGiftsWheel from "@/components/SpiritualGiftsWheel";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Spiritual gifts — ScriptureID",
  description: "Find out how the Spirit has gifted you. There are forty statements about twenty gifts in the New Testament.",
};

export default function GiftsPage() {
  return (
    <section className="page mx-auto max-w-3xl px-5">
      <PageHero
        title="Spiritual gifts"
        intro="Answer forty short statements to see which gifts you may have."
        scripture={bible("1 Corinthians 12:4")}
        scriptureRef="1 Corinthians 12:4"
      />

      <div className="mt-10">
        <SpiritualGiftsWheel />
      </div>

      <div className="mt-10">
        <GiftsView />
      </div>
    </section>
  );
}
