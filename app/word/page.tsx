import WordFinder from "@/components/words/WordFinder";
import WordTile from "@/components/words/WordTile";
import { Page, Section } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";
import { wordCards, WORDS_CREDIT } from "@/lib/server/bible/words";

export const metadata = {
  title: "Hebrew and Greek words — ScriptureID",
  description: "The Hebrew, Aramaic and Greek words of the Bible, with every verse that uses each one.",
};

const HEBREW = ["H2617", "H7965", "H7307", "H3068", "H1285", "H571", "H3519", "H8085", "H7725", "H5315", "H3820", "H1288", "H6944", "H7676", "H1350"];
const GREEK = ["G26", "G5485", "G4102", "G3056", "G1680", "G1515", "G3341", "G2842", "G4151", "G2222", "G225", "G4982", "G5457", "G2962", "G932"];

export default async function WordsPage() {
  const [hebrew, greek] = await Promise.all([wordCards(HEBREW), wordCards(GREEK)]);
  return (
    <Page width="wide">
      <PageHero title="Hebrew and Greek words" intro="Look up the word behind an English word, and read every verse where it is used." window="tablets" />
      <Section title="Find a word" className="!mt-10 md:!mt-14"><WordFinder /></Section>
      <Section title="From the Hebrew"><div className="word-window">{hebrew.map((w, i) => <WordTile key={w.strongs} w={w} tone={i * 4 + 1} />)}</div></Section>
      <Section title="From the Greek"><div className="word-window">{greek.map((w, i) => <WordTile key={w.strongs} w={w} tone={i * 5 + 3} />)}</div></Section>
      <p className="mt-12 max-w-2xl text-base leading-relaxed text-ink-600">{WORDS_CREDIT.text}</p>
    </Page>
  );
}
