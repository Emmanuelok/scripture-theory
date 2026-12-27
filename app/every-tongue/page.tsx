import BeginReading from "@/components/reading/BeginReading";
import { Page, ScriptureBand } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Read together in many languages — ScriptureID",
  description: "One person leads a passage, and every phone in the room shows it in its own language.",
};

export default function EveryTonguePage() {
  return (
    <Page width="wide">
      <PageHero title="Read together in many languages" intro="One person leads the reading. Each phone in the room shows the same verse in its own language." />
      <BeginReading />
      <p className="mt-14 max-w-2xl text-[15px] leading-relaxed text-ink-600">
        No account, no names. We keep only which verse a reading is at, and delete it when the leader ends it or after twelve hours. The words come from published Bibles, never from a translating machine.
      </p>
      <ScriptureBand text={<>&ldquo;{bible("Acts 2:11 | we hear … tongues")}&rdquo;</>} reference="Acts 2:11" />
    </Page>
  );
}
