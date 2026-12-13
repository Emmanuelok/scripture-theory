import AccountPanel from "@/components/AccountPanel";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Account — Scripture Theory",
  description:
    "An optional sign-in that syncs your progress across devices. It is never required, and The Secret Place stays on your device.",
};

export default function AccountPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Account"
        title="Sign in only"
        titleAccent="if you want to."
        intro="Signing in does one thing: it keeps your progress safe if you change devices. Your reading plans, prayer list, fasts, examens, and the people you carry can come with you. The Secret Place stays on your device unless you choose to include it."
      />
      <div className="mt-10">
        <AccountPanel />
      </div>
    </Page>
  );
}
