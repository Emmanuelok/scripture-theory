"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { eastersMeet, ETHIOPIAN_MONTHS, feastsCalendar, feastsOf, nextOf, pascha, toEthiopian, type Tradition } from "@/lib/church-years";
import { easterSunday } from "@/lib/calendar";
import { collectFor } from "@/data/collects";
import { useReaderDay } from "@/lib/useToday";
import { glass } from "@/lib/windows";

const HOUSES: { id: Tradition; name: string; who: string; art: string }[] = [
  { id: "western", name: "Western", who: "Most Protestant churches, and Roman Catholics", art: "manger" },
  { id: "orthodox", name: "Orthodox", who: "Greek, Russian, Serbian, Arab and other Eastern churches", art: "stone-away" },
  { id: "ethiopian", name: "Ethiopian", who: "The Tewahedo churches of Ethiopia and Eritrea", art: "ark" },
];
const long = (d: Date, year = false) => d.toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" });

/** Today and what comes next in three of the Church's calendars, and the prayer of the week. */
export default function YearToday({ made }: { made: string }) {
  const day = useReaderDay(made);
  const [house, setHouse] = useState<Tradition>("western");
  const [on, setOn] = useState<Record<Tradition, boolean>>({ western: true, orthodox: false, ethiopian: false });
  const e = toEthiopian(day);
  const week = collectFor(day);
  const y = day.getUTCFullYear();
  const list = useMemo(() => {
    const from = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate());
    return [0, 1].flatMap((n) => feastsOf(house, day.getUTCFullYear() + n)).filter((f) => f.date.getTime() >= from).slice(0, 8);
  }, [house, day]);
  const easters = [y, y + 1].map((n) => ({ n, west: easterSunday(n), east: pascha(n), same: eastersMeet(n) })).find((x) => x.east.getTime() >= day.getTime())!;
  const chosen = HOUSES.filter((h) => on[h.id]).map((h) => h.id);
  const save = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([feastsCalendar(chosen, day)], { type: "text/calendar" }));
    a.download = "church-year.ics";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };

  return (
    <>
      <section className="year-prayer nave mt-6" data-theme="dark" aria-labelledby="week-h">
        <h2 id="week-h" className="font-sans text-base font-medium tracking-normal text-[rgb(var(--gold))]">The prayer of the week: {week.name}</h2>
        <p className="mt-3 max-w-4xl text-pretty font-serif text-[1.45rem] leading-[1.42] text-white md:text-[2rem]">{week.text}</p>
        <p className="mt-4 text-base text-white/70">From The Book of Common Prayer (1979), in the public domain. <Link href="/hours" className="link-underline text-[rgb(var(--gold))]">Pray it with today&rsquo;s psalms</Link></p>
      </section>

      <section className="mt-16" aria-labelledby="houses-h">
        <h2 id="houses-h" className="font-display text-4xl leading-tight text-ink-900 md:text-6xl">One Church, three calendars</h2>
        <ul className="year-houses">
          {HOUSES.map((h) => {
            const n = nextOf(h.id, day);
            return (
              <li key={h.id}>
                <button type="button" aria-pressed={house === h.id} onClick={() => setHouse(h.id)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={glass(h.art)} alt="" width={600} height={800} loading="lazy" />
                  <span className="year-house-words">
                    <b>{h.name}</b>
                    <span>{h.id === "ethiopian" ? `Today is ${ETHIOPIAN_MONTHS[e.month - 1]} ${e.day}, ${e.year}` : h.who}</span>
                    <span className="year-next">{n.in === 0 ? `Today: ${n.name}` : `${n.in === 1 ? "Tomorrow" : `In ${n.in} days`}: ${n.name}`}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <ol className="year-list" aria-live="polite">
          {list.map((f) => (
            <li key={`${f.name}${f.date.getTime()}`}>
              <span className="year-date">{long(f.date)}</span>
              <span><b>{f.name}</b><span>{f.what}</span></span>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink-800">
          {easters.same
            ? `In ${easters.n} East and West keep Easter on the same day, ${long(easters.west)}.`
            : `In ${easters.n} the West keeps Easter on ${long(easters.west)}, and the East on ${long(easters.east)}. Both count from the first full moon of spring, but by two different calendars.`}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          <span className="w-full text-lg text-ink-900">Put the great days in your own calendar</span>
          {HOUSES.map((h) => <button key={h.id} type="button" aria-pressed={on[h.id]} className={`chip ${on[h.id] ? "chip-active" : ""}`} onClick={() => setOn({ ...on, [h.id]: !on[h.id] })}>{h.name}</button>)}
          <button type="button" className="btn btn-primary" disabled={!chosen.length} onClick={save}>Save the calendar file</button>
        </div>
      </section>
    </>
  );
}
