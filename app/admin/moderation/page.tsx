import AdminModeration from "@/components/admin/AdminModeration";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Admin · Moderation — Scripture Theory",
  description: "One queue for every kind of post.",
  robots: { index: false, follow: false },
};

export default function AdminModerationPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Admin · Moderation"
        title="Read it before"
        titleAccent="everyone does."
        intro="Prayer requests, testimonies, yeses and group prayers that are waiting or have been reported, in one place. Everything you decide is written down below the queue."
      />
      <div className="mt-10">
        <AdminModeration />
      </div>
    </Page>
  );
}
