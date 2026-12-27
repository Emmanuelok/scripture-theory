import StartFlow from "@/components/StartFlow";
import { Page } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";

export const metadata = {
  title: "Start here — ScriptureID",
  description: "Answer four short questions to find where to begin.",
};

export default function StartPage() {
  return (
    <Page width="narrow">
      <PageHero
        title="Start here"
        intro="Answer four short questions and we will suggest where to begin. We don't ask for your email."
      />

      <div className="mt-10">
        <StartFlow />
      </div>
    </Page>
  );
}
