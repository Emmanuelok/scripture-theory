"use client";

import NationOfTheDay from "@/components/NationOfTheDay";
import type { Nation } from "@/data/nations";
import { useReaderDay } from "@/lib/useToday";

export type NationDay = { key: string; nation: Nation; day: number };

/**
 * The nation for the reader's own day. The page is made on our server, whose
 * day can be a few hours ahead of the reader's or behind it, so it sends the
 * days on either side and the reader's own clock chooses.
 */
export default function NationsToday({ days }: { days: NationDay[] }) {
  const key = useReaderDay(days[1].key).toISOString().slice(0, 10);
  const at = days.find((d) => d.key === key) ?? days[1];
  return <NationOfTheDay key={at.nation.iso} nation={at.nation} rotationDay={at.day} heading="h2" />;
}
