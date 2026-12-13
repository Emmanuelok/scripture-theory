import HymnsView from "@/components/HymnsView";
import { hymns } from "@/data/hymns";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Hymns — Scripture Theory",
  description:
    "A library of public-domain hymns the Church has sung for centuries, from Luther and Wesley to Watts, Spafford, and the African-American spirituals, for you to sing and pray and then hand down.",
};

export default function HymnsPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow={`${hymns.length} hymns · public domain`}
        title="The songs the Church"
        titleAccent="has sung for centuries."
        intro="Here are hymns by Luther, Wesley, Watts, Spafford, and Newton, along with the African-American spirituals, organized by what they teach. The modern church often forgets them, yet for centuries the dying have been carried out of this world on these words. Sing them and pray them, and then hand them down."
        scripture="Speaking to one another in psalms and hymns and spiritual songs, singing and making melody in your heart to the Lord."
        scriptureRef="Ephesians 5:19"
      />

      <div className="mt-10">
        <HymnsView />
      </div>
    </Page>
  );
}
