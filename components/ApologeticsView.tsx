"use client";

import { useMemo, useState } from "react";
import { apologetics, topicInfo, apologeticsPosture, type Topic } from "@/data/apologetics";
import { Pane } from "@/components/ui/Glass";
import { QUESTION_WINDOW, pictureFor } from "@/lib/pictures";

export default function ApologeticsView() {
  const [filter, setFilter] = useState<Topic | "all">("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = filter === "all" ? apologetics : apologetics.filter((a) => a.topic === filter);
    if (q.trim()) {
      const s = q.toLowerCase();
      list = list.filter(
        (a) =>
          a.question.toLowerCase().includes(s) ||
          a.oneLine.toLowerCase().includes(s) ||
          a.answer.some((p) => p.toLowerCase().includes(s))
      );
    }
    return list;
  }, [filter, q]);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-flame-300 bg-flame-50/60 p-6 md:p-8">
        <h2 className="font-serif text-2xl text-ink-900">{apologeticsPosture.title}</h2>
        {apologeticsPosture.body.map((p, i) => (
          <p key={i} className="mt-3 text-ink-700 leading-relaxed">{p}</p>
        ))}
      </section>

      <section>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search the questions"
          aria-label="Search the questions"
          className="w-full rounded-2xl border border-ink-300 bg-card px-4 py-3 text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-flame-500"
        />
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Pill active={filter === "all"} onClick={() => setFilter("all")}>
            All ({apologetics.length})
          </Pill>
          {(Object.entries(topicInfo) as [Topic, typeof topicInfo.god][]).map(([id, info]) => (
            <Pill key={id} active={filter === id} onClick={() => setFilter(id)}>
              {info.label}
            </Pill>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        {filtered.map((a) => (
          <details
            key={a.id}
            open={open === a.id}
            onToggle={(e) => {
              if ((e.target as HTMLDetailsElement).open) setOpen(a.id);
              else if (open === a.id) setOpen(null);
            }}
            className="group border border-ink-200 bg-card open:border-ink-900"
          >
            <summary className="grid cursor-pointer list-none grid-cols-[5.5rem_minmax(0,1fr)] md:grid-cols-[8.5rem_minmax(0,1fr)_auto]">
              <Pane name={QUESTION_WINDOW[a.id] ?? pictureFor({ title: a.question })} className="h-full min-h-[8.5rem]" />
              <div className="p-4 md:p-6">
                <div className="text-[15px] font-medium text-flame-700">{topicInfo[a.topic].label}</div>
                <div className="mt-1 font-display text-xl leading-tight text-ink-900 md:text-[1.7rem]">{a.question}</div>
                <p className="mt-2 text-[15px] leading-snug text-ink-700 md:text-base">{a.oneLine}</p>
              </div>
              <span aria-hidden className="hidden self-center pr-6 text-3xl font-light text-ink-500 transition-transform group-open:rotate-45 md:block">+</span>
            </summary>
            <div className="max-w-3xl space-y-3 border-t border-ink-200 p-5 text-[1.0625rem] leading-relaxed text-ink-800 md:p-8">
              {a.answer.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              <div className="mt-3 pt-3 border-t border-ink-200">
                <div className="text-[13px] text-flame-700">Scripture</div>
                <p className="text-sm text-ink-700 mt-1">{a.scripture.join(" · ")}</p>
              </div>
            </div>
          </details>
        ))}
        {filtered.length === 0 && (
          <p className="text-ink-500 text-sm">
            Nothing matches. Try a different word or clear the filter.
          </p>
        )}
      </section>
    </div>
  );
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`min-h-[2.5rem] px-4 py-1.5 text-sm ${
 active
 ? "bg-flame-600 text-[rgb(var(--on-flame))]"
 : "border border-ink-300 text-ink-700 hover:border-ink-900"
 }`}
    >
      {children}
    </button>
  );
}
