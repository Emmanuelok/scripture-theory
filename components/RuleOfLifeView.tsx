"use client";

import { useState } from "react";
import Link from "next/link";
import { useProfile, type RuleDiscipline, type RuleOfLife } from "@/lib/profile";
import { disciplines, ruleIntro, sampleRules } from "@/data/rule";
import { toast } from "@/lib/shell";
import { scrollToPractice, usePracticeBegin } from "@/components/practice/PracticeBegin";
import { KeptNote, ScriptureQuote, Segmented, SelectCard } from "@/components/practice/parts";

type Tab = "today" | "build" | "library";
const TABS = "rule-tabs";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export default function RuleOfLifeView() {
  const { profile, update, mounted } = useProfile();
  const rule: RuleOfLife = profile.rule ?? { daily: [], weekly: [], monthly: [], log: {} };
  const [tab, setTab] = useState<Tab>("today");
  const hasRule = (rule.daily?.length ?? 0) + (rule.weekly?.length ?? 0) + (rule.monthly?.length ?? 0) > 0;

  // "Begin" in the page header: today's practices if a rule exists, otherwise start building.
  usePracticeBegin(() => {
    if (hasRule) {
      setTab("today");
      scrollToPractice(TABS);
    } else {
      scrollToPractice();
    }
  });

  if (!mounted) return <div className="skeleton h-64 !rounded-3xl" aria-busy="true" />;

  function toggle(cadence: "daily" | "weekly" | "monthly", id: RuleDiscipline) {
    const list = rule[cadence] ?? [];
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    update({ rule: { ...rule, [cadence]: next, startedAt: rule.startedAt ?? new Date().toISOString() } });
  }

  function markDone(id: RuleDiscipline) {
    const today = todayKey();
    const log = { ...(rule.log ?? {}) };
    const existing = log[id] ?? [];
    if (existing.includes(today)) {
      log[id] = existing.filter((d) => d !== today);
    } else {
      log[id] = [today, ...existing].slice(0, 365);
    }
    update({ rule: { ...rule, log } });
  }

  function applySample(s: typeof sampleRules[number]) {
    update({
      rule: {
        ...rule,
        daily: s.daily,
        weekly: s.weekly,
        monthly: s.monthly,
        startedAt: rule.startedAt ?? new Date().toISOString(),
      },
    });
    setTab("today");
    toast(`“${s.name}” is now your rule`);
  }

  return (
    <div className="space-y-8">
      {!hasRule && (
        <section className="card p-6 md:p-10">
          <h2 className="font-serif text-3xl leading-tight text-ink-900 md:text-4xl">{ruleIntro.title}</h2>
          {ruleIntro.body.map((p, i) => (
            <p key={i} className="mt-4 max-w-prose leading-relaxed text-ink-700">
              {p}
            </p>
          ))}
          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            {sampleRules.map((s) => (
              <button
                key={s.name}
                type="button"
                onClick={() => applySample(s)}
                className="card-subtle card-hover flex flex-col p-5 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25"
              >
                <span className="font-serif text-lg leading-snug text-ink-900">{s.name}</span>
                <span className="mt-1 text-xs text-flame-700">{s.forWhom}</span>
                <span className="mt-3 flex-1 text-sm leading-relaxed text-ink-700">{s.body}</span>
                <span className="mt-4 text-xs font-medium text-flame-700">Use this →</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <div id={TABS} tabIndex={-1} className="scroll-mt-24 outline-none">
        <Segmented<Tab>
          label="Rule of life"
          value={tab}
          onChange={setTab}
          items={[
            { id: "today", label: "Today" },
            { id: "build", label: "My rule" },
            { id: "library", label: "Library" },
          ]}
        />
      </div>

      {tab === "today" && hasRule && (
        <CadenceList
          title="Today"
          ids={rule.daily ?? []}
          log={rule.log ?? {}}
          onToggle={markDone}
          empty="No daily practices set yet. Open My rule."
        />
      )}

      {tab === "today" && !hasRule && (
        <div className="card-subtle p-5 text-sm leading-relaxed text-ink-600">
          Pick a sample rule above or build your own, then come back here.
          <div className="mt-3">
            <button type="button" onClick={() => setTab("build")} className="btn btn-outline btn-sm">
              Build my rule →
            </button>
          </div>
        </div>
      )}

      {tab === "today" && hasRule && (
        <>
          <CadenceList
            title="This week"
            ids={rule.weekly ?? []}
            log={rule.log ?? {}}
            onToggle={markDone}
            empty="No weekly practices set."
          />
          <CadenceList
            title="This month"
            ids={rule.monthly ?? []}
            log={rule.log ?? {}}
            onToggle={markDone}
            empty="No monthly practices set."
          />
        </>
      )}

      {tab === "build" && (
        <section className="space-y-8">
          {(["daily", "weekly", "monthly"] as const).map((cadence) => (
            <div key={cadence}>
              <h2 className="font-serif text-2xl capitalize text-ink-900">{cadence}</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {disciplines
                  .filter((d) => d.cadence.includes(cadence))
                  .map((d) => (
                    <li key={d.id}>
                      <SelectCard
                        selected={(rule[cadence] ?? []).includes(d.id)}
                        onClick={() => toggle(cadence, d.id)}
                        title={d.name}
                        sub={d.short}
                        mark
                        className="h-full"
                      />
                    </li>
                  ))}
              </ul>
            </div>
          ))}

          {hasRule && (
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined" && window.confirm("Clear your whole rule of life?")) {
                  update({ rule: { daily: [], weekly: [], monthly: [], log: {} } });
                }
              }}
              className="btn btn-ghost btn-sm -ml-2 text-ink-500"
            >
              Clear my rule
            </button>
          )}
        </section>
      )}

      {tab === "library" && (
        <section className="space-y-3">
          {disciplines.map((d) => (
            <details
              key={d.id}
              className="group rounded-2xl border border-ink-200 bg-card open:border-flame-500/70 open:shadow-soft"
            >
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 rounded-2xl p-5 [&::-webkit-details-marker]:hidden">
                <div>
                  <div className="font-serif text-lg text-ink-900">{d.name}</div>
                  <div className="mt-0.5 text-xs text-ink-500">{d.short}</div>
                </div>
                <span className="shrink-0 text-xs text-flame-700 group-open:hidden">Open →</span>
                <span className="hidden shrink-0 text-xs text-flame-700 group-open:inline">Close ↑</span>
              </summary>
              <div className="space-y-4 px-5 pb-5 text-sm">
                <p className="max-w-prose leading-relaxed text-ink-700">{d.why}</p>
                <div>
                  <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">Practices</div>
                  <ul className="mt-2 space-y-1.5 text-ink-700">
                    {d.practices.map((p, i) => (
                      <li key={i} className="flex gap-2.5 leading-relaxed">
                        <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-flame-600" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <ScriptureQuote
                  size="sm"
                  className="border-l-2 border-flame-500/60 pl-4"
                  text={d.scripture.text}
                  reference={d.scripture.ref}
                />
              </div>
            </details>
          ))}
        </section>
      )}

      <KeptNote>
        Your rule is kept on this device. If you turn on sync, it&apos;s also saved to your account.{" "}
        <Link href="/secret-place" className="link-underline text-flame-700">
          Open the Secret Place
        </Link>{" "}
        for the journal that pairs with it.
      </KeptNote>
    </div>
  );
}

function CadenceList({
  title,
  ids,
  log,
  onToggle,
  empty,
}: {
  title: string;
  ids: RuleDiscipline[];
  log: Record<string, string[]>;
  onToggle: (id: RuleDiscipline) => void;
  empty: string;
}) {
  const today = todayKey();
  if (ids.length === 0) {
    return (
      <section>
        <h2 className="font-serif text-2xl text-ink-900">{title}</h2>
        <p className="mt-2 text-sm text-ink-500">{empty}</p>
      </section>
    );
  }
  return (
    <section>
      <h2 className="font-serif text-2xl text-ink-900">{title}</h2>
      <ul className="mt-3 space-y-2">
        {ids.map((id) => {
          const d = disciplines.find((x) => x.id === id);
          if (!d) return null;
          const done = (log[id] ?? []).includes(today);
          return (
            <li key={id} className="card flex flex-wrap items-center justify-between gap-3 !rounded-2xl p-4">
              <div className="min-w-0">
                <div className="font-serif text-[1.05rem] text-ink-900">{d.name}</div>
                <div className="mt-0.5 text-xs leading-relaxed text-ink-500">{d.short}</div>
              </div>
              <button
                type="button"
                onClick={() => onToggle(id)}
                aria-pressed={done}
                className={`btn btn-sm min-h-[40px] shrink-0 ${done ? "btn-primary" : "btn-outline"}`}
              >
                {done ? "Done today ✓" : "Mark done"}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
