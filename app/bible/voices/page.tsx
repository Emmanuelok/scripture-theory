import Link from "next/link";
import VoiceFinder from "@/components/bible/VoiceFinder";
import { voiceWindow } from "@/components/bible/voice-window";
import { Arch } from "@/components/ui/Glass";
import { Page, Section } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";
import { voices, VOICES_CREDIT } from "@/lib/server/bible/voices";

export const metadata = {
  title: "Every Voice in the Bible — ScriptureID",
  description: "Who says it? Every voice that speaks in the Bible, from God to a frightened servant, with all their words gathered in one place.",
};

/** The first wall: people a reader will look for, and some they may have passed by. */
const FRONT = ["jesus", "god", "moses", "david", "peter", "paul", "mary-jesus-mother", "job", "hannah", "ruth", "deborah", "jonah", "daniel", "gabriel", "john-the-baptist", "queen-esther"];

export default async function VoicesPage() {
  const { list, bySlug } = await voices();
  const front = FRONT.flatMap((s) => bySlug.get(s)?.voice ?? []);
  return (
    <Page width="wide">
      <PageHero title="Every voice" titleAccent="in the Bible" intro={`${list.length} voices speak in it. Choose one, and read everything they say.`} />
      <Section className="!mt-10 md:!mt-14">
        <ul className="story-wall">
          {front.map((v) => (
            <li key={v.slug}>
              <Link href={`/bible/voices/${v.slug}`} className="story-window">
                <Arch name={voiceWindow(v)} />
                <span className="mt-3 block font-serif text-xl leading-tight text-ink-900">{v.name}</span>
                <span className="mt-1 block text-[15px] text-ink-600">{v.verses.toLocaleString("en")} {v.verses === 1 ? "verse" : "verses"}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="All of them" intro="The larger the name, the more they say.">
        <VoiceFinder voices={list.map((v) => [v.slug, v.name, v.verses])} />
      </Section>
      <p className="mt-12 max-w-2xl text-[15px] leading-relaxed text-ink-600">
        <a className="link-underline" href={VOICES_CREDIT.link} target="_blank" rel="noopener noreferrer">{VOICES_CREDIT.text}</a>
      </p>
    </Page>
  );
}
