import Link from "next/link";
import AdminOverview from "@/components/admin/AdminOverview";

export const metadata = {
  title: "Admin — Scripture Theory",
  description: "Editorial and moderation tools for maintainers.",
  robots: { index: false, follow: false },
};

const QUEUES = [
  {
    href: "/admin/moderation",
    title: "Moderation",
    sub: "One queue for prayer requests, testimonies, yeses and group prayers that are waiting or have been reported, with a log of every decision. Moderators can use this page too.",
    eyebrow: "Start here",
  },
  {
    href: "/admin/churches",
    title: "Churches",
    sub: "Verify the people who say they lead a church. Until you do, they see no newcomer's name, contact or note.",
    eyebrow: "Introductions",
  },
  {
    href: "/admin/people",
    title: "People",
    sub: "Invite people by email address or with a code, answer those who asked to join, and choose who helps as a moderator or an administrator.",
    eyebrow: "People",
  },
  {
    href: "/admin/feedback",
    title: "Feedback",
    sub: "Read what people send through the feedback form, and mark each message read or done.",
    eyebrow: "Listening",
  },
  {
    href: "/admin/health",
    title: "Health",
    sub: "Whether the database, sign-in and email are working, which migrations have run, and how much is waiting in each queue.",
    eyebrow: "Overview",
  },
  {
    href: "/admin/testimonies",
    title: "Testimonies",
    sub: "Review and publish submitted testimonies of Jesus. Pending stories wait here until an editor reads and approves them.",
    eyebrow: "Editorial",
  },
  {
    href: "/admin/yeses",
    title: "Wall of Yeses",
    sub: "Moderate the public Project 1M wall. Hide anything that exposes a believer, and anything that is spam or abuse. Most rows need no action.",
    eyebrow: "Project 1M",
  },
  {
    href: "/admin/prayers",
    title: "Prayer Wall",
    sub: "Every request with its reports. Three reports take a post down until someone has looked. Restore posts that express honest pain, and delete only clear abuse.",
    eyebrow: "Intercession",
  },
];

export default function AdminHomePage() {
  return (
    <section className="mx-auto max-w-4xl px-5 pt-12 pb-24">
      <span className="text-xs uppercase tracking-widest text-flame-700">Admin</span>
      <h1 className="font-serif text-4xl md:text-5xl mt-2 text-ink-900 leading-tight">
        Running Scripture Theory
      </h1>
      <p className="mt-4 text-ink-700 max-w-2xl leading-relaxed">
        Moderation, church checks, invitations, feedback and a health check. The first administrator is set when the site is
        deployed, with <code className="rounded bg-ink-100 px-1.5 py-0.5 text-xs">ADMIN_HANDLES</code> and a one-time{" "}
        <code className="rounded bg-ink-100 px-1.5 py-0.5 text-xs">ADMIN_CLAIM_CODE</code>, or with{" "}
        <code className="rounded bg-ink-100 px-1.5 py-0.5 text-xs">ADMIN_EMAILS</code> where sign-in by email is set up. After
        that, add others on the People page. The numbers below are counts only.
      </p>

      <div className="mt-10">
        <AdminOverview />
      </div>

      <ul className="mt-10 grid sm:grid-cols-2 gap-4">
        {QUEUES.map((q) => (
          <li key={q.href}>
            <Link
              href={q.href}
              className="block rounded-3xl border border-ink-200 bg-card p-6 hover:border-ink-900 transition-colors"
            >
              <div className="text-xs uppercase tracking-widest text-flame-700">{q.eyebrow}</div>
              <h2 className="font-serif text-2xl mt-1 text-ink-900">{q.title} →</h2>
              <p className="mt-2 text-sm text-ink-700 leading-relaxed">{q.sub}</p>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-12 text-xs text-ink-500 leading-relaxed">
        Admin pages aren&apos;t linked anywhere in the public nav and are
        excluded from <code className="rounded bg-ink-100 px-1.5 py-0.5">robots.txt</code>.
        They&apos;re for maintainers only. Follow Galatians 6:1 and restore gently.
      </p>
    </section>
  );
}
