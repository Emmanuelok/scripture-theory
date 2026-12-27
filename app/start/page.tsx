import StartFlow from "@/components/StartFlow";
import { Page } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";

export const metadata = {
  title: "Start — ScriptureID",
  description:
    "Four short questions so we can meet you where you are: what to call you (if you like), your stage with Jesus, your language, and what you need most today.",
};

export default function StartPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Start here"
        title="Four short questions to begin"
        intro="A few questions, so that what we offer next fits you. We don't ask for your email."
      />

      <div className="mt-10">
        <StartFlow />
      </div>
    </Page>
  );
}
