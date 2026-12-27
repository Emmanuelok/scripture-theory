"use client";

import { useState } from "react";
import { localDayKey } from "@/lib/date-helpers";
import { useProfile } from "@/lib/profile";
import { marriageWeek, marriageIntentions } from "@/data/marriage-parenting";
import { toast } from "@/lib/shell";
import { scrollToPractice, usePracticeBegin } from "@/components/practice/PracticeBegin";
import { Field, KeptNote, NightCard, ScriptureQuote, Segmented, SelectCard } from "@/components/practice/parts";

const PRAYER = "marriage-prayer";

function todayKey() {
  return localDayKey();
}

const WEEKDAY_ORDER = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function MarriageView() {
  const { profile, update, mounted } = useProfile();
  const m = profile.marriage ?? {};
  const today = todayKey();
  const todayName = WEEKDAY_ORDER[new Date().getDay()];
  const [selectedDay, setSelectedDay] = useState<string>(todayName);
  const day = marriageWeek.find((d) => d.weekday === selectedDay) ?? marriageWeek[0];
  const prayedToday = (m.daysLogged ?? []).includes(today);

  const [partner, setPartner] = useState(m.partnerName ?? "");
  const [anniversary, setAnniversary] = useState(m.anniversary ?? "");

  function savePartner() {
    update({
      marriage: { ...m, partnerName: partner.trim() || undefined, anniversary: anniversary || undefined, beganAt: m.beganAt ?? new Date().toISOString() },
    });
  }

  function prayed() {
    if (prayedToday) return;
    update({
      marriage: {
        ...m,
        daysLogged: [today, ...(m.daysLogged ?? [])].slice(0, 366),
        beganAt: m.beganAt ?? new Date().toISOString(),
      },
    });
    toast("Noted on this device");
  }

  function toggleIntention(text: string) {
    const list = m.intentions ?? [];
    const next = list.includes(text) ? list.filter((x) => x !== text) : [...list, text];
    update({ marriage: { ...m, intentions: next, beganAt: m.beganAt ?? new Date().toISOString() } });
  }

  // "Begin" in the page header: today's prayer.
  usePracticeBegin(() => {
    setSelectedDay(todayName);
    scrollToPractice(PRAYER);
  });

  if (!mounted) return <div className="skeleton h-64 !rounded-3xl" aria-busy="true" />;

  return (
    <div className="space-y-10">
      <section className="card p-6 md:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="My spouse" htmlFor="marriage-spouse">
            <input
              id="marriage-spouse"
              value={partner}
              onChange={(e) => setPartner(e.target.value)}
              onBlur={savePartner}
              placeholder="Their name"
              autoComplete="off"
              className="input"
            />
          </Field>
          <Field label="Anniversary (optional)" htmlFor="marriage-anniversary">
            <input
              id="marriage-anniversary"
              type="date"
              value={anniversary}
              onChange={(e) => setAnniversary(e.target.value)}
              onBlur={savePartner}
              className="input"
            />
          </Field>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="text-sm text-ink-600">
            {(m.daysLogged?.length ?? 0)} days prayed{m.partnerName ? ` for ${m.partnerName}` : ""}.
          </p>
          <KeptNote>Stays on this device unless you choose to sync it, and then it's locked first.</KeptNote>
        </div>
      </section>

      <div id={PRAYER} tabIndex={-1} className="scroll-mt-24 space-y-4 outline-none">
        <div>
          <div className="eyebrow mb-2">Pick a day</div>
          <Segmented
            label="Day of the week"
            value={selectedDay}
            onChange={setSelectedDay}
            items={marriageWeek.map((d) => ({
              id: d.weekday,
              label: d.weekday === todayName ? `${d.weekday} · today` : d.weekday,
            }))}
          />
        </div>

        <NightCard eyebrow={`${day.weekday} · ${day.focus}`}>
          <ScriptureQuote
            className="mt-4"
            tone="night"
            size="lg"
            text={day.scripture.text}
            reference={day.scripture.ref}
          />
          <p className="mt-7 max-w-2xl font-serif text-lg italic leading-relaxed text-white/85">"{day.prayer}"</p>

          <button
            type="button"
            onClick={prayed}
            disabled={prayedToday}
            className={`btn mt-8 ${prayedToday ? "btn-night !opacity-100" : "btn-primary"}`}
          >
            {prayedToday ? "Prayed today ✓" : "I prayed today"}
          </button>
        </NightCard>
      </div>

      <section className="reveal">
        <h2 className="font-serif text-3xl text-ink-900">Intentions before the Lord</h2>
        <p className="mt-2 text-sm text-ink-600">
          Marriage vows are made once, but intentions are renewed each week. Choose the ones you'll commit to.
        </p>
        <ul className="mt-5 space-y-2">
          {marriageIntentions.map((i) => (
            <li key={i}>
              <SelectCard
                selected={(m.intentions ?? []).includes(i)}
                onClick={() => toggleIntention(i)}
                title={<span className="font-sans text-[0.95rem] leading-relaxed">{i}</span>}
                mark
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
