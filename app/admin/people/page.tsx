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
      <h1 className="font-serif text-4xl md:text-5xl mt-2 text-ink-900 leading-tight">Invitations</h1>
      <p className="mt-4 text-ink-700 max-w-2xl leading-relaxed">
        Add the people you&apos;d like in the first round of testing, and answer anyone who asked to join from the sign-in
        page. This page shows email addresses only for invitations; it never lists who has an account or what they do.
      </p>
      <div className="mt-10">
        <AdminPeople />
      </div>
    </section>
  );
}
