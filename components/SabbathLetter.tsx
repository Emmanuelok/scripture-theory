"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useProfile } from "@/lib/profile";
import { buildSabbathLetter, type LetterSection } from "@/lib/sabbathLetter";
import { useRecordActivity } from "@/lib/lastActivity";
import { Glyph } from "@/components/ui/Glyph";
import { LinkCard, Page } from "@/components/ui/kit";

function fmtRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const startStr = start.toLocaleDateString(undefined, { month: "long", day: "numeric" });
  const endStr = end.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
  return `${startStr} – ${endStr}`;
}

export default function SabbathLetter() {
  const { profile, mounted } = useProfile();
  const letter = useMemo(() => (mounted ? buildSabbathLetter(profile) : null), [profile, mounted]);

  useRecordActivity(
    mounted
      ? {
          type: "sabbath-letter",
          href: "/sabbath/letter",
          label: "Sabbath letter",
          sublabel: "Your week, read back",
        }
      : null,
    [mounted]
  );

  if (!mounted || !letter) {
    return (
      <Page width="narrow">
        <div className="space-y-4" aria-busy="true">
          <span className="sr-only">Gathering your week…</span>
          <div className="skeleton h-56 !rounded-[2rem]" />
          <div className="skeleton h-32 !rounded-3xl" />
          <div className="skeleton h-32 !rounded-3xl" />
        </div>
      </Page>
    );
  }

  return (
    <Page width="narrow">
      <div className="no-print flex justify-end">
        <button
          type="button"
          onClick={() => typeof window !== "undefined" && window.print()}
          className="btn btn-outline btn-sm"
          title="Print or save as PDF"
        >
          <span aria-hidden>↓</span> Print / save as PDF
        </button>
      </div>

      {/* Header — a letter, not a dashboard */}
      <article className="surface-night relative mt-4 overflow-hidden rounded-[2rem] border p-7 shadow-lift md:p-10">
        <span aria-hidden className="night-wash" />
        <div className="relative">
          <div className="text-[10px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
            Sabbath letter · {fmtRange(letter.weekStart, letter.weekEnd)}
          </div>
          <h1 className="mt-3 text-balance font-serif text-3xl leading-tight text-white md:text-[2.6rem]">
            {letter.greeting}
          </h1>
          <blockquote className="mt-6 border-l-2 border-[rgb(var(--gold))] pl-4 font-serif text-lg italic leading-relaxed text-white/85 md:text-xl">
            "{letter.openingScripture.text}"
            <span className="mt-2 block font-sans text-xs not-italic text-[rgb(var(--gold-bright))]">
              — {letter.openingScripture.ref}
            </span>
          </blockquote>
        </div>
      </article>

      {/* The letter body */}
      <div className="mt-8 space-y-6">
        {letter.isEmpty && (
          <p className="font-serif text-lg text-ink-800 leading-relaxed italic">
            There is nothing to read back from this week, and that says something honest too.
          </p>
        )}

        {letter.sections.map((s, i) => (
          <SectionBlock key={i} section={s} />
        ))}
      </div>

      {/* Closing */}
      <div className="rounded-3xl border border-flame-500/30 bg-flame-50 mt-10 p-6 md:p-7">
        <div className="flex items-start gap-3">
          <Glyph id="dove" size={36} className="text-flame-700 shrink-0" />
          <div>
            <p className="font-serif text-lg text-ink-900 leading-relaxed">
              {letter.closing}
            </p>
            <blockquote className="mt-4 italic text-ink-700 leading-relaxed border-l-2 border-flame-500/70 pl-3 text-sm">
              "{letter.closingScripture.text}"
              <span className="block mt-1 not-italic text-xs text-flame-700">
                — {letter.closingScripture.ref}
              </span>
            </blockquote>
          </div>
        </div>
      </div>

      {/* What to do with it */}
      <div className="no-print mt-8 grid gap-3 sm:grid-cols-2">
        <LinkCard
          href="/sabbath"
          glyph="sabbath"
          title="Your Sabbath plan"
          desc="Choose the day, what to stop and what to do instead"
        />
        <LinkCard
          href="/secret-place"
          glyph="pen"
          title="Carry one line into your journal"
          desc="What did this letter stir?"
        />
      </div>

      <p className="mt-8 text-xs italic leading-relaxed text-ink-500">
        This letter is built on this device from your own data. Nothing is sent anywhere. Refresh on
        any day for a rolling 7-day view.
      </p>
    </Page>
  );
}

function SectionBlock({ section }: { section: LetterSection }) {
  if (section.kind === "walked") {
    return (
      <div className="card p-6">
        <h2 className="font-serif text-xl text-ink-900">What you walked through</h2>
        <ul className="mt-3 space-y-2.5">
          {section.lines.map((l, i) => (
            <li key={i} className="flex gap-3 text-ink-800 leading-relaxed">
              <span className="text-flame-700 shrink-0 mt-1.5">·</span>
              <span>{l}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (section.kind === "carried") {
    return (
      <div className="card-subtle p-6">
        <h2 className="font-serif text-xl text-ink-900">What you carried</h2>
        <p className="mt-1 text-sm text-ink-600 italic">
          Themes that returned more than once in this week's writing.
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {section.themes.map((t) => (
            <li
              key={t.term}
              className="chip chip-flame !text-sm"
            >
              {t.term}
              <span className="text-xs opacity-70">×{t.count}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (section.kind === "warmed") {
    return (
      <div className="card p-6">
        <h2 className="font-serif text-xl text-ink-900">What stayed warm</h2>
        <p className="mt-1 text-sm text-ink-600 italic">
          Verses you practiced this week.
        </p>
        <ul className="mt-3 space-y-1.5">
          {section.verses.map((v, i) => (
            <li key={i} className="flex items-baseline justify-between gap-2 text-sm">
              <span className="text-ink-800">{v.ref}</span>
              <span className="text-xs text-flame-700">{v.level}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (section.kind === "gratitudes") {
    return (
      <div className="card p-6">
        <h2 className="font-serif text-xl text-ink-900">Where you thanked Him</h2>
        <ul className="mt-3 space-y-1.5">
          {section.texts.map((t, i) => (
            <li key={i} className="font-serif italic leading-relaxed text-ink-800">"{t}"</li>
          ))}
        </ul>
      </div>
    );
  }

  if (section.kind === "saidYes") {
    return (
      <div className="card p-6">
        <h2 className="font-serif text-xl text-ink-900">Where you sensed Him</h2>
        <p className="mt-1 text-sm text-ink-600 italic">From your examens.</p>
        <ul className="mt-3 space-y-2">
          {section.lines.map((l, i) => (
            <li key={i} className="text-ink-800 leading-relaxed">"{l}"</li>
          ))}
        </ul>
      </div>
    );
  }

  if (section.kind === "saidNo") {
    return (
      <div className="card-subtle p-6">
        <h2 className="font-serif text-xl text-ink-900">Where He was inviting repentance</h2>
        <ul className="mt-3 space-y-2">
          {section.lines.map((l, i) => (
            <li key={i} className="text-ink-800 leading-relaxed">"{l}"</li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-ink-500 italic">
          Bring these to Him today before you do anything else.
        </p>
      </div>
    );
  }

  // longing
  return (
    <div className="rounded-3xl border border-flame-500/30 bg-flame-50 p-6">
      <h2 className="font-serif text-xl text-ink-900">Your longing</h2>
      <p className="mt-2 text-ink-800 italic leading-relaxed">"{section.text}"</p>
      <p className="mt-3 text-xs text-flame-700">
        The Lord heard it. Carry it with you into the new week.
      </p>
    </div>
  );
}
