import AdminChurches from "@/components/admin/AdminChurches";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Admin · Churches — ScriptureID",
  description: "Check the people who say they lead a church.",
  robots: { index: false, follow: false },
};

export default function AdminChurchesPage() {
  return (
    <Page width="narrow">
      <PageHero
        title="Church claims"
        intro="People who say they lead a church wait here until you confirm them."
      />
      <div className="mt-10">
        <AdminChurches />
      </div>
    </Page>
  );
}
