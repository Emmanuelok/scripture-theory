import MyBible from "@/components/MyBible";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "My Bible — Scripture Theory",
  description:
    "Every verse you've highlighted, bookmarked, or written a note on, saved on your device.",
};

export default function MyBiblePage() {
  return (
    <Page width="prose">
      <PageHero
        eyebrow="On this device · never synced unless you sign in"
        title="My"
        titleAccent="Bible"
        intro="Everything you've highlighted, bookmarked, or written a note on, gathered together in canonical order."
        scripture="Your word I have hidden in my heart, that I might not sin against you."
        scriptureRef="Psalm 119:11"
      />

      <div className="mt-10">
        <MyBible />
      </div>
    </Page>
  );
}
