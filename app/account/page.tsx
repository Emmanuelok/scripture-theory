import { Suspense } from "react";
import AccountPanel from "@/components/AccountPanel";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Account — Scripture Theory",
  description:
    "An optional sign-in. Sync is a separate switch, off until you turn it on, and the Secret Place always stays on your device.",
};

export default function AccountPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Account"
        title="Sign in only"
        titleAccent="if you want to."
        intro="Signing in lets you post on the Prayer Wall and walk the course with a group. If you also turn on sync, your prayer list, fasts, examens, course progress and the people you carry are saved to your account and come with you to another device. Sync is off until you choose it, and the Secret Place always stays on this device."
      />
      <div className="mt-10">
        <Suspense fallback={null}>
          <AccountPanel />
        </Suspense>
      </div>
    </Page>
  );
}
