import PracticesHub from "@/components/PracticesHub";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Practices — ScriptureID",
  description: "Fasting, lament, forgiveness, listening prayer, Sabbath and other Christian practices.",
};

export default function PracticesPage() {
  return (
    <Page>
      <PageHero
        title="Christian practices"
        intro="Learn how to fast, lament, keep Sabbath, forgive, examine your day and more."
        scripture={bible("Jeremiah 6:16 | Stand at … your souls")}
        scriptureRef="Jeremiah 6:16"
      />

      <div className="mt-10 md:mt-14">
        <PracticesHub />
      </div>

      <ScriptureBand text={<>&ldquo;{nested(bible("John 3:30"))}&rdquo;</>} reference="John 3:30">
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-white/70">
          Christ is the life, and the practices are only the trellis on which He grows
          the vine.
        </p>
      </ScriptureBand>
    </Page>
  );
}
