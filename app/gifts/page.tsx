import GiftsView from "@/components/GiftsView";
import SpiritualGiftsWheel from "@/components/SpiritualGiftsWheel";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Spiritual Gifts — Scripture Theory",
  description:
    "This discernment tool covers the 20 spiritual gifts of Romans 12, 1 Corinthians 12, Ephesians 4, and 1 Peter 4, and it takes no side between charismatic and cessationist views. Its forty statements are a place to begin, and confirmation comes from the Body, not from a quiz.",
};

export default function GiftsPage() {
  return (
    <section className="mx-auto max-w-3xl px-5 pt-12 pb-20">
      <span className="text-xs uppercase tracking-widest text-flame-700">
        Spiritual Gifts
      </span>
      <h1 className="font-serif text-4xl md:text-5xl mt-2 text-ink-900 leading-tight">
        How has the Spirit gifted you to serve the Body?
      </h1>
      <p className="mt-4 text-ink-700 max-w-2xl leading-relaxed">
        Scripture lists the gifts in four places: Romans 12, 1 Corinthians 12, Ephesians 4, and
        1 Peter 4. Forty statements help you discern where the Spirit may be inviting you to
        serve. This is a starting point, not a verdict. The confirmation that counts comes from your
        local body and from the fruit of using a gift in love.
      </p>
      <p className="mt-2 text-xs text-ink-500">
        "{bible("1 Corinthians 12:4")}" — 1 Corinthians 12:4
      </p>

      <div className="mt-10">
        <SpiritualGiftsWheel />
      </div>

      <div className="mt-10">
        <GiftsView />
      </div>
    </section>
  );
}
