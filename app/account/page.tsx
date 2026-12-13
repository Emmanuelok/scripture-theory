import { Suspense } from "react";
import AccountPanel from "@/components/AccountPanel";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Account — Scripture Theory",
  description:
    "An optional sign-in that syncs your progress across devices. It is never required, and the Secret Place stays on your device.",
};

export default function AccountPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Account"
        title="Sign in only"
        titleAccent="if you want to."
        intro="Signing in keeps your progress safe if you change devices, and lets you post on the Prayer Wall and walk the course with a group. Your reading plans, prayer list, fasts, examens and the people you carry can come with you. The Secret Place always stays on this device."
      />
      <div className="mt-10">
        <Suspense fallback={null}>
          <AccountPanel />
        </Suspense>
      </div>
    </Page>
  );
}
