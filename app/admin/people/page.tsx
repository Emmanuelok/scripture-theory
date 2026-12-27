import AdminPeople from "@/components/admin/AdminPeople";

export const metadata = {
  title: "Admin · People and invitations — Scripture Theory",
  description: "Invite testers and answer requests for an invitation.",
  robots: { index: false, follow: false },
};

export default function AdminPeoplePage() {
  return (
    <section className="mx-auto max-w-4xl px-5 pt-12 pb-24">
      <span className="text-xs uppercase tracking-widest text-flame-700">Admin · People</span>
      <h1 className="font-serif text-4xl md:text-5xl mt-2 text-ink-900 leading-tight">People</h1>
      <p className="mt-4 text-ink-700 max-w-2xl leading-relaxed">
        Invite people with a code or by email address, answer anyone who asked to join, and choose who helps look after the
        site. This page never lists who has an account or what they do, apart from the people who help.
      </p>
      <div className="mt-10">
        <AdminPeople />
      </div>
    </section>
  );
}
