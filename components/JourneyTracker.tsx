"use client";

import { useEffect, useMemo, useState } from "react";
import {
  useProfile,
  type DiscipleRecord,
  type JourneyEvent,
  type JourneyEventType,
  type JourneyStage,
} from "@/lib/profile";
import { toast } from "@/lib/shell";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import { JOURNEY_OPEN_EVENT } from "@/components/DiscipleshipStations";

const STAGES: { id: JourneyStage; label: string; glyph: GlyphId; blurb: string }[] = [
  {
    id: "outside",
    label: "Praying for them",
    glyph: "hands",
    blurb: "Not yet a believer. We are praying for them and being a friend.",
  },
  {
    id: "conversation",
    label: "Conversation begun",
    glyph: "message",
    blurb: "Spiritual conversations are happening.",
  },
  {
    id: "studying",
    label: "Reading the Word together",
    glyph: "open-book",
    blurb: "Meeting around Scripture and asking questions.",
  },
  {
    id: "responded",
    label: "Said yes to Jesus",
    glyph: "cross",
    blurb: "They have turned to Christ in faith.",
  },
  {
    id: "baptized",
    label: "Baptized",
    glyph: "wave",
    blurb: "Publicly confessed faith in baptism.",
  },
  {
    id: "community",
    label: "In a local church",
    glyph: "church",
    blurb: "Committed to the Body of Christ where they live.",
  },
  {
    id: "reproducing",
    label: "Discipling others",
    glyph: "tree",
    blurb: "Now making disciples themselves (2 Tim 2:2).",
  },
];

const EVENT_TYPES: { id: JourneyEventType; label: string; promotesTo?: JourneyStage }[] = [
  { id: "prayed_for", label: "Prayed for them" },
  { id: "conversation", label: "Had a spiritual conversation", promotesTo: "conversation" },
  { id: "shared_gospel", label: "Shared the Gospel" },
  { id: "studied_scripture", label: "Read the Bible together", promotesTo: "studying" },
  { id: "discipleship_meeting", label: "Discipleship meeting" },
  { id: "responded", label: "They said yes to Jesus", promotesTo: "responded" },
  { id: "baptized", label: "They were baptized", promotesTo: "baptized" },
  { id: "joined_community", label: "They joined a local church", promotesTo: "community" },
  { id: "began_discipling", label: "They began discipling someone", promotesTo: "reproducing" },
];

const STAGE_ORDER: JourneyStage[] = STAGES.map((s) => s.id);

function todayIso() {
  return new Date().toISOString();
}

function dateKey(iso: string) {
  return iso.slice(0, 10);
}

function stageRank(stage: JourneyStage): number {
  return STAGE_ORDER.indexOf(stage);
}

