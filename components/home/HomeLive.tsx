"use client";

import { nested } from "@/lib/quote";
import { useEffect, useState } from "react";
import { Bento, Tile } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import { offices, whichOfficeNow } from "@/data/hours";
import { seasonOn } from "@/lib/calendar";
import { flagEmoji } from "@/lib/flags";
import type { TodayData } from "@/lib/today-data";

/* ──────────────────────────────────────────────────────────────────
   HomeLive — the doors that change with the day: the hour of prayer on
   the reader's clock, the persecuted nation of the month and the season
   of the Christian year, beside the quiet, constant ones.
────────────────────────────────────────────────────────────────── */

export default function HomeLive({ today }: { today: TodayData }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const i = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(i);
  }, []);

  // Until the client clock is known, fall back to morning prayer copy
  // rather than guessing the visitor's timezone from the server's.
  const office = offices.find((o) => o.id === (now ? whichOfficeNow(now) : "morning"))!;
  const { persecuted } = today;
  // From the server's date string, so server and client agree on the season.
  const { season, daysLeft } = seasonOn(new Date(`${today.isoDate}T12:00:00Z`));

  return (
    <section className="mx-auto max-w-6xl px-5 pb-8" aria-labelledby="live-title">
      <div className="reveal mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <div className="eyebrow">Alive today</div>
          <h2
            id="live-title"
            className="mt-2 font-serif text-4xl leading-tight tracking-tight text-ink-900 md:text-5xl"
          >
            The Church is already praying.
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-ink-600">
          These change with the hour, the month and the season, and they are the same for every
          believer, everywhere.
        </p>
      </div>

      <Bento className="reveal">
        <Tile
          href="/hours"
          tone="dark"
          size="hero"
          eyebrow={now ? `Now · ${office.windowLabel}` : "The Daily Office"}
          title={now ? office.name : "Pray the hours"}
          tag={now ? office.altName : "Four short offices"}
          sub={office.description}
          glyph={<Glyph id="hours" size={72} strokeWidth={1} />}
        >
          <div className="mt-2 flex flex-wrap gap-2">
            {offices.map((o) => (
              <span
                key={o.id}
                className={[
                  "border px-2.5 py-1 text-[13px]",
                  now && o.id === office.id
                    ? "border-flame-300 bg-flame-300/15 text-flame-200"
                    : "border-white/10 text-ink-300",
                ].join(" ")}
              >
                {o.name}
              </span>
            ))}
          </div>
        </Tile>

        <Tile
          href="/persecuted"
          size="tall"
          eyebrow="Hebrews 13:3 · this month"
          title={persecuted.name}
          tag="The persecuted Church"
          glyph={<Glyph id="chain" size={40} strokeWidth={1.2} />}
        >
          <div className="text-4xl leading-none" aria-hidden>
            {flagEmoji(persecuted.iso)}
          </div>
          <p className="mt-3 line-clamp-5 text-sm leading-relaxed text-ink-600">
            {persecuted.context}
          </p>
        </Tile>

        <Tile
          href="/calendar"
          size="tall"
          eyebrow="The Christian year"
          title={season.name}
          tag={
            daysLeft > 0
              ? `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`
              : "Last day of the season"
          }
          glyph={<Glyph id="calendar" size={40} strokeWidth={1.2} />}
        >
          <p className="line-clamp-5 font-serif text-[15px] italic leading-relaxed text-ink-700">
            &ldquo;{nested(season.scripture.text)}&rdquo;
          </p>
          <p className="mt-2 text-xs text-ink-500">{season.scripture.ref}</p>
        </Tile>

        <Tile
          href="/secret-place"
          eyebrow="Matthew 6:6"
          title="The Secret Place"
          tag="Private"
          sub="Your journal, prayers and gratitudes stay on this device."
          glyph={<Glyph id="door" size={36} strokeWidth={1.2} />}
        />
        <Tile
          href="/practices"
          eyebrow="Jeremiah 6:16"
          title="Twenty-three practices"
          tag="Old paths"
          sub="Fasting, lament, the examen, Sabbath, forgiveness and more, explained plainly."
          glyph={<Glyph id="flame" size={36} strokeWidth={1.2} />}
        />
        <Tile
          href="/connect"
          eyebrow="Hebrews 10:25"
          title="Find a church"
          tag="Belong"
          sub="A local church near you, where you belong to a family rather than a chat room."
          glyph={<Glyph id="church" size={36} strokeWidth={1.2} />}
        />
      </Bento>
    </section>
  );
}
