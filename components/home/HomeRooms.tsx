"use client";

import Link from "next/link";
import { useState } from "react";
import { Pane, RoomWindow } from "@/components/ui/Glass";
import { SECTIONS, type SectionId } from "@/lib/site-map";
import { ROOM_ORDER } from "@/lib/windows";
import { useUI } from "@/lib/useUI";

/* ──────────────────────────────────────────────────────────────────
   HomeRooms — the seven windows, close up.

   Each window opens to show every page in its room, and each of those
   pages has a small window of its own. It reads the same site map as
   the menus, so what the home page promises is what the menus hold.
────────────────────────────────────────────────────────────────── */

const ROOMS = ROOM_ORDER.map((id) => SECTIONS.find((s) => s.id === id)!);

export default function HomeRooms() {
  const { t } = useUI();
  const [open, setOpen] = useState<SectionId>("bible");
  const room = ROOMS.find((r) => r.id === open)!;
  const items = Array.from(
    new Map(room.groups.flatMap((g) => g.items).map((i) => [i.href, i])).values(),
  );

  return (
    <section data-theme="dark" className="bg-night text-ink-900" aria-labelledby="rooms-title">
      <div className="mx-auto max-w-[90rem] px-5 py-16 md:px-[max(1.25rem,3.5vw)] md:py-24">
        <h2 id="rooms-title" className="max-w-2xl text-4xl leading-[1.02] md:text-6xl">
          Stand under one and see what it holds
        </h2>

        <div
          role="tablist"
          aria-label="The seven rooms"
          className="mt-8 grid grid-cols-7 gap-1.5 md:mt-12 md:gap-4"
          onKeyDown={(e) => {
            const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
            if (!step) return;
            e.preventDefault();
            const next =
              ROOMS[(ROOMS.findIndex((r) => r.id === open) + step + ROOMS.length) % ROOMS.length];
            setOpen(next.id);
            document.getElementById(`room-tab-${next.id}`)?.focus();
          }}
        >
          {ROOMS.map((r) => {
            const on = r.id === open;
            return (
              <button
                key={r.id}
                id={`room-tab-${r.id}`}
                role="tab"
                type="button"
                aria-selected={on}
                aria-controls="room-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setOpen(r.id)}
                className="group flex flex-col items-center gap-2 text-center md:gap-4"
              >
                <RoomWindow
                  room={r.id}
                  className={`lancet w-full transition-opacity duration-500 h-44 md:h-[26rem] ${on ? "" : "opacity-35 group-hover:opacity-80"}`}
                />
                <span
                  className={`max-w-full truncate text-[11px] leading-none md:font-display md:text-2xl ${on ? "font-bold text-gold md:font-normal" : "text-ink-600"}`}
                >
                  {t.nav[r.id]}
                </span>
              </button>
            );
          })}
        </div>

        <div
          id="room-panel"
          role="tabpanel"
          aria-labelledby={`room-tab-${room.id}`}
          className="mt-8 md:mt-12"
        >
          <div className="flex flex-wrap items-end justify-between gap-5">
            <p className="max-w-2xl text-xl leading-snug text-ink-800 md:text-2xl">{room.blurb}</p>
            <Link href={room.href} className="btn btn-primary">
              Open {t.nav[room.id]}
            </Link>
          </div>
          <ul
            key={room.id}
            className="mt-7 grid animate-fade-in grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            {items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="group flex items-center gap-3.5">
                  <Pane href={item.href} className="h-16 w-16 shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-[17px] font-semibold leading-tight group-hover:text-gold">
                      {item.title}
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-[14px] leading-snug text-ink-600">
                      {item.desc}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/explore"
            className="link-underline mt-8 inline-block text-[15px] font-semibold text-gold"
          >
            See every page in one directory
          </Link>
        </div>
      </div>
    </section>
  );
}