export default function JourneyTracker() {
  const { profile, update, mounted } = useProfile();
  const disciples = profile.disciples ?? [];

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<JourneyStage | "all">("all");
  const [noteDraft, setNoteDraft] = useState("");
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  // The road above can ask for one person's card to be opened.
  useEffect(() => {
    function onOpen(e: Event) {
      const id = (e as CustomEvent<string>).detail;
      if (!id) return;
      setQuery("");
      setStageFilter("all");
      setOpenId(id);
      window.requestAnimationFrame(() => {
        const el = document.getElementById(`journey-person-${id}`);
        if (!el) return;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
      });
    }
    window.addEventListener(JOURNEY_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(JOURNEY_OPEN_EVENT, onOpen);
  }, []);

  function addDisciple() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const rec: DiscipleRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: trimmed,
      city: city.trim() || undefined,
      startedAt: todayIso(),
      stage: "outside",
      events: [],
    };
    update({ disciples: [...disciples, rec] });
    setName("");
    setCity("");
    setQuery("");
    setStageFilter("all");
    setOpenId(rec.id);
    toast(`${trimmed} added`);
  }

  function logEvent(disciple: DiscipleRecord, type: JourneyEventType, note?: string) {
    const evt: JourneyEvent = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type,
      date: todayIso(),
      note: note?.trim() || undefined,
    };
    const eventMeta = EVENT_TYPES.find((e) => e.id === type);
    // Auto-promote stage when the new event implies a later stage.
    let nextStage = disciple.stage;
    if (eventMeta?.promotesTo && stageRank(eventMeta.promotesTo) > stageRank(disciple.stage)) {
      nextStage = eventMeta.promotesTo;
    }
    const next: DiscipleRecord = {
      ...disciple,
      stage: nextStage,
      events: [evt, ...disciple.events],
    };
    update({ disciples: disciples.map((d) => (d.id === disciple.id ? next : d)) });
    setNoteDraft("");
    toast(
      nextStage !== disciple.stage
        ? `Logged. ${disciple.name} moved to “${STAGES.find((s) => s.id === nextStage)?.label}”`
        : "Logged",
    );
  }

  function setStage(disciple: DiscipleRecord, stage: JourneyStage) {
    const next = { ...disciple, stage };
    update({ disciples: disciples.map((d) => (d.id === disciple.id ? next : d)) });
  }

  function removeDisciple(disciple: DiscipleRecord) {
    update({ disciples: disciples.filter((d) => d.id !== disciple.id) });
    setConfirmRemove(null);
    toast(`${disciple.name} removed`);
  }

  const stats = useMemo(() => {
    const byStage = STAGES.reduce<Record<JourneyStage, number>>(
      (acc, s) => ({ ...acc, [s.id]: 0 }),
      {
        outside: 0,
        conversation: 0,
        studying: 0,
        responded: 0,
        baptized: 0,
        community: 0,
        reproducing: 0,
      },
    );
    let totalEvents = 0;
    let prayerDays = new Set<string>();
    let gospelShares = 0;
    let discipleshipMeetings = 0;
    for (const d of disciples) {
      byStage[d.stage] += 1;
      for (const e of d.events) {
        totalEvents++;
        if (e.type === "prayed_for") prayerDays.add(`${d.id}:${dateKey(e.date)}`);
        if (e.type === "shared_gospel") gospelShares++;
        if (e.type === "discipleship_meeting") discipleshipMeetings++;
      }
    }
    return {
      total: disciples.length,
      byStage,
      totalEvents,
      prayerDays: prayerDays.size,
      gospelShares,
      discipleshipMeetings,
      responded: byStage.responded + byStage.baptized + byStage.community + byStage.reproducing,
      reproducing: byStage.reproducing,
    };
  }, [disciples]);

  if (!mounted) {
    return (
      <div aria-busy="true" aria-label="Loading your journey">
        <div className="skeleton h-40 w-full rounded-3xl" />
        <div className="skeleton mt-4 h-24 w-full rounded-3xl" />
      </div>
    );
  }

  const q = query.trim().toLowerCase();
  const shown = disciples.filter(
    (d) =>
      (stageFilter === "all" || d.stage === stageFilter) &&
      (!q || `${d.name} ${d.city ?? ""}`.toLowerCase().includes(q)),
  );
  const filtering = q !== "" || stageFilter !== "all";

  return (
    <div className="space-y-6">
      {/* Lifetime summary */}
      {disciples.length > 0 && (
        <section className="surface-night relative overflow-hidden rounded-3xl border p-6 md:p-8">
          <span aria-hidden className="night-wash" />
          <div className="relative">
            <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
              Your discipleship
            </div>
            <h2 className="mt-2 font-serif text-2xl leading-tight text-white md:text-3xl">
              You are walking with {stats.total} {stats.total === 1 ? "person" : "people"}.
            </h2>
            <dl className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="Prayer days logged" value={String(stats.prayerDays)} />
              <Stat label="Gospel shares" value={String(stats.gospelShares)} />
              <Stat label="Discipleship meetings" value={String(stats.discipleshipMeetings)} />
              <Stat label="Said yes to Jesus" value={String(stats.responded)} highlight />
            </dl>
            {stats.reproducing > 0 && (
              <p className="mt-4 text-sm italic text-[rgb(var(--gold-bright))]">
                {stats.reproducing}{" "}
                {stats.reproducing === 1
                  ? "person you've discipled is"
                  : "people you've discipled are"}{" "}
                now discipling others, so the Kingdom is multiplying.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Add new */}
      <section className="card p-6 md:p-7">
        <div className="eyebrow">Add someone</div>
        <h2 className="mt-1 font-serif text-xl text-ink-900 md:text-2xl">
          Who are you praying for, witnessing to, or walking with?
        </h2>
        <form
          className="mt-4 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            addDisciple();
          }}
        >
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-wider text-ink-500">Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="A first name is enough"
              className="input mt-1"
              maxLength={40}
              autoComplete="off"
              enterKeyHint="done"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-wider text-ink-500">
              City (optional)
            </span>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="So you remember"
              className="input mt-1"
              maxLength={50}
              autoComplete="off"
              enterKeyHint="done"
            />
          </label>
          <button type="submit" disabled={!name.trim()} className="btn btn-dark min-h-[3rem]">
            Add to journey
          </button>
        </form>
      </section>

      {/* People list */}
      {disciples.length === 0 ? (
        <EmptyState glyph="hands" title="Begin with one name.">
          The Christian life is not a numbers game but a faithful walk with the people the Lord
          has put around you. Start by adding one person and keep walking.
        </EmptyState>
      ) : (
        <section aria-label="The people on your journey">
          {disciples.length > 3 && (
            <div className="mb-4 space-y-3">
              <label className="relative block">
                <span className="sr-only">Search by name or city</span>
                <Glyph
                  id="search"
                  size={18}
                  strokeWidth={1.8}
                  className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-ink-400"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name or city…"
                  className="input !ps-11"
                />
              </label>
              <div
                role="group"
                aria-label="Show a station"
                className="-mx-5 flex gap-2 overflow-x-auto px-5 scrollbar-none sm:mx-0 sm:px-0"
              >
                <button
                  type="button"
                  aria-pressed={stageFilter === "all"}
                  onClick={() => setStageFilter("all")}
                  className={`chip min-h-[2.75rem] shrink-0 !px-4 !text-[13px] ${stageFilter === "all" ? "chip-active" : ""}`}
                >
                  Everyone <span className="tabular">{disciples.length}</span>
                </button>
                {STAGES.filter((st) => stats.byStage[st.id] > 0).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    aria-pressed={stageFilter === st.id}
                    onClick={() => setStageFilter(st.id)}
                    className={`chip min-h-[2.75rem] shrink-0 !px-4 !text-[13px] ${stageFilter === st.id ? "chip-active" : ""}`}
                  >
                    {st.label} <span className="tabular">{stats.byStage[st.id]}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {shown.length === 0 ? (
            <EmptyState
              glyph="search"
              title="No one matches that"
              action={
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setStageFilter("all");
                  }}
                  className="btn btn-outline"
                >
                  Show everyone
                </button>
              }
            >
              Try a different name, or clear the station filter.
            </EmptyState>
          ) : (
            <ul className="space-y-3">
              {shown.map((d) => {
                const stageMeta = STAGES.find((s) => s.id === d.stage)!;
                const isOpen = openId === d.id;
                return (
                  <li
                    key={d.id}
                    id={`journey-person-${d.id}`}
                    className={`card scroll-mt-28 overflow-hidden ${isOpen ? "!border-flame-500/60" : ""}`}
                  >
                    <h3>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenId(isOpen ? null : d.id);
                          setNoteDraft("");
                          setConfirmRemove(null);
                        }}
                        className="flex w-full items-center gap-4 p-4 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-flame-500/25 md:p-5"
                        aria-expanded={isOpen}
                        aria-controls={`journey-panel-${d.id}`}
                      >
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-flame-50 text-flame-700">
                          <Glyph id={stageMeta.glyph} size={22} strokeWidth={1.6} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-baseline gap-x-2">
                            <span className="font-serif text-xl text-ink-900">{d.name}</span>
                            {d.city && <span className="text-xs text-ink-500">{d.city}</span>}
                          </span>
                          <span className="mt-0.5 block text-sm text-ink-600">
                            {stageMeta.label}
                            <span className="text-ink-500">
                              {" "}
                              · {d.events.length} event{d.events.length === 1 ? "" : "s"}
                            </span>
                          </span>
                        </span>
                        <span
                          aria-hidden
                          className={`shrink-0 text-ink-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                        >
                          ▾
                        </span>
                      </button>
                    </h3>

                    {isOpen && (
                      <div
                        id={`journey-panel-${d.id}`}
                        className="space-y-6 border-t border-ink-200/70 p-4 md:p-6"
                      >
                        {/* Log an event */}
                        <div>
                          <div className="eyebrow">Log what happened today</div>
                          <label className="mt-2 block">
                            <span className="sr-only">A short note for this entry (optional)</span>
                            <input
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              placeholder="A short note for this entry (optional)"
                              maxLength={140}
                              className="input"
                            />
                          </label>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {EVENT_TYPES.map((e) => (
                              <button
                                key={e.id}
                                type="button"
                                onClick={() => logEvent(d, e.id, noteDraft)}
                                className="chip min-h-[2.75rem] !px-3.5 !text-[13px] hover:border-flame-500"
                              >
                                <span aria-hidden>+</span> {e.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Stage selector */}
                        <div>
                          <div className="eyebrow" id={`journey-stage-label-${d.id}`}>
                            Stage on the journey
                          </div>
                          <ol
                            role="radiogroup"
                            aria-labelledby={`journey-stage-label-${d.id}`}
                            className="mt-2 grid gap-2 sm:grid-cols-2"
                          >
                            {STAGES.map((s) => {
                              const active = s.id === d.stage;
                              return (
                                <li key={s.id}>
                                  <button
                                    type="button"
                                    role="radio"
                                    aria-checked={active}
                                    onClick={() => setStage(d, s.id)}
                                    className={`flex h-full w-full items-start gap-3 rounded-2xl border p-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25 ${
                                      active
                                        ? "border-flame-500 bg-flame-50"
                                        : "border-ink-200 bg-card hover:border-flame-500/70"
                                    }`}
                                  >
                                    <Glyph
                                      id={s.glyph}
                                      size={18}
                                      strokeWidth={1.6}
                                      className={`mt-0.5 shrink-0 ${active ? "text-flame-700" : "text-ink-400"}`}
                                    />
                                    <span>
                                      <span className="block font-medium text-ink-900">
                                        {s.label}
                                      </span>
                                      <span className="mt-0.5 block text-xs leading-relaxed text-ink-600">
                                        {s.blurb}
                                      </span>
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ol>
                        </div>

                        {/* History */}
                        {d.events.length > 0 && (
                          <div>
                            <div className="eyebrow !text-ink-500">Journey log</div>
                            <ul className="mt-2 divide-y divide-ink-200/60 text-sm">
                              {d.events.slice(0, 12).map((e) => {
                                const meta = EVENT_TYPES.find((x) => x.id === e.type);
                                return (
                                  <li
                                    key={e.id}
                                    className="flex flex-wrap gap-x-3 py-2 text-ink-700"
                                  >
                                    <span className="tabular w-24 shrink-0 text-xs leading-5 text-ink-500">
                                      {new Date(e.date).toLocaleDateString()}
                                    </span>
                                    <span>{meta?.label ?? e.type}</span>
                                    {e.note && (
                                      <span className="italic text-ink-500">— {e.note}</span>
                                    )}
                                  </li>
                                );
                              })}
                            </ul>
                            {d.events.length > 12 && (
                              <p className="mt-2 text-xs text-ink-500">
                                …{d.events.length - 12} earlier event
                                {d.events.length - 12 === 1 ? "" : "s"}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-ink-200/70 pt-3 text-sm">
                          {confirmRemove === d.id ? (
                            <>
                              <span className="me-auto text-ink-700">
                                Remove {d.name} from your journey? This deletes all events for them.
                              </span>
                              <button
                                type="button"
                                onClick={() => removeDisciple(d)}
                                className="btn btn-dark btn-sm"
                              >
                                Yes, remove
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmRemove(null)}
                                className="btn btn-ghost btn-sm"
                              >
                                Keep
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmRemove(d.id)}
                              className="min-h-[2.75rem] px-2 text-xs text-ink-500 underline hover:text-ink-900"
                            >
                              Remove from journey
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {filtering && shown.length > 0 && (
            <p className="mt-3 text-xs text-ink-500" aria-live="polite">
              Showing {shown.length} of {disciples.length}.
            </p>
          )}
        </section>
      )}

      <p className="text-xs leading-relaxed text-ink-500">
        Pure intercession is a quiet thing between you and the Lord. This record stays on your
        device unless you choose it for sync in your account. Then it&apos;s locked first, so we can&apos;t read it.
      </p>
    </div>
  );
}

function Stat({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-3.5">
      <dt className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/60">{label}</dt>
      <dd
        className={`tabular mt-1 font-serif text-2xl ${
          highlight ? "text-[rgb(var(--gold-bright))]" : "text-white"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
