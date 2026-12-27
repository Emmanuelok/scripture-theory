import { Suspense } from "react";
import AccountPanel from "@/components/AccountPanel";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Account — ScriptureID",
  description: "Make an optional account with a name and a passphrase. No email address is needed. Sync stays off until you turn it on.",
};

export default function AccountPage() {
  return (
    <Page width="narrow">
      <PageHero
        title="Your account"
        intro="You don't need an account to read, pray or study. With one you can post, join a group and use more than one device."
      />
      <div className="mt-10">
        <Suspense fallback={null}>
          <AccountPanel />
        </Suspense>
      </div>
    </Page>
  );
}
