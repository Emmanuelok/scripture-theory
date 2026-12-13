"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Glyph } from "@/components/ui/Glyph";
import { locate, siblings } from "@/lib/site-map";

/* ──────────────────────────────────────────────────────────────────
   MoreInSection — "keep going" at the foot of every page that lives in
   a room. No page is a dead end: the reader always has the neighbouring
   pages and the way back to the room one tap away.

   Mounted once in the root layout; hidden on the home page, the hubs
   (which are already directories) and anything outside the rooms.
────────────────────────────────────────────────────────────────── */

const HIDDEN = [/^\/$/, /^\/explore/, /^\/saved/, /^\/search/, /^\/offline/, /^\/admin/, /^\/account/, /^\/onboarding/];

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
    <aside aria-label={`More in ${section.title}`} className="no-print mx-auto mt-20 w-full max-w-6xl px-5">
      <div className="reveal border-t border-ink-200 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow">Keep going</div>
            <h2 className="mt-2 font-serif text-2xl text-ink-900 md:text-3xl">More in {section.title}</h2>
          </div>
          <Link
            href={section.href}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-flame-700 hover:text-flame-800"
          >
            <span className="link-underline">All of {section.title}</span>
            <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="card card-hover group flex h-full flex-col p-5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25"
              >
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-flame-50 text-flame-700 transition-colors duration-300 group-hover:bg-flame-600 group-hover:text-[rgb(var(--on-flame))]">
                  <Glyph id={item.glyph} size={19} strokeWidth={1.6} />
                </span>
                <span className="mt-4 font-serif text-lg leading-snug text-ink-900">{item.title}</span>
                <span className="mt-1.5 text-sm leading-relaxed text-ink-600">{item.desc}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
