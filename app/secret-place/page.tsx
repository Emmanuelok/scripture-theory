import SecretPlace from "@/components/SecretPlace";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "My Secret Place — Scripture Theory",
  description:
    "A private, quiet place for prayer, based on Matthew 6:6, where you can reflect, pray, journal and give thanks. What you write about your walk with Jesus stays on your device and is never shared.",
};

export default function SecretPlacePage() {
  return (
    <Page width="narrow">
      <SecretPlace />
    </Page>
  );
}
