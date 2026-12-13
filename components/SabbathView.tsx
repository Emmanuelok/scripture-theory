"use client";

import Link from "next/link";
import { useProfile, type SabbathPlan } from "@/lib/profile";
import { toast } from "@/lib/shell";
import { Glyph } from "@/components/ui/Glyph";
import { scrollToPractice, usePracticeBegin } from "@/components/practice/PracticeBegin";
import { Field, KeptNote, NightCard, SelectCard } from "@/components/practice/parts";

const PLAN = "sabbath-plan";

const DAY_OPTIONS: { id: NonNullable<SabbathPlan["day"]>; label: string; sub: string }[] = [
  { id: "fri-sat", label: "Friday sundown to Saturday sundown", sub: "The biblical Sabbath." },
  { id: "sat-sun", label: "Saturday sundown to Sunday sundown", sub: "From the eve of the Lord's Day to its end." },
  { id: "sun", label: "Sunday all day", sub: "The Lord's Day rest." },
  { id: "custom", label: "Custom 24 hours", sub: "Whatever faithful rest looks like in your week." },
];

const REST_PRACTICES = [
  "Worship with the gathered church",
  "Long, slow meal with family or friends",
  "Walk somewhere outdoors",
  "Nap without guilt",
  "Read Scripture without an agenda",
  "Read something not work-related",
  "Sing — even alone",
  "Light a candle at the start; extinguish it at the end",
  "Hand-write a letter or note",
  "Play with children or a pet",
  "Visit someone elderly or sick",
  "Cook something slowly",
  "Take communion at home (if cut off from gathered worship)",
];

const ABSTAIN = [
  "Work / paid labor",
  "Shopping / errands",
  "Social media",
  "News",
  "Email",
  "Productivity apps",
  "Striving conversations",
  "Driving (where possible)",
  "Doomscrolling",
  "Self-improvement",
];

function isoWeek(date: Date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

export default function SabbathView() {
  const { profile, update, mounted } = useProfile();
  const s: SabbathPlan = profile.sabbath ?? {};
  const thisWeek = isoWeek(new Date());
  const keptThisWeek = (s.weeksKept ?? []).includes(thisWeek);

  usePracticeBegin(() => scrollToPractice(PLAN));

  if (!mounted) return <div className="skeleton h-64 !rounded-3xl" aria-busy="true" />;

  function patch(p: Partial<SabbathPlan>) {
    update({ sabbath: { ...s, ...p } });
  }

  function toggleList(key: "rhythms" | "abstain", v: string) {
    const list = s[key] ?? [];
    const next = list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
    patch({ [key]: next });
  }

  function markKept() {
    if (keptThisWeek) return;
    patch({ weeksKept: [thisWeek, ...(s.weeksKept ?? [])].slice(0, 104) });
    toast("Noted for this week");
  }

  return (
    <div className="space-y-10">
      <Link
        href="/sabbath/letter"
        className="group flex items-start gap-4 rounded-3xl border border-flame-500/30 bg-flame-50 p-5 transition-colors hover:border-flame-500 md:p-6"
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-card text-flame-700">
          <Glyph id="pen" size={20} strokeWidth={1.6} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">
            Read back · your week
          </span>
          <span className="mt-0.5 block font-serif text-xl text-ink-900 md:text-2xl">
            Open this week's Sabbath letter
          </span>
          <span className="mt-1 block text-sm italic leading-relaxed text-ink-700">
            A pastoral look back at what you walked through, written as a letter and built on this
            device from your own journal, prayers, course, and examens.
          </span>
        </span>
        <span
          aria-hidden
          className="shrink-0 font-serif text-xl text-flame-700 transition-transform group-hover:translate-x-1"
        >
          →
        </span>
      </Link>

      <section id={PLAN} tabIndex={-1} className="card scroll-mt-24 p-6 outline-none md:p-8">
        <h2 className="font-serif text-3xl text-ink-900">When your Sabbath starts and ends</h2>
        <p className="mt-2 text-sm text-ink-600">Choose what is faithful for your life, and then guard it.</p>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {DAY_OPTIONS.map((d) => (
            <SelectCard
              key={d.id}
              selected={s.day === d.id}
              onClick={() => patch({ day: d.id })}
              title={d.label}
              sub={d.sub}
            />
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <Field label="Starts at" htmlFor="sabbath-start">
            <input
              id="sabbath-start"
              type="time"
              value={s.startsAt ?? ""}
              onChange={(e) => patch({ startsAt: e.target.value })}
              className="input"
            />
          </Field>
          <Field label="Ends at" htmlFor="sabbath-end">
            <input
              id="sabbath-end"
              type="time"
              value={s.endsAt ?? ""}
              onChange={(e) => patch({ endsAt: e.target.value })}
              className="input"
            />
          </Field>
        </div>
        <KeptNote className="mt-5">Your plan saves as you go. It stays on this device unless you turn on sync.</KeptNote>
      </section>

      <section className="reveal">
        <h2 className="font-serif text-3xl text-ink-900">What you will stop</h2>
        <p className="mt-2 text-sm text-ink-600">
          Sabbath begins with saying no. Choose which things to stop so that you protect what
          you're saying yes to.
        </p>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {ABSTAIN.map((a) => (
            <li key={a}>
              <SelectCard
                selected={(s.abstain ?? []).includes(a)}
                onClick={() => toggleList("abstain", a)}
                title={<span className="font-sans text-sm">{a}</span>}
                mark
                className="h-full !items-center !py-3"
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="reveal">
        <h2 className="font-serif text-3xl text-ink-900">What you will do instead</h2>
        <p className="mt-2 text-sm text-ink-600">
          Pick a few rather than all of them. The Sabbath is meant to be a generous day, not a
          checklist.
        </p>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {REST_PRACTICES.map((r) => (
            <li key={r}>
              <SelectCard
                selected={(s.rhythms ?? []).includes(r)}
                onClick={() => toggleList("rhythms", r)}
                title={<span className="font-sans text-sm">{r}</span>}
                mark
                className="h-full !items-center !py-3"
              />
            </li>
          ))}
        </ul>
      </section>

      <Field label="Notes for my Sabbath" htmlFor="sabbath-notes">
        <textarea
          id="sabbath-notes"
          value={s.customNotes ?? ""}
          onChange={(e) => patch({ customNotes: e.target.value })}
          rows={3}
          placeholder="What does faithful rest look like in this season? Anything to remember?"
          className="input"
        />
      </Field>

      <NightCard eyebrow="This week" title={thisWeek}>
        <p className="mt-3 max-w-2xl leading-relaxed text-white/75">
          You've logged <strong className="text-white">{s.weeksKept?.length ?? 0}</strong> weeks of
          Sabbath here. The reward is the rest itself, not a streak.
        </p>
        <button
          type="button"
          onClick={markKept}
          disabled={keptThisWeek}
          className={`btn mt-6 ${keptThisWeek ? "btn-night !opacity-100" : "btn-primary"}`}
        >
          {keptThisWeek ? "Kept this week ✓" : "I kept Sabbath this week"}
        </button>
      </NightCard>
    </div>
  );
}
