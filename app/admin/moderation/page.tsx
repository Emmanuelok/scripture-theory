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
        title="Moderation"
        intro="Everything waiting for review or reported is listed here. Your decisions are recorded below."
      />
      <div className="mt-10">
        <AdminModeration />
      </div>
    </Page>
  );
}
