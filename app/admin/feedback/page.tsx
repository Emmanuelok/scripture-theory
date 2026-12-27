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
        intro={
          <>
            Everything people have sent through the feedback form, newest first. Mark a message read once you&apos;ve
            seen it and done once it&apos;s been dealt with. A reply address appears only when the sender asked for one.
          </>
        }
      />

      <div className="mt-10">
        <AdminFeedback />
      </div>
    </section>
  );
}
