import SecretPlace from "@/components/SecretPlace";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "My Secret Place — Scripture Theory",
  description:
    "A private, contemplative space rooted in Matthew 6:6. Reflect, pray, journal, give thanks — your walk with Jesus, captured on your device, never shared.",
};

export default function SecretPlacePage() {
  return (
    <Page width="narrow">
      <SecretPlace />
    </Page>
  );
}
