"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useProfile } from "@/lib/profile";
import { useUI } from "@/lib/useUI";
import { homeHero } from "@/data/homepage-i18n";
import { locales, type LocaleCode } from "@/data/gospel-i18n";
import { getSection } from "@/lib/site-map";
import { ROOM_ORDER } from "@/lib/windows";
import { HALL, type HallHour } from "@/data/hall";

/* ──────────────────────────────────────────────────────────────────
   HomeHero — the hall.

   Seven windows, one for each room, in the order of the days of
   creation. The hall opens dark, then its windows light one after
   another, and their colours fall across the floor. Which light it is
   depends on the visitor's own clock: morning, midday, evening, or
   the moon. Rest a hand on a window and its colour fills the room.

   How it works: two pictures of the same hall, one unlit and one lit.
   The lit picture is shown seven times, each time through a soft
   stencil of one window and the patch of floor its light reaches
   (data/hall.ts, measured from the 3D scene the pictures came from).
   With no JavaScript the lit hall is simply there.
────────────────────────────────────────────────────────────────── */

type Shape = "l" | "p";

function hourNow(d = new Date()): HallHour {
  const h = d.getHours();
  if (h >= 5 && h < 10) return "morning";
  if (h >= 10 && h < 16) return "day";
  if (h >= 16 && h < 20) return "evening";
  return "night";
}

function stencil(hour: HallHour, shape: Shape, i: number): string {
  const w = HALL[hour][shape][i];
  const h = shape === "l" ? 56.25 : 177.78;
  const pts = (p: number[][]) => p.map(([x, y]) => `${x},${((y * h) / 100).toFixed(2)}`).join(" ");
  const pad = shape === "l" ? 1.1 : 2.4;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ${h}" preserveAspectRatio="none">` +
    `<filter id="b" x="-60%" y="-20%" width="220%" height="140%"><feGaussianBlur stdDeviation="${pad * 0.6}"/></filter>` +
    `<g filter="url(#b)" stroke="#fff" stroke-width="${pad * 2.4}" stroke-linejoin="round" fill="#fff"><polygon points="${pts(w.w)}"/><polygon points="${pts(w.f)}"/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export default function HomeHero() {
  const { profile, mounted } = useProfile();
  const { t: ui } = useUI();
  const locale: LocaleCode =
    ((profile.locale as LocaleCode) ?? "en") in homeHero
      ? ((profile.locale as LocaleCode) ?? "en")
      : "en";
  const t = homeHero[locale];
  const dir = locales[locale].meta.dir;

  const [scene, setScene] = useState<{ hour: HallHour; shape: Shape; ready: boolean } | null>(null);
  const [near, setNear] = useState<number | null>(null);
  const away = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const wide = window.matchMedia("(min-aspect-ratio: 4/5)");
    const hour = hourNow();
    let live = true;
    const choose = () => {
      const shape: Shape = wide.matches ? "l" : "p";
      const img = new Image();
      img.src = `/hall/${hour}-${shape}.webp`;
      const go = () => live && setScene({ hour, shape, ready: true });
      if (img.decode) img.decode().then(go, go);
      else img.onload = go;
    };
    choose();
    wide.addEventListener("change", choose);
    return () => {
      live = false;
      wide.removeEventListener("change", choose);
    };
  }, []);

  const enter = (i: number) => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    if (away.current) clearTimeout(away.current);
    setNear(i);
  };
  const leave = () => {
    if (away.current) clearTimeout(away.current);
    away.current = setTimeout(() => setNear(null), 120);
  };

  const pic = scene ? `/hall/${scene.hour}-${scene.shape}.webp` : null;

  return (
    <section
      data-theme="dark"
      className="hall-front text-ink-900"
      dir={mounted ? dir : "ltr"}
      data-near={near === null ? undefined : "yes"}
      suppressHydrationWarning
    >
      <div className="hall-stage" dir="ltr">
        <picture>
          <source media="(min-aspect-ratio: 4/5)" srcSet="/hall/dark-l.webp" />
          <img src="/hall/dark-p.webp" alt="" className="hall-pic" fetchPriority="high" />
        </picture>
        <noscript>
          <picture>
            <source media="(min-aspect-ratio: 4/5)" srcSet="/hall/day-l.webp" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hall/day-p.webp" alt="" className="hall-pic" />
          </picture>
        </noscript>
        {scene &&
          ROOM_ORDER.map((id, i) => (
            <div
              key={`${scene.hour}${scene.shape}${id}`}
              aria-hidden
              className={`hall-lit ${near === null ? "" : near === i ? "is-near" : "is-far"}`}
              style={
                {
                  backgroundImage: `url(${pic})`,
                  WebkitMaskImage: stencil(scene.hour, scene.shape, i),
                  maskImage: stencil(scene.hour, scene.shape, i),
                  "--i": i,
                } as CSSProperties
              }
            />
          ))}
        {scene && (
          <div
            aria-hidden
            className="hall-pic hall-full"
            style={{ backgroundImage: `url(${pic})` }}
          />
        )}

        {/* The doors: each window is a link to its room */}
        <nav aria-label="Parts of ScriptureID">
          {(["l", "p"] as Shape[]).map((shape) => (
            <ul key={shape} className={`hall-doors hall-doors-${shape}`}>
              {ROOM_ORDER.map((id, i) => {
                const [[x0, y0], [x1], [, y1]] = HALL.day[shape][i].w;
                if ((x0 + x1) / 2 < 0 || (x0 + x1) / 2 > 100) return null;
                return (
                  <li key={id}>
                    <Link
                      href={getSection(id).href}
                      className="hall-door"
                      style={{
                        left: `${x0}%`,
                        top: `${y0}%`,
                        width: `${x1 - x0}%`,
                        height: `${y1 - y0}%`,
                      }}
                      onMouseEnter={() => enter(i)}
                      onMouseLeave={leave}
                      onFocus={() => setNear(i)}
                      onBlur={leave}
                    >
                      <span>{ui.nav[id]}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ))}
        </nav>
      </div>

      <div className="hall-title">
        <h1 className="display text-balance">{t.hall}</h1>
        <p className="mt-4 max-w-[21rem] text-[1.08rem] leading-relaxed text-ink-700 md:mt-6 md:text-[1.25rem]">
          {t.h1Lead} {t.h1Name}
          {t.h1Trail}
        </p>
        <div className="hall-ways">
          <Link href="/bible/john/3" className="btn btn-primary btn-lg">
            {t.heroBible}
          </Link>
          <Link href="/today" className="btn btn-night btn-lg">
            {t.heroToday}
          </Link>
        </div>
      </div>
    </section>
  );
}
