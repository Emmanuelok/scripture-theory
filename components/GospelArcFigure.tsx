"use client";

import StoryWindows from "@/components/figure-utils/StoryWindows";

// ─── The gospel in four movements ──────────────────────────────
// From God's good creation, down to the Fall, up to the Cross, and out to
// our answer. The height of each window says as much as the picture.

type Movement = { number: string; glass: string; rise: number; title: string; blurb: string };

const MOVEMENTS: Movement[] = [
  { number: "01", glass: "creation", rise: 0.6, title: "God",         blurb: "He made everything good, and He made you on purpose." },
  { number: "02", glass: "shattered", rise: 0, title: "Our sin",     blurb: "Something went wrong: we chose ourselves over God, the world broke, and we cannot fix it." },
  { number: "03", glass: "calvary", rise: 1, title: "Jesus",       blurb: "He came and died for us. He rose from the dead, and He is Lord." },
  { number: "04", glass: "home-road", rise: 0.7, title: "Your response", blurb: "Turn from sin, trust Jesus, follow Him and belong to His people." },
];

export default function GospelArcFigure() {
  return (
    <StoryWindows
      label="The gospel in four movements: God, our sin, Jesus, your response"
      noun="movement"
      windows={MOVEMENTS.map((m) => ({ id: m.number, name: m.title, glass: m.glass, rise: m.rise, body: <p>{m.blurb}</p> }))}
    />
  );
}
