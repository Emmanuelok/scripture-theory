"use client";

import { useMemo } from "react";
import { useProfile, type JourneyStage } from "@/lib/profile";
import RefLink from "@/components/library/RefLink";
import StoryWindows from "@/components/figure-utils/StoryWindows";

// ─── Discipleship stations ─────────────────────────────────────
// Seven stations from "outside" to "reproducing", a window for
// each, one step above the last. Each station shows who on the reader's own record stands there now; open
// a station to read what it means and jump to those people in the list.

/** JourneyTracker listens for this to open one person's card. */
export const JOURNEY_OPEN_EVENT = "scripture-theory:journey-open";

type Station = {
  id: JourneyStage;
  label: string;
  short: string;
  ref: string;
  glass: string;
};

export const STATIONS: Station[] = [
  {
    id: "outside",
    glass: "pray",
    label: "Praying for",
    short: "They don't follow Jesus yet, so we pray for them by name.",
    ref: "1 Timothy 2:1",
  },
  {
    id: "conversation",
    glass: "beloved",
    label: "Conversation",
    short: "Honest spiritual conversation has begun.",
    ref: "Colossians 4:6",
  },
  {
    id: "studying",
    glass: "read",
    label: "Studying together",
    short: "Opening the Word with them, over a meal or sitting side by side.",
    ref: "Acts 8:30-31",
  },
  {
    id: "responded",
    glass: "calvary",
    label: "Said yes",
    short: "They have confessed Jesus as Lord and believed.",
    ref: "Romans 10:9",
  },
  {
    id: "baptized",
    glass: "jordan",
    label: "Baptized",
    short: "They have confessed Christ publicly in baptism, where they were buried with Him and raised.",
    ref: "Romans 6:4",
  },
  {
    id: "community",
    glass: "together",
    label: "In community",
    short: "They are committed to a local church, not following Jesus on their own.",
    ref: "Hebrews 10:24-25",
  },
  {
    id: "reproducing",
    glass: "vine",
    label: "Reproducing",
    short: "Now walking with someone else through the stations.",
    ref: "2 Timothy 2:2",
  },
];

export default function DiscipleshipStations() {
  const { profile, mounted } = useProfile();

  const people = useMemo(() => {
    const m = new Map<JourneyStage, { id: string; name: string }[]>();
    for (const d of profile.disciples ?? []) {
      m.set(d.stage, [...(m.get(d.stage) ?? []), { id: d.id, name: d.name }]);
    }
    return m;
  }, [profile.disciples]);

  const total = (profile.disciples ?? []).length;
  // Until the reader picks one, show the furthest station anyone has reached.
  const furthest = mounted
    ? STATIONS.reduce((best, s, i) => ((people.get(s.id)?.length ?? 0) > 0 ? i : best), 0)
    : 0;
  function openPerson(id: string) {
    window.dispatchEvent(new CustomEvent<string>(JOURNEY_OPEN_EVENT, { detail: id }));
  }

  return (
    <div className="mb-8">
      <StoryWindows
        key={mounted ? `at${furthest}` : "first"}
        label="The seven stations of a disciple"
        heading="From outside to reproducing"
        order="set"
        start={furthest}
        noun="station"
        windows={STATIONS.map((s, i) => {
          const here = mounted ? (people.get(s.id) ?? []) : [];
          return {
            id: s.id,
            name: s.label,
            glass: s.glass,
            rise: i / (STATIONS.length - 1),
            count: here.length,
            eyebrow: <RefLink reference={s.ref} />,
            body: (
              <>
                <p>{s.short}</p>
                {here.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {here.map((p) => (
                      <button key={p.id} type="button" onClick={() => openPerson(p.id)} className="btn btn-primary btn-sm">
                        {p.name}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-white/65">
                    {total > 0 ? "No one on your list is here right now." : "Add a name below and they will appear at the first station."}
                  </p>
                )}
              </>
            ),
          };
        })}
        note={mounted && total > 0 ? `${total} ${total === 1 ? "person" : "people"} on your list. Only you can see it.` : undefined}
      />
    </div>
  );
}
