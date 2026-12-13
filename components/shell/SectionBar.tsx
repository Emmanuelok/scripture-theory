"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Glyph } from "@/components/ui/Glyph";
import SaveButton from "@/components/ui/SaveButton";
import { locate, type NavItem } from "@/lib/site-map";

/* ──────────────────────────────────────────────────────────────────
   SectionBar — "where am I, and what's next door?"

   A slim strip under the header on every page that belongs to a room.
   Left: the room (a link back to its hub). Middle: the neighbouring
   pages as scrollable chips, the current one lit. Right: Save.

   On a hub it shows the room's highlights; on a leaf page it shows that
   page's siblings. It is generated entirely from lib/site-map.ts, so it
   replaces the hand-built sub-menus that used to exist only in a few
   places (the personal area) — every section now has one.
────────────────────────────────────────────────────────────────── */

const HIDDEN = [/^\/$/, /^\/explore/, /^\/offline/, /^\/admin/, /^\/search/];

export default function SectionBar() {
  const pathname = usePathname() ?? "/";
  const railRef = useRef<HTMLDivElement>(null);

  const here = HIDDEN.some((re) => re.test(pathname)) ? null : locate(pathname);

  // Bring the current chip into view without moving the page.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const current = rail.querySelector<HTMLElement>('[data-current="true"]');
    if (!current) {
      rail.scrollLeft = 0;
      return;
    }
    const target = current.offsetLeft - rail.clientWidth / 2 + current.clientWidth / 2;
    rail.scrollLeft = Math.max(0, target);
  }, [pathname]);

  if (!here) return null;
  const { section, group, item } = here;

  const onHub = pathname === section.href;
  let chips: NavItem[];
  if (onHub) {
    const all = section.groups.flatMap((g) => g.items);
    chips = section.highlights
      .map((href) => all.find((i) => i.href === href))
      .filter((i): i is NavItem => Boolean(i));
  } else {
    chips = group.items;
  }
  // A leaf below a listed page (a chapter, a nation, a course week) lights its parent.
  const currentHref = chips.some((c) => c.href === pathname) ? pathname : item.href;

  return (
    <nav aria-label={`${section.title} section`} className="no-print border-b border-ink-200/70 bg-ink-50/60">
      <div className="mx-auto flex h-12 max-w-6xl items-center gap-2 px-4 md:px-5">
        <Link
          href={section.href}
          className="group flex shrink-0 items-center gap-2 rounded-full py-1 pr-2 text-sm font-medium text-ink-900 hover:text-flame-700"
          aria-label={`${section.title} — section home`}
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-flame-50 text-flame-700 transition-colors group-hover:bg-flame-100">
            <Glyph id={section.glyph} size={15} strokeWidth={1.7} />
          </span>
          <span className="hidden sm:inline">{section.title}</span>
        </Link>
        <span aria-hidden className="h-4 w-px shrink-0 bg-ink-200" />

        <div
          ref={railRef}
          className="mask-fade-r flex min-w-0 flex-1 items-center gap-1 overflow-x-auto scrollbar-none"
        >
          {chips.map((c) => {
            const current = c.href === currentHref;
            return (
              <Link
                key={c.href}
                href={c.href}
                data-current={current}
                aria-current={current ? (c.href === pathname ? "page" : "true") : undefined}
                className={[
                  "shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] transition-colors",
                  current
                    ? "bg-ink-900 font-medium text-ink-50"
                    : "text-ink-600 hover:bg-ink-100 hover:text-ink-900",
                ].join(" ")}
              >
                {c.title}
              </Link>
            );
          })}
          <span aria-hidden className="w-8 shrink-0" />
        </div>

        <SaveButton section={section.title} />
      </div>
    </nav>
  );
}
