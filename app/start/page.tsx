import StartFlow from "@/components/StartFlow";
import { Page } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";

export const metadata = {
  title: "Start — Scripture Theory",
  description:
    "Four short questions so we can meet you where you are: what to call you (if you like), your stage with Jesus, your language, and what you need most today.",
};

export default function StartPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Start here"
        title="Four short questions to begin"
        intro="We don't ask for your email or your money, and your name is optional. We just want to meet you where you are so that whatever we offer next actually serves you. Your answers are kept on this device, and saved to your account only if you turn on sync."
      />

      <div className="mt-10">
        <StartFlow />
      </div>
    </Page>
  );
}
