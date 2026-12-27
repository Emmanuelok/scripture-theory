"use client";

import Link from "next/link";
import RefLink from "@/components/library/RefLink";
import StoryWindows from "@/components/figure-utils/StoryWindows";

// ─── The footsteps of Christ ───────────────────────────────────
// Fourteen places, in the order He came to them. The places themselves are
// on the real map, in the atlas.

type Step = {
  id: string;
  glass: string;
  place: string;
  short?: string;
  event: string;
  ref: string;
  region?: "Galilee" | "Judea" | "Samaria" | "Wilderness";
};

const STEPS: Step[] = [
  { id: "bethlehem", glass: "manger", place: "Bethlehem",             event: "Born of Mary",                                ref: "Luke 2:7", region: "Judea" },
  { id: "nazareth", glass: "workshop", place: "Nazareth",              event: "Grew up in obscurity",                        ref: "Luke 2:39", region: "Galilee" },
  { id: "jordan", glass: "jordan", place: "Jordan River",          event: "Baptized by John",                            ref: "Matthew 3:13", region: "Judea" },
  { id: "wilderness", glass: "desert", place: "The wilderness",            event: "Tempted for forty days",                      ref: "Matthew 4:1", region: "Wilderness" },
  { id: "galilee", glass: "nets", place: "Capernaum & the Sea", short: "Capernaum",   event: "Ministry base; first disciples",              ref: "Matthew 4:13",  region: "Galilee" },
  { id: "philippi", glass: "rock-key", place: "Caesarea Philippi",     event: "“You are the Christ.”",            ref: "Matthew 16:16",  region: "Galilee" },
  { id: "tabor", glass: "tabor", place: "Mount of Transfiguration", short: "The high mountain", event: "Glory revealed",                            ref: "Matthew 17:1", region: "Galilee" },
  { id: "bethany", glass: "bound", place: "Bethany",               event: "Lazarus raised",                              ref: "John 11:43", region: "Judea" },
  { id: "olivet", glass: "weeping-city", place: "Mount of Olives",       event: "Wept over the city",                          ref: "Luke 19:41", region: "Judea" },
  { id: "gethsemane", glass: "gethsemane", place: "Gethsemane",            event: "Agony and arrest",                            ref: "Matthew 26:36", region: "Judea" },
  { id: "golgotha", glass: "three-crosses", place: "Golgotha",              event: "Crucified",                                   ref: "John 19:17", region: "Judea" },
  { id: "tomb", glass: "stone-away", place: "The Empty Tomb",        event: "Risen on the third day",                      ref: "Luke 24:6", region: "Judea" },
  { id: "emmaus", glass: "emmaus", place: "Emmaus",                event: "Hearts burning at the breaking of bread",     ref: "Luke 24:30", region: "Judea" },
  { id: "ascension", glass: "ascension", place: "Mount of Olives", short: "The Ascension", event: "Ascended; will return the same way",    ref: "Acts 1:9", region: "Judea" },
];

export default function ChristsFootsteps() {
  return (
    <StoryWindows
      label="The footsteps of Christ, in fourteen places"
      noun="place"
      windows={STEPS.map((s) => ({
        id: s.id,
        name: s.short ?? s.place,
        title: s.place,
        glass: s.glass,
        eyebrow: (
          <>
            {s.region} · <RefLink reference={s.ref} />
          </>
        ),
        body: <p>{s.event}</p>,
      }))}
      note={
        <>
          See where these places are on{" "}
          <Link href="/atlas" className="text-[rgb(var(--gold))] underline underline-offset-4">
            the map of the Bible lands
          </Link>
          .
        </>
      }
    />
  );
}
