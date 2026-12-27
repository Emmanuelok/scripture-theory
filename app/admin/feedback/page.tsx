import { PageHero } from "@/components/ui/Tile";
import AdminFeedback from "@/components/admin/AdminFeedback";

export const metadata = {
  title: "Admin · Feedback — ScriptureID",
  description: "Messages sent from the feedback form.",
  robots: { index: false, follow: false },
};

export default function AdminFeedbackPage() {
  return (
    <section className="page mx-auto max-w-4xl px-5">
      <PageHero
        eyebrow="Admin · Feedback"
        title="Feedback"
        intro="What people have sent, newest first. A reply address shows only when the sender asked for one."
      />

      <div className="mt-10">
        <AdminFeedback />
      </div>
    </section>
  );
}
