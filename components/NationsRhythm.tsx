"use client";

import Link from "next/link";
import { useProfile } from "@/lib/profile";
import { findNation, regions } from "@/data/nations";
import NationFlag from "@/components/NationFlag";

/**
 * The reader's adopted nation, if they have chosen one — a way back to it
 * every day, alongside the rotation. Deliberately no tallies here: prayer
 * for the nations is not something to keep score of.
 */
export default function NationsRhythm() {
  const { profile, mounted } = useProfile();
  if (!mounted) return null;

  const adopted = profile.adoptedNationIso ? findNation(profile.adoptedNationIso) : undefined;
  if (!adopted) return null;

  return (
    <Link
      href={`/pray/nations/${adopted.iso.toLowerCase()}`}
      className="group flex items-center gap-4 rounded-3xl border border-flame-500/40 bg-flame-50 p-4 transition-colors hover:border-flame-500 md:p-5"
    >
      <NationFlag
        iso={adopted.iso}
        alt=""
        width={160}
        className="h-12 w-[4.25rem] shrink-0 rounded-lg border border-ink-200"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">
          Adopted nation · pray daily
        </span>
        <span className="mt-0.5 block truncate font-serif text-xl text-ink-900">{adopted.name}</span>
        <span className="block truncate text-xs text-ink-500">{regions[adopted.region]}</span>
      </span>
      <span
        aria-hidden
        className="shrink-0 text-flame-700 transition-transform duration-200 group-hover:translate-x-1"
      >
        →
      </span>
    </Link>
  );
}
