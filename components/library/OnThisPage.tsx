"use client";

import { useEffect, useRef, useState } from "react";

export type TocItem = { id: string; label: string; hint?: string };

/**
 * OnThisPage — the in-page table of contents for long reading pages.
 *
 * One element, two shapes: a sticky chip rail under the header on small
 * screens, a sticky column beside the text on large ones. The section in
 * view is lit as the reader scrolls. Place it as a direct child of the
 * (grid) wrapper that also holds the article, so it can stay stuck for
 * the whole length of the page.
 */
export default function OnThisPage({
  items,
  title = "On this page",
  children,
}: {
  items: TocItem[];
  title?: string;
  /** Extra controls shown under the list on wide screens (print, expand all…). */
  children?: React.ReactNode;
}) {
  const [active, setActive] = useState<string | null>(items[0]?.id ?? null);
  const railRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      // The line a heading must cross to count as "current": a little below
      // the sticky header (and this rail, on small screens).
      const line = window.innerHeight * 0.28;
      let current: string | null = items[0]?.id ?? null;
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= line) current = item.id;
      }
      // At the very end of the page the last section may never reach the line.
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atEnd && items.length) current = items[items.length - 1].id;
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [items]);

  // Keep the lit chip in view on the horizontal rail (small screens).
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || rail.scrollWidth <= rail.clientWidth) return;
    const chip = rail.querySelector<HTMLElement>('[aria-current="location"]');
    if (!chip) return;
    rail.scrollTo({ left: Math.max(0, chip.offsetLeft - rail.clientWidth / 2 + chip.clientWidth / 2), behavior: "smooth" });
  }, [active]);

  if (items.length === 0) return null;

  return (
    <nav
      aria-label={title}
      className={[
        "no-print surface-glass sticky top-[var(--header-h)] z-20 -mx-5 border-y border-ink-200/70 px-5 py-2.5",
        "lg:top-[calc(var(--header-h)+1.5rem)] lg:mx-0 lg:max-h-[calc(100vh-var(--header-h)-3rem)] lg:self-start lg:overflow-y-auto",
        "lg:border-0 lg:bg-transparent lg:p-0 lg:[backdrop-filter:none]",
      ].join(" ")}
    >
      <div className="eyebrow hidden lg:block">{title}</div>
      <ul
        ref={railRef}
        className="mask-fade-r flex gap-1.5 overflow-x-auto scrollbar-none lg:mt-4 lg:block lg:space-y-0.5 lg:overflow-visible lg:border-l lg:border-ink-200 lg:[mask-image:none] lg:[-webkit-mask-image:none]"
      >
        {items.map((item) => {
          const on = active === item.id;
          return (
            <li key={item.id} className="shrink-0 lg:-ml-px">
              <a
                href={`#${item.id}`}
                aria-current={on ? "location" : undefined}
                className={[
                  "chip !py-2 lg:!rounded-none lg:!border-0 lg:!border-l-2 lg:!bg-transparent lg:!px-4 lg:!py-1.5",
                  "lg:flex lg:w-full lg:!whitespace-normal lg:text-[13px] lg:leading-snug",
                  on
                    ? "chip-active lg:!border-flame-500 lg:!text-ink-900 lg:font-medium"
                    : "lg:!border-transparent lg:!text-ink-600 lg:hover:!border-ink-300 lg:hover:!text-ink-900",
                ].join(" ")}
              >
                <span>{item.label}</span>
                {item.hint && <span className="hidden text-[11px] text-ink-400 lg:ml-auto lg:block lg:pl-2">{item.hint}</span>}
              </a>
            </li>
          );
        })}
        <li aria-hidden className="w-8 shrink-0 lg:hidden" />
      </ul>
      {children && <div className="mt-6 hidden flex-col items-start gap-2 lg:flex">{children}</div>}
    </nav>
  );
}
