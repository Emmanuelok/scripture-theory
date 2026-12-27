import { PageHero } from "@/components/ui/Tile";
import AdminHealth from "@/components/AdminHealth";
import { adminHealth } from "@/lib/server/data/health";
import { currentActor } from "@/lib/server/session";

export const metadata = {
  title: "Admin · Health — ScriptureID",
  description: "Maintainer dashboard: queue counts and setup status.",
  robots: { index: false, follow: false },
};

// Read on every visit: the admin check, the counts and the settings are live.
export const dynamic = "force-dynamic";

export default async function AdminHealthPage() {
  // The admin check runs in the database (public.is_admin()). Anyone who
  // isn't on the admin list gets a short notice and none of the details.
  const result = await adminHealth(await currentActor());

  return (
    <section className="page mx-auto max-w-5xl px-5">
      <PageHero
        eyebrow="Admin"
        title="Health"
        intro={
          <>
            What&apos;s waiting for review, and whether the database, sign-in, email and the other services are set up.
            Everything here is read on the server each time you open the page.
          </>
        }
      />

      <div className="mt-10">
        <AdminHealth result={result} />
      </div>
    </section>
  );
}
