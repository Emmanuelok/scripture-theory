import BeginReading from "@/components/reading/BeginReading";
import { Page, ScriptureBand } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Every Tongue at Once — ScriptureID",
  description: "One person leads a passage. Every phone in the room follows the same verse in its own language, by a short code, with no account.",
};

export default function EveryTonguePage() {
  return (
    <Page width="wide">
      <PageHero title="Every tongue" titleAccent="at once" intro="One person leads. Every phone in the room shows the same verse in its own language." />
      <BeginReading />
      <p className="mt-14 max-w-2xl text-[15px] leading-relaxed text-ink-600">
        No account, no names. We keep only which verse a reading is at, and delete it when the leader ends it or after twelve hours. The words come from published Bibles, never from a translating machine.
      </p>
      <ScriptureBand text={<>&ldquo;{bible("Acts 2:11 | we hear … tongues")}!&rdquo;</>} reference="Acts 2:11" />
    </Page>
  );
}
