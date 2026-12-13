import AdminHealth from "@/components/AdminHealth";
import { adminHealth } from "@/lib/server/data/health";
import { currentActor } from "@/lib/server/session";

export const metadata = {
  title: "Admin · Health — Scripture Theory",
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
    <section className="mx-auto max-w-5xl px-5 pt-12 pb-24">
      <span className="text-xs uppercase tracking-widest text-flame-700">Admin</span>
      <h1 className="font-serif text-4xl md:text-5xl mt-2 text-ink-900 leading-tight">
        Health
      </h1>
      <p className="mt-4 text-ink-700 max-w-2xl leading-relaxed">
        What&apos;s waiting for review, and whether the database, sign-in, email and the other
        services are set up. Everything here is read on the server each time you open the page.
      </p>

      <div className="mt-10">
        <AdminHealth result={result} />
      </div>
    </section>
  );
}
