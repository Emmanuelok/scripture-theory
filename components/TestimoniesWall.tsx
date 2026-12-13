"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  displayName,
  isTestimonyCloudConfigured,
  listPublishedTestimonies,
  type PublishedTestimony,
} from "@/lib/testimonies-cloud";
import RefLink from "@/components/library/RefLink";
import { LockIcon } from "@/components/library/icons";

/* The public wall shows a first name (or initials) and a country — never a
   city. `place` is stored as "City, Country", so only its last part is shown;
   a lone value is shown only when it is recognisably a country. */
const COUNTRY_ALIASES = [
  "usa", "us", "u.s.", "u.s.a.", "america", "uk", "u.k.", "england", "scotland", "wales",
  "northern ireland", "uae", "drc", "dr congo", "ivory coast", "czech republic", "turkey",
  "burma", "holland", "south korea", "north korea", "russia", "palestine", "macedonia",
];

function knownCountries(): Set<string> {
  const names = new Set<string>(COUNTRY_ALIASES);
  try {
    const locales = Array.from(new Set(["en", navigator.language].filter(Boolean)));
    const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (const locale of locales) {
      const dn = new Intl.DisplayNames([locale], { type: "region", fallback: "none" });
      for (const a of A) {
        for (const b of A) {
          const name = dn.of(a + b);
          if (name) names.add(name.toLowerCase());
        }
      }
    }
  } catch {
    /* Older browsers: fall back to the short list above. */
  }
  return names;
}

function countryOnly(place: string | null, countries: Set<string>): string | null {
  if (!place) return null;
  const parts = place.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  const last = parts[parts.length - 1];
  if (parts.length > 1) return last;
  return countries.has(last.toLowerCase()) ? last : null;
}

/**
 * The witness page's "real testimonies" section. Replaces the previous
 * static array of placeholder stories with a live feed from Supabase.
 *
 * Empty / unconfigured states render warmly — the page never looks broken.
 */
export default function TestimoniesWall() {
  const [configured] = useState(() => isTestimonyCloudConfigured());
  const [testimonies, setTestimonies] = useState<PublishedTestimony[]>([]);
  const [loading, setLoading] = useState(true);
  const countries = useMemo(() => (testimonies.length ? knownCountries() : new Set<string>()), [testimonies.length]);

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const rows = await listPublishedTestimonies(60);
        if (cancelled) return;
        setTestimonies(rows);
      } catch {
        /* An unreachable database reads as "no stories yet", never as a broken page. */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [configured]);

  if (loading) {
    return (
      <div className="mt-12" role="status" aria-live="polite">
        <span className="sr-only">Loading the witnesses…</span>
        <div className="skeleton h-56 w-full rounded-[2rem]" />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="skeleton h-40 rounded-3xl" />
          <div className="skeleton h-40 rounded-3xl" />
        </div>
      </div>
    );
  }

  // No published testimonies (yet) — be warm, not broken.
  if (testimonies.length === 0) {
    return (
      <section className="card relative mt-12 overflow-hidden p-6 md:p-10">
        <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-flame-500" />
        <div className="eyebrow">Stories from the Body</div>
        <h2 className="mt-2 text-balance font-serif text-3xl leading-tight text-ink-900 md:text-4xl">
          The first testimonies are being written.
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-ink-700">
          We deliberately publish no placeholder &ldquo;stories.&rdquo; The Lord is meeting real
          people in real places, and when they share their stories with us, this is where the
          Body will read them. Will you be the first?
        </p>
        <p className="mt-3 max-w-2xl text-sm italic leading-relaxed text-ink-600">
          &ldquo;They overcame him by the blood of the Lamb, and by the word of their
          testimony.&rdquo; — Revelation 12:11
        </p>
        <Link href="/witness/share" className="btn btn-primary mt-6">
          Share your testimony <span aria-hidden>→</span>
        </Link>
        {!configured && (
          <p className="mt-5 text-[11px] italic text-ink-500">
            Maintainer: set <code className="rounded bg-ink-100 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
            and <code className="rounded bg-ink-100 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
            and run the SQL in <code className="rounded bg-ink-100 px-1.5 py-0.5">lib/testimonies-cloud.ts</code>{" "}
            to enable the queue.
          </p>
        )}
      </section>
    );
  }

  const [featured, ...rest] = testimonies;
  const featuredCountry = countryOnly(featured.place, countries);

  return (
    <section aria-label="Testimonies" className="mt-12">
      {/* Featured testimony — most-recent published */}
      <article className="surface-night relative overflow-hidden rounded-[2rem] border p-6 shadow-lift md:p-10">
        <span aria-hidden className="night-wash" />
        <div className="relative">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
            Testimony{featuredCountry ? ` · ${featuredCountry}` : ""}
          </div>
          <h2 className="mt-2 font-serif text-3xl leading-tight text-white md:text-5xl">
            {displayName(featured)}
          </h2>
          {featured.verse && (
            <div className="mt-2 text-sm text-[rgb(var(--gold-bright))]">
              <RefLink reference={featured.verse} />
            </div>
          )}
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            <DarkBlock label="Before">{featured.before_text}</DarkBlock>
            <DarkBlock label="Jesus met me">{featured.encounter}</DarkBlock>
            <DarkBlock label="Now">{featured.now_text}</DarkBlock>
          </div>
        </div>
      </article>

      {/* Remaining testimonies — uniform tile grid */}
      {rest.length > 0 && (
        <div className="mt-10">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-serif text-2xl text-ink-900 md:text-3xl">
              More stories of the same Lord
            </h2>
            <p className="text-sm italic text-ink-500">Christ is known in many languages and among many peoples.</p>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2">
            {rest.map((t) => {
              const country = countryOnly(t.place, countries);
              return (
                <li key={t.id} className="card p-5 md:p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-xl text-ink-900">{displayName(t)}</h3>
                    {t.verse && (
                      <RefLink
                        reference={t.verse}
                        className="text-[11px] font-medium uppercase tracking-[0.14em] text-flame-700"
                      />
                    )}
                  </div>
                  {country && (
                    <div className="mt-0.5 text-xs uppercase tracking-[0.14em] text-ink-500">
                      {country}
                    </div>
                  )}
                  <div className="mt-4 grid grid-cols-1 gap-2 text-sm">
                    <LightBlock label="Before">{t.before_text}</LightBlock>
                    <LightBlock label="Jesus met me">{t.encounter}</LightBlock>
                    <LightBlock label="Now">{t.now_text}</LightBlock>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-ink-500">
        <LockIcon size={13} className="mt-0.5 shrink-0" />
        Every story is shared with its writer&rsquo;s consent. Beside each one the wall shows a
        first name or initials and a country, but never a surname, a city or contact details.
      </p>
    </section>
  );
}

function DarkBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
      <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[rgb(var(--gold-bright))]">
        {label}
      </div>
      <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-white/90">{children}</p>
    </div>
  );
}
function LightBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-ink-200 bg-ink-50 p-3.5">
      <div className="eyebrow">{label}</div>
      <p className="mt-1 whitespace-pre-line text-[15px] leading-relaxed text-ink-800">{children}</p>
    </div>
  );
}
