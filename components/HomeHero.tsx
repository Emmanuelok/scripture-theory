"use client";

import Link from "next/link";
import { useProfile } from "@/lib/profile";
import { homeHero } from "@/data/homepage-i18n";
import { locales, type LocaleCode } from "@/data/gospel-i18n";

/* ──────────────────────────────────────────────────────────────────
   HomeHero — the first thing anyone sees.

   One Name, one sentence, three ways in. Centred, with nothing beside
   it: no panel, no search box, no second column. What today holds
   (verse, nation, memory verse) comes right after, in HomeToday.
────────────────────────────────────────────────────────────────── */

export default function HomeHero() {
  const { profile, mounted } = useProfile();
  const locale: LocaleCode =
    ((profile.locale as LocaleCode) ?? "en") in homeHero ? ((profile.locale as LocaleCode) ?? "en") : "en";
  const t = homeHero[locale];
  const dir = locales[locale].meta.dir;

  return (
    <section className="relative isolate overflow-hidden" dir={mounted ? dir : "ltr"} suppressHydrationWarning>
      {/* Aurora background — subtle in light, dramatic in dark */}
      <div className="aurora absolute inset-0 -z-10" aria-hidden />
      <div
        className="absolute inset-x-0 top-0 -z-10 h-full
          [background:radial-gradient(60%_60%_at_50%_0%,rgb(var(--ink-100)/0.6),transparent_70%)]"
        aria-hidden
      />

      <div className="mx-auto max-w-5xl px-5 pb-16 pt-14 text-center md:pb-24 md:pt-32">
        <span className="rise inline-flex items-center gap-2 rounded-full border border-ink-200 bg-card/80 px-3 py-1 text-xs text-ink-600 backdrop-blur">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-flame-500" />
          For every believer
        </span>

        <h1 className="mt-8 font-serif font-light leading-[0.9] tracking-tight">
          <span
            className="rise mb-3 block text-2xl font-normal text-ink-500 md:text-4xl"
            style={{ animationDelay: "60ms" }}
          >
            {t.h1Lead}
          </span>
          <span className="rise block" style={{ animationDelay: "140ms" }}>
            <span className="gradient-text block text-7xl font-normal md:text-9xl">{t.h1Name}</span>
            <span className="text-7xl text-ink-900 md:text-9xl">{t.h1Trail}</span>
          </span>
        </h1>

        <p
          className="rise mx-auto mt-8 max-w-xl text-lg leading-relaxed text-ink-700 md:text-xl"
          style={{ animationDelay: "220ms" }}
        >
          {t.subtitle}
        </p>

        <div className="rise mt-8 flex flex-wrap justify-center gap-3 md:mt-10" style={{ animationDelay: "300ms" }}>
          <Link
            href="/today"
            className="inline-flex items-center rounded-full bg-ink-900 px-6 py-3 text-sm font-medium text-ink-50 shadow-sm transition-colors hover:bg-flame-700"
          >
            Open today →
          </Link>
          <Link
            href="/bible/john/3"
            className="inline-flex items-center rounded-full border border-ink-300 bg-card/60 px-6 py-3 text-sm font-medium text-ink-900 backdrop-blur transition-colors hover:border-ink-900"
          >
            Read the Bible
          </Link>
          <Link
            href="/pray/nations"
            className="inline-flex items-center rounded-full border border-ink-300 bg-card/60 px-6 py-3 text-sm font-medium text-ink-900 backdrop-blur transition-colors hover:border-ink-900"
          >
            Today&apos;s nation
          </Link>
        </div>
      </div>
    </section>
  );
}
