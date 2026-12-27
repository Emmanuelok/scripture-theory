import SecretPlace from "@/components/SecretPlace";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "The Secret Place — ScriptureID",
  description: "Your private journal, prayers and gratitudes. They never leave your device.",
};

export default function SecretPlacePage() {
  return (
    <Page width="narrow">
      <SecretPlace />
    </Page>
  );
}
