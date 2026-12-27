import { PageHero } from "@/components/ui/Tile";
import GiftsView from "@/components/GiftsView";
import SpiritualGiftsWheel from "@/components/SpiritualGiftsWheel";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Spiritual Gifts — ScriptureID",
  description:
    "This discernment tool covers the 20 spiritual gifts of Romans 12, 1 Corinthians 12, Ephesians 4, and 1 Peter 4, and it takes no side between charismatic and cessationist views. Its forty statements are a place to begin, and confirmation comes from the Body, not from a quiz.",
};

export default function GiftsPage() {
  return (
    <section className="page mx-auto max-w-3xl px-5">
      <PageHero
        eyebrow="Spiritual Gifts"
        title="How has the Spirit gifted you to serve the Body?"
        intro="Forty statements to help you see where the Spirit may be inviting you to serve."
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
