"use client";

import { ScriptureQuote } from "@/components/practice/parts";
import { Arch } from "@/components/ui/Glass";
import { Section } from "@/components/ui/kit";
import { feastOn, fmtFullDate, nextFeastWithin, seasonOn } from "@/lib/calendar";
import { FEAST_WINDOW, SEASON_WINDOW } from "@/lib/pictures";
import { useReaderDay } from "@/lib/useToday";

/** The season (or the feast) of the reader's own day. */
export function SeasonToday({ made }: { made: string }) {
  const now = useReaderDay(made);
  const today = seasonOn(now);
  const feastToday = feastOn(now);
  const focus = feastToday ?? today.season;
  return (
      <article className="surface-night mt-6 grid items-center gap-8 border p-7 md:grid-cols-[minmax(0,1fr)_14rem] md:gap-12 md:p-10">
        <div className="relative">
          <div className="text-sm font-medium text-[rgb(var(--gold-bright))]">
            {feastToday ? `Feast · ${feastToday.name}` : "Today · " + today.season.name}
          </div>
          <h2 className="mt-3 max-w-3xl text-balance font-serif text-3xl leading-tight text-white md:text-[2.6rem]">
            {feastToday ? feastToday.tagline : today.season.tagline}
          </h2>
          <ScriptureQuote
            tone="night"
            size="sm"
            className="mt-5 max-w-2xl border-l-2 border-[rgb(var(--gold)/0.6)] pl-4"
            text={focus.scripture.text}
            reference={focus.scripture.ref}
          />
          {!feastToday && (
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{today.season.about}</p>
          )}
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <div className="bg-white/[0.07] p-6">
              <div className="text-sm font-medium text-[rgb(var(--gold-bright))]">
                Pray today
              </div>
              <ul className="mt-2.5 space-y-2 text-base text-white/85">
                {today.season.pray.slice(0, 2).map((p, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[rgb(var(--gold-bright))]" />
                    <span className="italic leading-relaxed">{p}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white/[0.07] p-6">
              <div className="text-sm font-medium text-[rgb(var(--gold-bright))]">
                Practice this week
              </div>
              <ul className="mt-2.5 space-y-2 text-base text-white/85">
                {today.season.practices.slice(0, 2).map((p, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[rgb(var(--gold-bright))]" />
                    <span className="leading-relaxed">{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <Arch
            name={(feastToday ? FEAST_WINDOW[feastToday.id] : SEASON_WINDOW[today.season.id]) ?? "calendar"}
            eager
            className="order-first w-36 md:order-none md:w-full"
          />
      </article>
  );
}

export function ComingUp({ made }: { made: string }) {
  const next = nextFeastWithin(useReaderDay(made), 60);
  if (!next) return null;
  return (
        <Section
          title="Coming up"
          action={
            <p className="text-sm italic text-ink-500">
              {next.in === 1 ? "Tomorrow" : `${next.in} days from today`}
            </p>
          }
        >
          <div className="card relative overflow-hidden p-6 md:p-8">
            <Arch name={FEAST_WINDOW[next.feast.id] ?? "calendar"} className="absolute right-5 top-5 hidden w-28 sm:block" />
            <div className="eyebrow">{fmtFullDate(next.on)}</div>
            <h3 className="mt-2 font-serif text-2xl leading-tight text-ink-900 md:text-3xl">{next.feast.name}</h3>
            <p className="mt-1 max-w-2xl text-ink-600">{next.feast.tagline}</p>
            <ScriptureQuote
              size="sm"
              className="mt-4 max-w-2xl border-l-2 border-flame-500/60 pl-4"
              text={next.feast.scripture.text}
              reference={next.feast.scripture.ref}
            />
          </div>
        </Section>
  );
}
