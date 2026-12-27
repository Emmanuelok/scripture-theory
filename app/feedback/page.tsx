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
        title="Send feedback"
        intro="Tell us what was confusing, broken or helpful. A person reads every message."
      />
      <div className="mt-10">
        <Suspense fallback={null}>
          <FeedbackForm />
        </Suspense>
      </div>
    </Page>
  );
}
