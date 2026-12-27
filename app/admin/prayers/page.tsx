import { PageHero } from "@/components/ui/Tile";
import AdminPrayers from "@/components/AdminPrayers";

export const metadata = {
  title: "Admin · Prayer Wall — ScriptureID",
  description: "Moderation queue for the global Prayer Wall.",
  robots: { index: false, follow: false },
};

export default function AdminPrayersPage() {
  return (
    <section className="page mx-auto max-w-5xl px-5">
      <PageHero
        eyebrow="Admin · Prayer Wall"
        title="Prayer requests"
        intro="New requests wait here until a person has had three approved. Three reports hide one until someone looks."
      />

      <div className="mt-10">
        <AdminPrayers />
      </div>
    </section>
  );
}
