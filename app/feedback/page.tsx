import { Suspense } from "react";
import FeedbackForm from "@/components/FeedbackForm";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Send feedback — ScriptureID",
  description: "Tell the ScriptureID team what's working, what isn't, and what you'd like to see.",
};

export default function FeedbackPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Feedback"
        title="Tell us what you think"
        intro="Tell us what confused you, broke, or helped. A person reads every message."
      />
      <div className="mt-10">
        <Suspense fallback={null}>
          <FeedbackForm />
        </Suspense>
      </div>
    </Page>
  );
}
