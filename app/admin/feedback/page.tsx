import AdminFeedback from "@/components/admin/AdminFeedback";

export const metadata = {
  title: "Admin · Feedback — Scripture Theory",
  description: "Messages sent from the feedback form.",
  robots: { index: false, follow: false },
};

export default function AdminFeedbackPage() {
  return (
    <section className="mx-auto max-w-4xl px-5 pt-12 pb-24">
      <span className="text-xs uppercase tracking-widest text-flame-700">Admin · Feedback</span>
      <h1 className="font-serif text-4xl md:text-5xl mt-2 text-ink-900 leading-tight">Feedback</h1>
      <p className="mt-4 text-ink-700 max-w-2xl leading-relaxed">
        Everything people have sent through the feedback form, newest first. Mark a message read once you&apos;ve seen
        it and done once it&apos;s been dealt with. A reply address appears only when the sender asked for one.
      </p>
      <div className="mt-10">
        <AdminFeedback />
      </div>
    </section>
  );
}
