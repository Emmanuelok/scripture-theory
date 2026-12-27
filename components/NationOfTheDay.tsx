"use client";

import { nested } from "@/lib/quote";
import { localDayKey } from "@/lib/date-helpers";
import Link from "next/link";
import { useState } from "react";
import type { Nation } from "@/data/nations";
import { regions } from "@/data/regions";
import { nativeNameFor } from "@/data/nations-native";
import NationFlag from "@/components/NationFlag";
import { Glyph } from "@/components/ui/Glyph";
import { referenceHref } from "@/lib/reference";
import { toast } from "@/lib/shell";
import { useProfile, type NationPrayed } from "@/lib/profile";
import { usePrayed } from "@/components/world/usePrayed";


export default function NationOfTheDay({
  nation,
  rotationDay,
  of,
  showActions = true,
  showAnchorLink = true,
  heading = "h1",
}: {
  nation: Nation;
  rotationDay: number;
  /** how many days the round has */
  of: number;
  showActions?: boolean;
  showAnchorLink?: boolean;
  /** The nation's name is the page title on its own page, a section title elsewhere. */
  heading?: "h1" | "h2";
}) {
  const { profile, update, mounted } = useProfile();
  const [shareState, setShareState] = useState<"idle" | "copied">("idle");

  const everyone = usePrayed(undefined, `n:${nation.iso}`), many = everyone.count(`n:${nation.iso}`);

  const today = localDayKey();
  const records = profile.nationsPrayed ?? [];
  const prayedToday = records.some((r) => r.iso === nation.iso && r.date === today);
  const adopted = profile.adoptedNationIso === nation.iso;

  function markPrayed() {
    if (!mounted) return;
    if (prayedToday) {
      update({
        nationsPrayed: records.filter((r) => !(r.iso === nation.iso && r.date === today)),
      });
    } else {
      const record: NationPrayed = { iso: nation.iso, date: today };
      update({ nationsPrayed: [...records, record] });
      if (!everyone.done(`n:${nation.iso}`)) everyone.pray(`n:${nation.iso}`);
    }
  }

  function toggleAdopt() {
    if (!mounted) return;
    update({ adoptedNationIso: adopted ? undefined : nation.iso });
    toast(adopted ? `${nation.name} is off your list` : `${nation.name} is on your list`);
  }

  async function share() {
    const text = [
      `Praying for ${nation.name} today.`,
      "",
      ...nation.prayer.map((p, i) => `${i + 1}. ${p}`),
      "",
      `"${nation.verse.text}" — ${nation.verse.ref}`,
      "",
      window.location.host,
    ].join("\n");
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Praying for ${nation.name}`,
          text,
        });
        return;
      }
      await navigator.clipboard.writeText(text);
      setShareState("copied");
      toast("Prayer points copied");
      setTimeout(() => setShareState("idle"), 2200);
    } catch {}
  }

  const native = nativeNameFor(nation.iso);
  const anchorHref = showAnchorLink ? referenceHref(nation.verse.ref) : null;
  const Heading = heading;

  return (
    <article className="card overflow-hidden">
      {/* The flag, with the name set over it */}
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/9] md:aspect-[5/2]">
        <NationFlag
          iso={nation.iso}
          alt={`Flag of ${nation.name}`}
          className="absolute inset-0 h-full w-full"
        />
        {/* Darkened top and bottom so the words stay legible over any flag */}
        <div
          aria-hidden
          className="absolute inset-0 bg-black/55"
        />
        <div className="absolute left-5 right-5 top-4 text-sm font-medium text-white/90 md:left-8 md:top-6">
          Day {rotationDay} of {of}
        </div>
        <div className="absolute bottom-5 left-5 right-5 md:bottom-7 md:left-8">
          <Heading className="text-balance font-serif text-4xl leading-none text-white md:text-6xl">
            {nation.name}
          </Heading>
          {native && native !== nation.name && (
            <div className="mt-1.5 font-serif text-base text-white/85 md:text-lg">{native}</div>
          )}
          <div className="mt-2 text-xs text-white/70">{regions[nation.region]}</div>
        </div>
      </div>

      <div className="space-y-7 p-6 md:p-9">
        <p className="max-w-3xl text-[1.05rem] leading-relaxed text-ink-800">{nation.context}</p>

        <div>
          <div className="eyebrow">What to pray for</div>
          <ol className="mt-4 space-y-3.5">
            {nation.prayer.map((p, i) => (
              <li key={i} className="flex gap-4">
                <span
                  aria-hidden
                  className="tabular mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-flame-50 font-serif text-sm text-flame-700"
                >
                  {i + 1}
                </span>
                <span className="max-w-3xl leading-relaxed text-ink-800">{p}</span>
              </li>
            ))}
          </ol>
        </div>

        <figure className="card-subtle p-5 md:p-6">
          <blockquote className="font-serif text-xl italic leading-snug text-ink-900 md:text-2xl">
            &ldquo;{nested(nation.verse.text)}&rdquo;
          </blockquote>
          <figcaption className="mt-2 flex items-center gap-2 text-xs text-ink-500">
            <span aria-hidden className="h-px w-5 bg-flame-500/60" />
            {anchorHref ? (
              <Link href={anchorHref} className="link-underline hover:text-flame-700">
                {nation.verse.ref}
              </Link>
            ) : (
              nation.verse.ref
            )}
          </figcaption>
        </figure>

        {showActions && (
          <div className="flex flex-col gap-2 border-t border-ink-200 pt-6 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={markPrayed}
              disabled={!mounted}
              aria-pressed={prayedToday}
              className={`btn ${
                prayedToday ? "border border-flame-500/50 bg-flame-50 text-flame-700" : "btn-dark"
              }`}
            >
              {prayedToday ? `Prayed for ${nation.name} ✓` : `I prayed for ${nation.name} today`}
            </button>
            <button type="button" onClick={share} className="btn btn-outline">
              {shareState === "copied" ? "Copied!" : "Share"}
            </button>
            <button
              type="button"
              onClick={toggleAdopt}
              disabled={!mounted}
              aria-pressed={adopted}
              className={`btn ${
                adopted ? "border border-flame-500/50 bg-flame-50 text-flame-700" : "btn-outline"
              }`}
              title="Keep this country on your list and pray for it every day"
            >
              <Glyph id="flame" size={15} strokeWidth={1.7} />
              {adopted ? "On my list" : "Pray for it every day"}
            </button>
            {many > 0 && <span role="status" className="text-[15px] text-ink-600">{many.toLocaleString("en")} {many === 1 ? "person has" : "people have"} prayed for {nation.name} today</span>}
          </div>
        )}
      </div>
    </article>
  );
}
