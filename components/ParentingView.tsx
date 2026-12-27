"use client";

import { useState } from "react";
import { useProfile, type Child } from "@/lib/profile";
import { parentingWeek, parentingIntentions } from "@/data/marriage-parenting";
import { toast } from "@/lib/shell";
import { scrollToPractice, usePracticeBegin } from "@/components/practice/PracticeBegin";
import { KeptNote, NightCard, ScriptureQuote, Segmented } from "@/components/practice/parts";

const PRAYER = "parenting-prayer";

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

const WEEKDAY_ORDER = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function ParentingView() {
  const { profile, update, mounted } = useProfile();
  const p = profile.parenting ?? {};
  const today = todayKey();
  const todayName = WEEKDAY_ORDER[new Date().getDay()];
  const [selectedDay, setSelectedDay] = useState<string>(todayName);
  const day = parentingWeek.find((d) => d.weekday === selectedDay) ?? parentingWeek[0];
  const prayedToday = (p.daysLogged ?? []).includes(today);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");

  // "Begin" in the page header: today's prayer.
  usePracticeBegin(() => {
    setSelectedDay(todayName);
    scrollToPractice(PRAYER);
  });

  if (!mounted) return <div className="skeleton h-64 !rounded-3xl" aria-busy="true" />;

  function addChild() {
    if (!name.trim()) return;
    const c: Child = { id: newId(), name: name.trim(), ageOrBirth: age.trim() || undefined };
    update({
      parenting: { ...p, children: [...(p.children ?? []), c], beganAt: p.beganAt ?? new Date().toISOString() },
    });
    setName("");
    setAge("");
  }

  function patchChild(id: string, patch: Partial<Child>) {
    update({
      parenting: {
        ...p,
        children: (p.children ?? []).map((c) => (c.id === id ? { ...c, ...patch } : c)),
      },
    });
  }

  function deleteChild(id: string) {
    if (typeof window !== "undefined" && window.confirm("Remove this child from the prayer list?")) {
      update({ parenting: { ...p, children: (p.children ?? []).filter((c) => c.id !== id) } });
    }
  }

  function prayed() {
    if (prayedToday) return;
    update({
      parenting: { ...p, daysLogged: [today, ...(p.daysLogged ?? [])].slice(0, 366), beganAt: p.beganAt ?? new Date().toISOString() },
    });
    toast("Noted on this device");
  }

  const children = p.children ?? [];

  return (
    <div className="space-y-10">
      <section className="card p-6 md:p-8">
        <h2 className="font-serif text-3xl text-ink-900">My children, by name</h2>
        <p className="mt-2 text-sm text-ink-600">
          Pray for them specifically. The Father knows the hairs of their heads (Luke 12:7).
        </p>
        {children.length > 0 && (
          <ul className="mt-5 space-y-2">
            {children.map((c) => (
              <li key={c.id} className="rounded-2xl border border-ink-200 bg-card-subtle p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-serif text-lg text-ink-900">{c.name}</div>
                    {c.ageOrBirth && <div className="mt-0.5 text-xs text-ink-500">{c.ageOrBirth}</div>}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteChild(c.id)}
                    className="btn btn-ghost btn-sm -mr-2 text-ink-500"
                  >
                    Remove
                  </button>
                </div>
                <label className="mt-2 block">
                  <span className="sr-only">Today's prayer focus for {c.name}</span>
                  <input
                    defaultValue={c.prayerFocus ?? ""}
                    onBlur={(e) => patchChild(c.id, { prayerFocus: e.target.value })}
                    placeholder="Today's prayer focus for this child…"
                    className="input !py-2.5 text-sm"
                  />
                </label>
              </li>
            ))}
          </ul>
        )}
        <form
          className="mt-5 flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            addChild();
          }}
        >
          <label className="min-w-0 flex-1 basis-40">
            <span className="sr-only">Child's name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              autoComplete="off"
              className="input"
            />
          </label>
          <label className="w-full sm:w-40">
            <span className="sr-only">Age (optional)</span>
            <input
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Age (optional)"
              autoComplete="off"
              className="input"
            />
          </label>
          <button type="submit" disabled={!name.trim()} className="btn btn-primary">
            + Add child
          </button>
        </form>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="text-sm text-ink-600">{(p.daysLogged?.length ?? 0)} days prayed.</p>
          <KeptNote>Names are kept on this device unless you choose to sync them, and then they&apos;re locked before they leave it.</KeptNote>
        </div>
      </section>

      <div id={PRAYER} tabIndex={-1} className="scroll-mt-24 space-y-4 outline-none">
        <div>
          <div className="eyebrow mb-2">Pick a day</div>
          <Segmented
            label="Day of the week"
            value={selectedDay}
            onChange={setSelectedDay}
            items={parentingWeek.map((d) => ({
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

          {children.length > 0 && (
            <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.05] p-5">
              <div className="text-[10px] font-medium uppercase tracking-[0.2em] text-[rgb(var(--gold-bright))]">
                Praying for, by name
              </div>
              <ul className="mt-2 space-y-1.5">
                {children.map((c) => (
                  <li key={c.id} className="text-white/90">
                    <span className="font-serif text-lg">{c.name}</span>
                    {c.prayerFocus && <span className="text-white/60"> — {c.prayerFocus}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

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
        <ul className="mt-5 space-y-2">
          {parentingIntentions.map((i) => (
            <li key={i} className="card flex gap-3 !rounded-2xl p-4 leading-relaxed text-ink-900">
              <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-flame-600" />
              <span>{i}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
