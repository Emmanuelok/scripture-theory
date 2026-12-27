import { Suspense } from "react";
import AccountPanel from "@/components/AccountPanel";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Account — Scripture Theory",
  description:
    "An optional account with a name you choose and a passphrase, and no email address needed. Sync is a separate switch, off until you turn it on, and the Secret Place always stays on your device.",
};

export default function AccountPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Account"
        title="Sign in only"
        titleAccent="if you want to."
        intro="Everything here works without an account. One lets you post on the Prayer Wall, walk the course with a group and, if you turn on sync, carry your walk to another device. You choose a name and a passphrase, and we don't ask for an email address. The Secret Place always stays on this device."
      />
      <div className="mt-10">
        <Suspense fallback={null}>
          <AccountPanel />
        </Suspense>
      </div>
    </Page>
  );
}
