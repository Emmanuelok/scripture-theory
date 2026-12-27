import { PageHero } from "@/components/ui/Tile";
import AdminYeses from "@/components/AdminYeses";

export const metadata = {
  title: "Admin · Wall of Yeses — ScriptureID",
  description: "Moderation queue for the Wall of Yeses (Project 1M).",
  robots: { index: false, follow: false },
};

export default function AdminYesesPage() {
  return (
    <section className="page mx-auto max-w-5xl px-5">
      <PageHero
        eyebrow="Admin · Project 1M"
        title="The Wall of Yeses"
        intro={
          <>
            Watch over what gets shown publicly. Hide anything that exposes a believer (last name, street-level
            location, hostile-jurisdiction identity), and clear any spam or abuse. Most rows should never need
            attention. Hebrews 12:1 is the reason the wall exists.
          </>
        }
      />

      <div className="mt-10">
        <AdminYeses />
      </div>
    </section>
  );
}
