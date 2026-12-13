"use client";

import { useMemo } from "react";
import { useProfile, type MemoryLevel } from "@/lib/profile";
import { memoryVerses, themeLabels, type Theme } from "@/data/memory";
import { MEMORY_PICK_EVENT } from "@/components/MemoryTrainer";

// ─── Memory progress garden ────────────────────────────────────
// Each verse is a small dot, grouped by theme, coloured by mastery level.
// At a glance you can see where you've planted, where you've watered, and
// where verses have grown into something memorised. All from local profile.
// Every dot is a button: choosing one opens that verse in the trainer below.

const LEVEL_ORDER: Record<MemoryLevel, number> = {
  "reading": 1,
  "first-letters": 2,
  "blanks": 3,
  "recited": 4,
  "mastered": 5,
};

const LEVEL_COLOR: Record<MemoryLevel | "untouched", string> = {
  untouched:       "rgb(255 255 255 / 0.13)",
  "reading":       "rgb(120 113 108)",
  "first-letters": "rgb(249 115 22 / 0.55)",
  "blanks":        "rgb(249 115 22 / 0.8)",
  "recited":       "rgb(254 215 170)",
  "mastered":      "rgb(254 240 199)",
};

const LEVEL_LABEL: Record<MemoryLevel | "untouched", string> = {
  untouched:       "Not started",
  "reading":       "Reading",
  "first-letters": "First letters",
  "blanks":        "Fill the blanks",
  "recited":       "Recited",
  "mastered":      "Mastered",
};

const THEME_ORDER: Theme[] = ["jesus", "gospel", "father", "spirit", "discipleship", "prayer", "comfort", "wisdom", "mission", "love"];

export default function MemoryProgress() {
  const { profile, mounted } = useProfile();

  const byVerse = useMemo(() => {
    const m = new Map<string, MemoryLevel>();
    for (const r of profile.memory ?? []) m.set(r.verseId, r.level);
    return m;
  }, [profile.memory]);

  // Group verses by theme
  const grouped = useMemo(() => {
    const g = new Map<Theme, typeof memoryVerses>();
    for (const v of memoryVerses) {
      if (!g.has(v.theme)) g.set(v.theme, []);
      g.get(v.theme)!.push(v);
    }
    return g;
  }, []);

  const totals = useMemo(() => {
    const total = memoryVerses.length;
    let started = 0;
    let mastered = 0;
    for (const v of memoryVerses) {
      const lvl = byVerse.get(v.id);
      if (lvl) started += 1;
      if (lvl === "mastered" || lvl === "recited") mastered += 1;
    }
    return { total, started, mastered };
  }, [byVerse]);

  if (!mounted) {
    return (
      <div aria-busy="true" className="skeleton h-64 rounded-[2rem]">
        <span className="sr-only">Loading the garden…</span>
      </div>
    );
  }

  const pick = (id: string) => window.dispatchEvent(new CustomEvent(MEMORY_PICK_EVENT, { detail: { id } }));

  return (
    <figure className="surface-night relative overflow-hidden rounded-[2rem] border p-4 shadow-lift md:p-7">
      <span aria-hidden className="night-wash" />
      <div className="relative">
        <figcaption className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
              Memory garden
            </div>
            <h3 className="mt-1 font-serif text-xl text-white md:text-2xl">
              {totals.started > 0 ? (
                <>
                  {totals.started} of {totals.total} verses tended · {totals.mastered} recited or mastered.
                </>
              ) : (
                <>{totals.total} hand-picked verses from across the great themes</>
              )}
            </h3>
          </div>
          <div className="text-xs italic text-white/60">
            Saved on this device, and to your account only if you turn on sync. The reward is
            meeting with God, not keeping a streak.
          </div>
        </figcaption>

        <div className="grid gap-3 md:grid-cols-2">
          {THEME_ORDER.map((theme) => {
            const verses = grouped.get(theme) ?? [];
            if (verses.length === 0) return null;
            const themeStarted = verses.filter((v) => byVerse.has(v.id)).length;
            const themeMastered = verses.filter((v) => {
              const l = byVerse.get(v.id);
              return l === "recited" || l === "mastered";
            }).length;
            return (
              <div key={theme} className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <div className="font-serif text-[15px] text-white">{themeLabels[theme]}</div>
                  <div className="tabular text-[10px] font-medium uppercase tracking-[0.14em] text-white/55">
                    {themeStarted}/{verses.length} started · {themeMastered} learned
                  </div>
                </div>
                <div className="flex flex-wrap gap-0.5">
                  {verses.map((v) => {
                    const level = byVerse.get(v.id);
                    const color = level ? LEVEL_COLOR[level] : LEVEL_COLOR.untouched;
                    const label = `${v.ref} — ${level ? LEVEL_LABEL[level] : LEVEL_LABEL.untouched}`;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => pick(v.id)}
                        title={label}
                        aria-label={`${label}. Practise this verse`}
                        className="group grid h-7 w-7 place-items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                      >
                        <span
                          className="block h-[18px] w-[18px] rounded-[5px] transition-transform duration-150 group-hover:scale-125"
                          style={{
                            background: color,
                            boxShadow: level === "mastered" ? "0 0 10px rgba(254, 240, 199, 0.6)" : undefined,
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/65">
          {(["untouched", "reading", "first-letters", "blanks", "recited", "mastered"] as const).map((l) => (
            <span key={l} className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-[3px]" style={{ background: LEVEL_COLOR[l] }} />
              <span>{LEVEL_LABEL[l]}</span>
            </span>
          ))}
          <span className="basis-full text-white/55 md:ml-auto md:basis-auto">
            Tap a square to practise that verse.
          </span>
        </div>
      </div>
    </figure>
  );
}
