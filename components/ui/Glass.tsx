"use client";

import { usePathname } from "next/navigation";
import { glass, roomFor, windowFor } from "@/lib/windows";

/* ──────────────────────────────────────────────────────────────────
   Glass — the windows, as things you can put on a page.

   The pictures are plain SVG files, so they stay sharp at any size,
   cache for good, and cost no JavaScript. The one at the head of a page
   (name.a.svg) carries its own short entrance: its panes light up from
   the middle outward. Browsers skip that for anyone who asks for less
   motion.
────────────────────────────────────────────────────────────────── */

/** An arched window. Decorative: the words beside it say what it is. */
export function Arch({
  name,
  href,
  className = "",
  eager = false,
}: {
  name?: string;
  /** Or give an address, and the window that belongs to it is used. */
  href?: string;
  className?: string;
  eager?: boolean;
}) {
  const src = glass(name ?? windowFor(href ?? "/"));
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      aria-hidden
      width={600}
      height={800}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`arch ${className}`}
    />
  );
}

/** A square or wide cut of a window, taken around its middle. */
export function Pane({
  name,
  href,
  className = "",
}: {
  name?: string;
  href?: string;
  className?: string;
}) {
  return (
    <span aria-hidden className={`pane ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={glass(name ?? windowFor(href ?? "/"))}
        alt=""
        loading="lazy"
        decoding="async"
        width={600}
        height={800}
      />
    </span>
  );
}

/** One of the seven tall windows. */
export function RoomWindow({ room, className = "" }: { room: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={glass(`room-${room}`)}
      alt=""
      aria-hidden
      width={520}
      height={2600}
      decoding="async"
      className={className}
    />
  );
}

/**
 * The window at the head of a page, with its light lying on the floor.
 * Picks the picture from the address, so no page has to name its own.
 */
export function PageWindow({ name }: { name?: string }) {
  const pathname = usePathname() ?? "/";
  const src = `/glass/${name ?? windowFor(pathname)}.a.svg`;
  return (
    <div className="hall-window" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" width={600} height={800} fetchPriority="high" className="hall-glass" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" width={600} height={800} className="hall-light" />
    </div>
  );
}

export { roomFor, windowFor };
