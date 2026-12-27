import { Suspense } from "react";
import AccountPanel from "@/components/AccountPanel";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Account — ScriptureID",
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
        intro="You don't need one to read, pray or study. An account lets you post, join a group and carry your walk to another device."
      />
      <div className="mt-10">
        <Suspense fallback={null}>
          <AccountPanel />
        </Suspense>
      </div>
    </Page>
  );
}
