import { PageHero } from "@/components/ui/Tile";
import AdminTestimonies from "@/components/AdminTestimonies";

export const metadata = {
  title: "Admin · Testimonies — ScriptureID",
  description: "Editorial review queue for testimonies of Jesus.",
  robots: { index: false, follow: false },
};

export default function AdminTestimoniesPage() {
  return (
    <section className="page mx-auto max-w-5xl px-5">
      <PageHero
        eyebrow="Admin"
        title="Testimony review queue"
        intro="Read each story slowly. Publish what lifts up Jesus, and hold back what doesn't fit."
      />

      <div className="mt-10">
        <AdminTestimonies />
      </div>
    </section>
  );
}
