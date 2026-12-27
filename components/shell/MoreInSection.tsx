"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Pane } from "@/components/ui/Glass";
import { locate, siblings } from "@/lib/site-map";

/* ──────────────────────────────────────────────────────────────────
   MoreInSection — "keep going" at the foot of every page that lives in
   a room. No page is a dead end: the reader always has the neighbouring
   pages and the way back to the room one tap away.

   Mounted once in the root layout; hidden on the home page, the hubs
   (which are already directories) and anything outside the rooms.
────────────────────────────────────────────────────────────────── */

const HIDDEN = [
  /^\/$/,
  /^\/explore/,
  /^\/saved/,
  /^\/search/,
  /^\/offline/,
  /^\/admin/,
  /^\/account/,
  /^\/onboarding/,
];

export default function MoreInSection() {
  const pathname = usePathname() ?? "/";
  if (HIDDEN.some((re) => re.test(pathname))) return null;
  const here = locate(pathname);
  if (!here) return null;
  if (pathname === here.section.href) return null;

  const items = siblings(pathname, 4);
  if (items.length === 0) return null;
  const { section } = here;

  return (
    <aside
      aria-label={`More in ${section.title}`}
      className="no-print mx-auto mt-20 w-full max-w-6xl px-5"
    >
      <div className="reveal border-t border-ink-200 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl text-ink-900 md:text-4xl">More in {section.title}</h2>
          </div>
          <Link
            href={section.href}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-flame-700 hover:text-flame-800"
          >
            <span className="link-underline">All of {section.title}</span>
          </Link>
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="tile tile-live group flex h-full flex-row items-stretch bg-card sm:flex-col"
              >
                <Pane
                  href={item.href}
                  className="w-24 shrink-0 self-stretch sm:aspect-[16/10] sm:w-full"
                />
                <span className="block p-4">
                  <span className="block font-display text-xl leading-tight text-ink-900">
                    {item.title}
                  </span>
                  <span className="mt-1 block text-[15px] leading-snug text-ink-600">
                    {item.desc}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
