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
        intro={
          <>
            Read each story slowly. Publish what clearly lifts up Jesus, and hide anything that doesn&apos;t fit for
            theological, safety, or other pastoral reasons. The person who sent it can see on their own page whether it
            is waiting, published or held back, so there is no message to write.
          </>
        }
      />

      <div className="mt-10">
        <AdminTestimonies />
      </div>
    </section>
  );
}
