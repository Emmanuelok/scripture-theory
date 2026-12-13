import { Suspense } from "react";
import FeedbackForm from "@/components/FeedbackForm";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Send feedback — Scripture Theory",
  description: "Tell the Scripture Theory team what's working, what isn't, and what you'd like to see.",
};

export default function FeedbackPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Feedback"
        title="Tell us what you think"
        intro="Scripture Theory is in its first round of testing, so your experience shapes what we fix and build next. Tell us about anything that confused you, broke, or helped. A person on the team reads every message."
      />
      <div className="mt-10">
        <Suspense fallback={null}>
          <FeedbackForm />
        </Suspense>
      </div>
    </Page>
  );
}
