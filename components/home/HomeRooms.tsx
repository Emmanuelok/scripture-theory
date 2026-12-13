"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Glyph } from "@/components/ui/Glyph";
import { SECTIONS, type SectionId } from "@/lib/site-map";

/* ──────────────────────────────────────────────────────────────────
   HomeRooms — the whole platform, explained in one interactive block.

   Seven rooms on the left; the selected room opens on the right with
   its groups and first pages. It reads the same site map as the menus,
   so what the home page promises is exactly what the navigation holds.
────────────────────────────────────────────────────────────────── */

const PER_GROUP = 4;

export default function HomeRooms() {
  const [active, setActive] = useState<SectionId>("bible");
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hover = useRef<ReturnType<typeof setTimeout> | null>(null);
  const section = SECTIONS.find((s) => s.id === active) ?? SECTIONS[0];
  const pageCount = (id: SectionId) =>
    new Set(
      SECTIONS.find((s) => s.id === id)!
        .groups.flatMap((g) => g.items)
        .filter((i) => !i.alias)
        .map((i) => i.href),
    ).size;

  function onKey(e: React.KeyboardEvent) {
    const fwd = e.key === "ArrowDown" || e.key === "ArrowRight";
    const back = e.key === "ArrowUp" || e.key === "ArrowLeft";
    if (!fwd && !back) return;
    e.preventDefault();
    const i = SECTIONS.findIndex((s) => s.id === active);
    const next = SECTIONS[(i + (fwd ? 1 : SECTIONS.length - 1)) % SECTIONS.length];
    setActive(next.id);
    refs.current[next.id]?.focus();
  }

  // Hover intent on pointer devices: a pass-over shouldn't flip the panel.
  function onEnter(id: SectionId) {
    if (hover.current) clearTimeout(hover.current);
    hover.current = setTimeout(() => setActive(id), 110);
  }
  function onLeave() {
    if (hover.current) clearTimeout(hover.current);
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:py-28" aria-labelledby="rooms-title">
      <div className="reveal flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <div className="eyebrow">The seven sections</div>
          <h2 id="rooms-title" className="mt-2 font-serif text-4xl leading-tight tracking-tight text-ink-900 md:text-5xl">
            Find your way <span className="gradient-text">around</span>
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-ink-600">
          Everything on the platform lives in one of these sections. The same seven are in the menu on every
          page, so you are never more than two taps from anything.
        </p>
      </div>

      <div className="reveal mt-10 grid gap-4 lg:grid-cols-[19rem_minmax(0,1fr)]">
        {/* Room list — a rail on mobile, a column on desktop */}
        <div
          role="tablist"
          aria-label="Sections"
          aria-orientation="vertical"
          onKeyDown={onKey}
          className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 scrollbar-none lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0"
        >
          {SECTIONS.map((s) => {
            const on = s.id === active;
            return (
              <button
                key={s.id}
                ref={(el) => {
                  refs.current[s.id] = el;
                }}
                role="tab"
                type="button"
                id={`room-tab-${s.id}`}
                aria-selected={on}
                aria-controls="room-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(s.id)}
                onMouseEnter={() => onEnter(s.id)}
                onMouseLeave={onLeave}
                className={[
                  "group flex shrink-0 items-center gap-3 rounded-2xl border px-3.5 py-3 text-start transition-[background-color,border-color,box-shadow] duration-200",
                  on
                    ? "border-ink-900 bg-ink-900 text-ink-50 shadow-lift"
                    : "border-ink-200 bg-card text-ink-900 hover:border-flame-500/60",
                ].join(" ")}
              >
                <span
                  className={[
                    "grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors duration-200",
                    on ? "bg-white/10 text-flame-300" : "bg-flame-50 text-flame-700",
                  ].join(" ")}
                >
                  <Glyph id={s.glyph} size={19} strokeWidth={1.6} />
                </span>
                <span className="min-w-0 lg:flex-1">
                  <span className="block font-serif text-lg leading-tight">{s.title}</span>
                  <span className={`hidden text-xs lg:block ${on ? "text-ink-300" : "text-ink-500"}`}>{s.tagline}</span>
                </span>
                <span className={`tabular hidden text-xs lg:block ${on ? "text-ink-300" : "text-ink-400"}`}>
                  {pageCount(s.id)}
                </span>
              </button>
            );
          })}
        </div>

        {/* The open room */}
        <div
          id="room-panel"
          role="tabpanel"
          aria-labelledby={`room-tab-${section.id}`}
          className="card relative overflow-hidden p-6 md:p-9"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-10 text-flame-500/[0.07]"
          >
            <Glyph id={section.glyph} size={260} strokeWidth={0.8} />
          </span>
          <div key={section.id} className="relative animate-fade-in">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="eyebrow">{section.tagline}</div>
                <h3 className="mt-2 font-serif text-3xl text-ink-900 md:text-4xl">{section.title}</h3>
                <p className="mt-2 max-w-xl leading-relaxed text-ink-600">{section.blurb}</p>
              </div>
              <Link href={section.href} className="btn btn-dark shrink-0">
                Open {section.title}
                <span aria-hidden>→</span>
              </Link>
            </div>

            <div className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
              {section.groups.slice(0, 3).map((group) => (
                <div key={group.id} className="min-w-0">
                  <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink-500">{group.title}</div>
                  <ul className="mt-3 space-y-1">
                    {group.items.slice(0, PER_GROUP).map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-2 transition-colors duration-150 hover:bg-ink-100"
                        >
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-card-subtle text-ink-600 transition-colors duration-150 group-hover:bg-flame-600 group-hover:text-[rgb(var(--on-flame))]">
                            <Glyph id={item.glyph} size={16} strokeWidth={1.6} />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-[15px] text-ink-900">{item.title}</span>
                            <span className="block truncate text-xs text-ink-500">{item.desc}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 text-center lg:text-end">
        <Link
          href="/explore"
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-flame-700 hover:text-flame-800"
        >
          <span className="link-underline">See every page in one directory</span>
          <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">
            →
          </span>
        </Link>
      </div>
    </section>
  );
}
