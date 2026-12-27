import { PageHero } from "@/components/ui/Tile";
import AdminPeople from "@/components/admin/AdminPeople";

export const metadata = {
  title: "Admin · People and invitations — ScriptureID",
  description: "Invite testers and answer requests for an invitation.",
  robots: { index: false, follow: false },
};

export default function AdminPeoplePage() {
  return (
    <section className="page mx-auto max-w-4xl px-5">
      <PageHero
        eyebrow="Admin · People"
        title="People"
        intro={
          <>
            Invite people with a code or by email address, answer anyone who asked to join, and choose who helps look
            after the site. This page never lists who has an account or what they do, apart from the people who help.
          </>
        }
      />

      <div className="mt-10">
        <AdminPeople />
      </div>
    </section>
  );
}
