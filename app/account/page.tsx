import AccountPanel from "@/components/AccountPanel";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Account — Scripture Theory",
  description:
    "Optional sign-in for cross-device sync. Never required. The Secret Place stays on your device.",
};

export default function AccountPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Account"
        title="Optional,"
        titleAccent="never required."
        intro="Signing in is for one thing: not losing your progress if you change devices. Your reading plans, prayer list, fasts, examens, and the people you carry can travel with you. The Secret Place stays on your device unless you explicitly opt it in."
      />
      <div className="mt-10">
        <AccountPanel />
      </div>
    </Page>
  );
}
