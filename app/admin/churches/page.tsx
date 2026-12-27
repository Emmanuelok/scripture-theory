import AdminChurches from "@/components/admin/AdminChurches";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Admin · Churches — Scripture Theory",
  description: "Check the people who say they lead a church.",
  robots: { index: false, follow: false },
};

export default function AdminChurchesPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Admin · Churches"
        title="Check who"
        titleAccent="is asking."
        intro="People who say they lead a church, waiting for you to confirm it. A claim gives nothing until you do."
      />
      <div className="mt-10">
        <AdminChurches />
      </div>
    </Page>
  );
}
