import AdminModeration from "@/components/admin/AdminModeration";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Admin · Moderation — ScriptureID",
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
        intro="Everything waiting or reported, in one place. Each decision is written down below the queue."
      />
      <div className="mt-10">
        <AdminModeration />
      </div>
    </Page>
  );
}
