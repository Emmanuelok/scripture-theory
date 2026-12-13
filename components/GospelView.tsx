"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { locales, localeOrder, type LocaleCode } from "@/data/gospel-i18n";
import type { GospelMovement } from "@/data/gospel";
import GospelArcFigure from "@/components/GospelArcFigure";
import RomanRoad from "@/components/RomanRoad";
import SalvationBridge from "@/components/SalvationBridge";
import SaveButton from "@/components/ui/SaveButton";
import { Glyph } from "@/components/ui/Glyph";
import { referenceHref } from "@/lib/reference";
import { toast } from "@/lib/shell";
import { jumpToSection, useScrollSpy } from "@/components/grow/useScrollSpy";

const STORAGE = "scripture-theory-locale";

const ALSO_SEE: Record<LocaleCode, string> = {
  en: "Also see",
  es: "Ver también",
  pt: "Veja também",
  fr: "Voir aussi",
  sw: "Tazama pia",
  hi: "यह भी देखें",
  ar: "انظر أيضًا",
  zh: "另见",
};

type Stop = { id: string; number?: string; label: string };

export default function GospelView() {
  const [locale, setLocale] = useState<LocaleCode>("en");
  const [mounted, setMounted] = useState(false);
  const [figure, setFigure] = useState<"bridge" | "road">("bridge");

  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE) as LocaleCode | null;
      if (saved && locales[saved]) setLocale(saved);
    } catch {}
    setMounted(true);
  }, []);

  function pick(code: LocaleCode) {
    setLocale(code);
    try {
      window.localStorage.setItem(STORAGE, code);
    } catch {}
  }

  const t = locales[locale];
  const dir = t.meta.dir;

  const stops: Stop[] = useMemo(
    () => [
      ...t.movements.map((m) => ({ id: `movement-${m.number}`, number: m.number, label: m.title })),
      { id: "prayer", label: t.prayer.eyebrow },
    ],
    [t],
  );
  const stopIds = useMemo(() => stops.map((s) => s.id), [stops]);
  const active = useScrollSpy(stopIds, 170);

  // Keep the current stop in view inside the rail without moving the page.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || !active) return;
    const chip = rail.querySelector<HTMLElement>(`[data-stop="${active}"]`);
    if (!chip) return;
    const target = chip.offsetLeft - rail.clientWidth / 2 + chip.clientWidth / 2;
    rail.scrollTo({ left: target, behavior: "smooth" });
  }, [active]);

  async function share() {
    const url = typeof window !== "undefined" ? window.location.href : "/gospel";
    try {
      if (navigator.share) {
        await navigator.share({ title: t.meta.pageTitle, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast("Link copied");
    } catch {
      /* the reader closed the share sheet */
    }
  }

  async function copyPrayer() {
    try {
      await navigator.clipboard.writeText(t.prayer.body);
      toast("Prayer copied");
    } catch {
      toast("Couldn't copy. Select the words instead");
    }
  }

  return (
    <div>
      {/* Language — one scrollable row, never three wrapped lines on a phone */}
      <div className="no-print mx-auto max-w-5xl px-5 pt-6 md:pt-8" suppressHydrationWarning>
        <div className="flex items-center gap-3">
          <span className="eyebrow shrink-0 !text-ink-500">Language</span>
          <div
            role="group"
            aria-label="Read the Gospel in another language"
            className="mask-fade-r -my-1 flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-1 pe-8 scrollbar-none"
          >
            {localeOrder.map((code) => {
              const isActive = code === locale;
              const item = locales[code];
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => pick(code)}
                  aria-pressed={isActive}
                  aria-label={`Read in ${item.meta.languageName}`}
                  lang={code}
                  className={`chip min-h-[2.5rem] shrink-0 !px-4 !text-sm ${isActive ? "chip-active" : ""}`}
                >
                  {item.meta.nativeName}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <article
        dir={dir}
        lang={mounted ? locale : "en"}
        className={dir === "rtl" ? "text-right" : ""}
      >
        {/* Opening */}
        {/* A div, not a <header>: the print stylesheet hides page chrome by tag. */}
        <div className="mx-auto max-w-4xl px-5 pb-10 pt-12 text-center md:pb-14 md:pt-20">
          <div className="eyebrow rise flex items-center justify-center gap-3">
            <span aria-hidden className="h-px w-8 bg-flame-500/70" />
            {t.meta.pageEyebrow}
            <span aria-hidden className="h-px w-8 bg-flame-500/70" />
          </div>
          <h1
            className="rise mt-6 text-balance font-serif text-[2.7rem] leading-[1.04] tracking-tight text-ink-900 md:text-7xl"
            style={{ animationDelay: "70ms" }}
          >
            {t.meta.pageTitle}
          </h1>
          <p
            className="rise mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-ink-700 md:text-xl"
            style={{ animationDelay: "140ms" }}
          >
            {t.meta.pageIntro}
          </p>
          <div
            className="rise no-print mt-9 flex flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: "200ms" }}
            dir="ltr"
          >
            <button
              type="button"
              onClick={() => jumpToSection(stops[0].id)}
              className="btn btn-primary btn-lg"
            >
              <span>{t.movements[0].number}</span>
              <span aria-hidden className="h-3.5 w-px bg-current opacity-40" />
              <span>{t.movements[0].title}</span>
              <span aria-hidden>↓</span>
            </button>
            <SaveButton
              variant="pill"
              href="/gospel"
              title="The Gospel"
              section="Grow"
              className="!px-4 !py-2.5"
            />
            <button type="button" onClick={share} className="btn btn-ghost btn-sm !px-4 !py-2.5">
              Share
            </button>
          </div>
        </div>

        {/* Screen only: the figure is light-on-dark and loses its labels on paper. */}
        <div className="no-print mx-auto max-w-5xl px-3 md:px-5">
          <GospelArcFigure />
        </div>

        {/* Where am I in the story? Sticks under the header while reading. */}
        <nav
          aria-label="The Gospel, step by step"
          className="no-print sticky z-30 mt-10 md:mt-14"
          style={{ top: "var(--header-h)" }}
        >
          <div className="border-y border-ink-200/70 bg-ink-50/95 backdrop-blur-md">
            <div
              ref={railRef}
              className="mx-auto flex max-w-5xl items-center gap-1 overflow-x-auto px-3 scrollbar-none md:justify-center md:px-5"
            >
              {stops.map((s) => {
                const isActive = active === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    data-stop={s.id}
                    onClick={() => jumpToSection(s.id)}
                    aria-current={isActive ? "step" : undefined}
                    className={[
                      "relative flex h-12 shrink-0 items-center gap-2 whitespace-nowrap px-3 text-sm transition-colors",
                      isActive ? "text-ink-900" : "text-ink-500 hover:text-ink-900",
                    ].join(" ")}
                  >
                    {s.number && (
                      <span
                        className={[
                          "tabular font-serif text-base",
                          isActive ? "text-flame-700" : "text-ink-500",
                        ].join(" ")}
                      >
                        {s.number}
                      </span>
                    )}
                    <span className={isActive ? "font-medium" : ""}>{s.label}</span>
                    <span
                      aria-hidden
                      className={[
                        "absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-flame-500 transition-opacity duration-300",
                        isActive ? "opacity-100" : "opacity-0",
                      ].join(" ")}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* The four movements — one unhurried screen each */}
        <ol>
          {t.movements.map((m, i) => (
            <Movement
              key={m.number}
              m={m}
              index={i}
              total={t.movements.length}
              alsoSee={ALSO_SEE[locale]}
              nextId={stops[i + 1]?.id}
              nextLabel={stops[i + 1]?.label}
            />
          ))}
        </ol>

        {/* Two classic pictures of the same news */}
        <section className="mx-auto max-w-5xl px-3 pb-6 pt-4 md:px-5" dir="ltr">
          <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 px-2">
            <div className="eyebrow !text-ink-500">The same news, drawn two ways</div>
            <div role="tablist" aria-label="Gospel pictures" className="flex gap-1.5">
              {(
                [
                  { id: "bridge", label: "The bridge" },
                  { id: "road", label: "The Roman Road" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`gospel-tab-${tab.id}`}
                  aria-selected={figure === tab.id}
                  aria-controls={`gospel-panel-${tab.id}`}
                  onClick={() => setFigure(tab.id)}
                  className={`chip min-h-[2.5rem] !px-4 !text-sm ${figure === tab.id ? "chip-active" : ""}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          {/* Both stay in the document so print (and no-JS) gets each picture. */}
          <div
            id="gospel-panel-bridge"
            role="tabpanel"
            aria-labelledby="gospel-tab-bridge"
            className={figure === "bridge" ? "" : "hidden print:block"}
          >
            <SalvationBridge />
          </div>
          <div
            id="gospel-panel-road"
            role="tabpanel"
            aria-labelledby="gospel-tab-road"
            className={figure === "road" ? "" : "hidden print:mt-6 print:block"}
          >
            <RomanRoad />
          </div>
        </section>

        {/* The response — quiet, spacious, nothing to click before you may pray */}
        <section id="prayer" className="scroll-mt-16 px-3 pt-16 md:px-5 md:pt-24">
          <div className="surface-night relative mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] border">
            <span aria-hidden className="night-wash" />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-72"
              style={{
                background:
                  "radial-gradient(50% 100% at 50% 0%, rgb(var(--gold-bright) / 0.16), transparent 70%)",
              }}
            />
            <div className="relative mx-auto max-w-2xl px-6 py-16 text-center md:px-10 md:py-24">
              <span className="reveal block text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
                {t.prayer.eyebrow}
              </span>
              <h2 className="reveal mt-5 text-balance font-serif text-4xl leading-tight text-white md:text-5xl">
                {t.prayer.heading}
              </h2>
              <p className="reveal mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/75">
                {t.prayer.intro}
              </p>

              <div
                className={`reveal mt-10 rounded-3xl border border-white/10 bg-white/[0.05] px-6 py-8 md:px-10 md:py-12 ${
                  dir === "rtl" ? "text-right" : "text-left"
                }`}
              >
                <p
                  dir={dir}
                  className="whitespace-pre-line font-serif text-xl leading-[1.75] text-white md:text-2xl md:leading-[1.75]"
                  style={{ fontFamily: dir === "rtl" ? "ui-serif, Georgia, serif" : undefined }}
                >
                  {t.prayer.body}
                </p>
              </div>

              <div className="no-print mt-6 flex justify-center" dir="ltr">
                <button
                  type="button"
                  onClick={copyPrayer}
                  className="btn btn-night btn-sm !px-4 !py-2.5"
                >
                  Copy these words
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* What happens next */}
        <section id="next" className="mx-auto max-w-5xl scroll-mt-16 px-5 pt-16 md:pt-24">
          <div className="no-print grid gap-4 md:grid-cols-2" dir="ltr" lang="en">
            <Link
              href="/new-believer"
              className="card card-hover reveal group relative flex flex-col overflow-hidden p-6 text-left md:p-8"
            >
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-flame-50 text-flame-700 transition-colors duration-300 group-hover:bg-flame-600 group-hover:text-[rgb(var(--on-flame))]">
                <Glyph id="sparkles" size={22} strokeWidth={1.6} />
              </span>
              <span className="eyebrow mt-6">If you prayed that</span>
              <span className="mt-2 font-serif text-2xl leading-snug text-ink-900 md:text-3xl">
                Welcome home. Here are your first thirty days.
              </span>
              <span className="mt-3 leading-relaxed text-ink-600">
                Each day has one short Scripture and one small step, and there's nothing to sign up for.
              </span>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-flame-700">
                <span className="link-underline">Just said yes? Start here</span>
                <span
                  aria-hidden
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
            </Link>

            <div
              className="card-subtle reveal flex flex-col p-6 text-left md:p-8"
              style={{ "--reveal-delay": "80ms" } as React.CSSProperties}
            >
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ink-100 text-ink-600">
                <Glyph id="compass" size={22} strokeWidth={1.6} />
              </span>
              <span className="eyebrow mt-6 !text-ink-500">If you are still thinking</span>
              <span className="mt-2 font-serif text-2xl leading-snug text-ink-900 md:text-3xl">
                Take all the time you need.
              </span>
              <span className="mt-3 leading-relaxed text-ink-600">
                Nobody is counting. Look at Jesus for yourself, and bring your hardest questions.
              </span>
              <span className="mt-6 flex flex-wrap gap-2">
                <Link href="/jesus" className="btn btn-outline btn-sm !px-4 !py-2.5">
                  Meet Jesus
                </Link>
                <Link href="/apologetics" className="btn btn-outline btn-sm !px-4 !py-2.5">
                  Hard questions
                </Link>
                <Link href="/connect" className="btn btn-outline btn-sm !px-4 !py-2.5">
                  Talk to a pastor
                </Link>
              </span>
            </div>
          </div>

          <div className="mt-16 md:mt-20">
            <h2 className="reveal max-w-3xl text-balance font-serif text-3xl leading-tight text-ink-900 md:text-4xl">
              {t.next.heading}
            </h2>
            <ol className="mt-8 grid gap-3 sm:grid-cols-2 md:gap-4">
              {t.next.steps.map((s, i) => (
                <li
                  key={s.title}
                  className="card reveal p-5 md:p-6"
                  style={{ "--reveal-delay": `${i * 60}ms` } as React.CSSProperties}
                >
                  <div className="flex items-baseline gap-3">
                    <span className="tabular font-serif text-3xl leading-none text-flame-700">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="font-serif text-xl leading-snug text-ink-900">{s.title}</h3>
                  </div>
                  <p className="mt-3 leading-relaxed text-ink-700">{s.body}</p>
                </li>
              ))}
            </ol>

            <div className="no-print mt-8 flex flex-wrap gap-3">
              <Link href="/read" className="btn btn-dark">
                {t.cta.readJohn} <span aria-hidden>{dir === "rtl" ? "←" : "→"}</span>
              </Link>
              <Link href="/pray" className="btn btn-outline">
                {t.cta.learnPray}
              </Link>
              <Link href="/connect" className="btn btn-outline">
                {t.cta.findChurch}
              </Link>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}

/* One movement of the story. The surface carries the plot: light, then
   dim, then light breaking into the dark, then day again. */
function Movement({
  m,
  index,
  total,
  alsoSee,
  nextId,
  nextLabel,
}: {
  m: GospelMovement;
  index: number;
  total: number;
  alsoSee: string;
  nextId?: string;
  nextLabel?: string;
}) {
  const night = index === 2;
  const dim = index === 1;
  const refHref = referenceHref(m.reference);

  const body = (
    <div className="mx-auto max-w-3xl px-6 py-16 md:px-8 md:py-28">
      <div className="reveal">
        <div className="flex items-end gap-4">
          <span
            className={[
              "tabular pt-2 font-serif text-7xl leading-none md:text-[7.5rem]",
              night ? "gradient-gold" : dim ? "text-ink-400" : "gradient-text",
            ].join(" ")}
          >
            {m.number}
          </span>
          <span
            className={[
              "tabular pb-1 text-[11px] font-medium uppercase tracking-[0.2em] md:pb-3",
              night ? "text-white/60" : "text-ink-500",
            ].join(" ")}
          >
            / {String(total).padStart(2, "0")}
          </span>
        </div>
        <h2
          className={[
            "mt-6 text-balance font-serif text-[2.6rem] leading-[1.05] tracking-tight md:text-6xl",
            night ? "text-white" : "text-ink-900",
          ].join(" ")}
        >
          {m.title}
        </h2>
        <p
          className={[
            "mt-4 font-serif text-xl italic leading-snug md:text-2xl",
            night ? "text-[rgb(var(--gold-bright))]" : "text-ink-500",
          ].join(" ")}
        >
          {m.subtitle}
        </p>
      </div>

      <figure
        className={[
          "reveal mt-10 border-s-2 ps-5 md:mt-14 md:ps-8",
          night ? "border-[rgb(var(--gold))]" : "border-flame-300",
        ].join(" ")}
      >
        <blockquote
          className={[
            "font-serif text-[1.45rem] leading-[1.4] md:text-[2rem] md:leading-[1.35]",
            night ? "text-white" : "text-ink-900",
          ].join(" ")}
        >
          &ldquo;{m.scripture}&rdquo;
        </blockquote>
        <figcaption
          className={["mt-4 text-sm", night ? "text-white/70" : "text-ink-500"].join(" ")}
        >
          {refHref ? (
            <Link
              href={refHref}
              className={[
                "link-underline",
                night ? "hover:text-white" : "hover:text-flame-700",
              ].join(" ")}
            >
              {m.reference}
            </Link>
          ) : (
            m.reference
          )}
        </figcaption>
      </figure>

      <p
        className={[
          "reveal mt-10 text-lg leading-[1.8] md:mt-12 md:text-xl md:leading-[1.8]",
          night ? "text-white/85" : "text-ink-800",
        ].join(" ")}
      >
        {m.body}
      </p>

      <div
        className={[
          "reveal mt-10 border-t pt-5",
          night ? "border-white/10" : "border-ink-200",
        ].join(" ")}
      >
        <div
          className={[
            "text-[11px] font-medium uppercase tracking-[0.2em]",
            night ? "text-white/60" : "text-ink-500",
          ].join(" ")}
        >
          {alsoSee}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {m.echoes.map((e) => {
            const href = referenceHref(e);
            const cls = night
              ? "inline-flex min-h-[2.25rem] items-center rounded-full border border-white/15 bg-white/[0.06] px-3.5 text-sm text-white/80"
              : "chip min-h-[2.25rem] !px-3.5 !text-sm";
            return href ? (
              <Link
                key={e}
                href={href}
                className={`${cls} ${night ? "transition-colors hover:border-white/40 hover:text-white" : ""}`}
              >
                {e}
              </Link>
            ) : (
              <span key={e} className={cls}>
                {e}
              </span>
            );
          })}
        </div>
      </div>

      {nextId && (
        <div className="no-print mt-12 flex justify-center md:mt-16" dir="ltr">
          <button
            type="button"
            onClick={() => jumpToSection(nextId)}
            className={[
              "group flex flex-col items-center gap-2 rounded-2xl px-4 py-2 text-sm transition-colors",
              night ? "text-white/60 hover:text-white" : "text-ink-500 hover:text-flame-700",
            ].join(" ")}
          >
            <span>{nextLabel}</span>
            <span
              aria-hidden
              className={[
                "grid h-10 w-10 place-items-center rounded-full border transition-transform duration-300 group-hover:translate-y-1",
                night ? "border-white/20" : "border-ink-300",
              ].join(" ")}
            >
              ↓
            </span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <li id={`movement-${m.number}`} className="scroll-mt-16">
      {night ? (
        <div className="px-3 pt-10 md:px-5 md:pt-16">
          <div className="surface-night relative mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] border">
            <span aria-hidden className="night-wash" />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-80"
              style={{
                background:
                  "radial-gradient(45% 100% at 50% 0%, rgb(var(--fl-500) / 0.22), transparent 70%)",
              }}
            />
            <div className="relative">{body}</div>
          </div>
        </div>
      ) : dim ? (
        <div className="bg-ink-100/70">{body}</div>
      ) : (
        body
      )}
    </li>
  );
}
