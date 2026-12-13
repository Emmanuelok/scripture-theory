"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useAuth } from "@/lib/auth";
import { formatDistance } from "@/lib/geo";
import type { OsmChurch } from "@/lib/overpass";
import { Glyph } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import IntroRequestModal from "@/components/IntroRequestModal";
import SearchField from "@/components/library/SearchField";
import { Highlight, matchesQuery } from "@/components/library/Highlight";
import { ArrowIcon, CheckIcon, ExternalIcon, LockIcon } from "@/components/library/icons";

type Step = "location" | "distance" | "tradition" | "results";

const STEPS: { id: Step; label: string; short: string }[] = [
  { id: "location", label: "Where you are", short: "Where" },
  { id: "distance", label: "How far", short: "How far" },
  { id: "tradition", label: "Tradition", short: "Tradition" },
  { id: "results", label: "Churches", short: "Churches" },
];

const TRADITION_OPTIONS: { id: string; label: string; note?: string }[] = [
  { id: "any", label: "Open to any Christian tradition" },
  { id: "catholic", label: "Roman Catholic" },
  { id: "orthodox", label: "Orthodox", note: "Greek · Russian · Coptic · others" },
  { id: "anglican", label: "Anglican / Episcopal" },
  { id: "baptist", label: "Baptist" },
  { id: "methodist", label: "Methodist" },
  { id: "lutheran", label: "Lutheran" },
  { id: "presbyterian", label: "Presbyterian" },
  { id: "reformed", label: "Reformed" },
  { id: "pentecostal", label: "Pentecostal / Charismatic" },
  { id: "evangelical", label: "Evangelical" },
  { id: "nondenominational", label: "Non-denominational" },
  { id: "adventist", label: "Seventh-day Adventist" },
];

const RADII = [
  { km: 1, label: "Walking distance" },
  { km: 5, label: "Short drive" },
  { km: 15, label: "Across town" },
  { km: 50, label: "Anywhere in the region" },
];

type Place = { lat: number; lng: number; displayName: string };
type DecoratedChurch = OsmChurch & { distanceKm: number };

export default function ChurchFinderWizard() {
  const [step, setStep] = useState<Step>("location");
  const [place, setPlace] = useState<Place | null>(null);
  const [radiusKm, setRadiusKm] = useState<number>(5);
  const [tradition, setTradition] = useState<string>("any");

  const [results, setResults] = useState<DecoratedChurch[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [introOpen, setIntroOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  // Only the most recent search may write its answer (filters can change mid-flight).
  const searchSeq = useRef(0);

  // On every step change, bring the wizard's top back into view and put focus on the new
  // question, so keyboard and screen-reader users continue from the right place.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const root = rootRef.current;
    if (root && root.getBoundingClientRect().top < 0) {
      root.scrollIntoView({ block: "start", behavior: "instant" });
    }
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  async function runSearch(p: Place, r: number, d: string) {
    const seq = ++searchSeq.current;
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const res = await fetch(
        `/api/churches/search?lat=${p.lat}&lng=${p.lng}&radius=${r}&denomination=${encodeURIComponent(d)}&limit=30`,
      );
      const data = await res.json();
      if (seq !== searchSeq.current) return;
      if (!res.ok || !data.ok) {
        setError(data?.message || data?.error || "We couldn't reach the church directory.");
      } else {
        setResults((data.churches as DecoratedChurch[]) ?? []);
      }
    } catch {
      if (seq !== searchSeq.current) return;
      setError("We couldn't reach the church directory.");
    } finally {
      if (seq === searchSeq.current) setLoading(false);
    }
  }

  function startOver() {
    searchSeq.current++;
    setStep("location");
    setPlace(null);
    setRadiusKm(5);
    setTradition("any");
    setResults(null);
    setError(null);
    setLoading(false);
  }

  const idx = STEPS.findIndex((s) => s.id === step);
  // A step can be revisited once the one before it has been answered.
  const reachable: Record<Step, boolean> = {
    location: true,
    distance: !!place,
    tradition: !!place && idx >= 1,
    results: !!place && step === "results",
  };

  const traditionLabel = TRADITION_OPTIONS.find((t) => t.id === tradition)?.label ?? "Any";
  const answers: Partial<Record<Step, string>> = {
    location: place?.displayName,
    distance: idx >= 2 ? `Up to ${radiusKm} km` : undefined,
    tradition: idx >= 3 ? traditionLabel : undefined,
  };

  return (
    <div ref={rootRef} className="scroll-mt-4">
      <StepRail step={step} reachable={reachable} answers={answers} onGo={setStep} />

      <div className="mt-5">
        {step === "location" && (
          <LocationStep
            headingRef={headingRef}
            current={place}
            onPicked={(p) => {
              setPlace(p);
              setStep("distance");
            }}
            onContinue={() => setStep("distance")}
          />
        )}

        {step === "distance" && (
          <DistanceStep
            headingRef={headingRef}
            value={radiusKm}
            onChange={setRadiusKm}
            onPick={(km) => {
              setRadiusKm(km);
              setStep("tradition");
            }}
            onBack={() => setStep("location")}
          />
        )}

        {step === "tradition" && (
          <TraditionStep
            headingRef={headingRef}
            value={tradition}
            onChange={setTradition}
            // CRITICAL: pass the freshly-picked `t` directly into runSearch.
            // If we relied on `tradition` state inside this closure, React's
            // async setState would leave us calling runSearch with the previous
            // value (e.g. "any") even though the user just chose "pentecostal".
            // That's the bug that returned Catholic churches when Pentecostal
            // was selected.
            onPick={(t) => {
              setTradition(t);
              setStep("results");
              if (place) runSearch(place, radiusKm, t);
            }}
            onBack={() => setStep("distance")}
          />
        )}

        {step === "results" && (
          <ResultsStep
            headingRef={headingRef}
            place={place}
            radiusKm={radiusKm}
            tradition={tradition}
            results={results}
            loading={loading}
            error={error}
            onStartOver={startOver}
            onChangePlace={() => setStep("location")}
            onRadius={(km) => {
              setRadiusKm(km);
              if (place) runSearch(place, km, tradition);
            }}
            onTradition={(t) => {
              setTradition(t);
              if (place) runSearch(place, radiusKm, t);
            }}
            onRetry={() => {
              if (place) runSearch(place, radiusKm, tradition);
            }}
            onAskIntro={() => setIntroOpen(true)}
          />
        )}
      </div>

      {introOpen && (
        <IntroRequestModal
          // Stage 7 of the Path is "Belong" — a committed local church.
          stage={7}
          defaultCity={cityFrom(place)}
          defaultCountry={countryFrom(place)}
          onFindChurch={() => setIntroOpen(false)}
          onClose={() => setIntroOpen(false)}
        />
      )}
    </div>
  );
}

/** "Lagos, Lagos State, Nigeria" → "Lagos". Device locations have no name to offer. */
function cityFrom(place: Place | null): string | undefined {
  if (!place || place.displayName === "My location") return undefined;
  return place.displayName.split(",")[0]?.trim() || undefined;
}

function countryFrom(place: Place | null): string | undefined {
  if (!place || place.displayName === "My location") return undefined;
  const parts = place.displayName.split(",").map((s) => s.trim());
  return parts.length > 1 ? parts[parts.length - 1] : undefined;
}

/* —— Progress —— */

function StepRail({
  step,
  reachable,
  answers,
  onGo,
}: {
  step: Step;
  reachable: Record<Step, boolean>;
  answers: Partial<Record<Step, string>>;
  onGo: (s: Step) => void;
}) {
  const idx = STEPS.findIndex((s) => s.id === step);
  const pct = (idx / (STEPS.length - 1)) * 100;

  return (
    <nav aria-label="Church finder progress">
      <p className="sr-only" aria-live="polite">
        Step {idx + 1} of {STEPS.length}: {STEPS[idx].label}
      </p>
      <div className="relative">
        {/* The track runs between the centres of the first and last markers. */}
        <div aria-hidden className="absolute left-[12.5%] right-[12.5%] top-[1.125rem] h-0.5 bg-ink-200">
          <div
            className="h-full bg-flame-500 transition-[width] duration-500 ease-out motion-reduce:transition-none"
            style={{ width: `${pct}%` }}
          />
        </div>
        <ol className="relative grid grid-cols-4">
          {STEPS.map((s, i) => {
            const done = i < idx;
            const current = i === idx;
            const canGo = !current && reachable[s.id] && i < idx;
            const marker = (
              <span
                className={[
                  "tabular grid h-9 w-9 place-items-center rounded-full border-2 text-sm font-semibold transition-colors duration-300",
                  current
                    ? "border-flame-500 bg-flame-500 text-white shadow-glow"
                    : done
                      ? "border-flame-500 bg-card text-flame-700"
                      : "border-ink-200 bg-card text-ink-400",
                ].join(" ")}
              >
                {done ? <CheckIcon size={15} /> : i + 1}
              </span>
            );
            const text = (
              <>
                <span
                  className={`mt-2 block text-xs font-medium sm:text-[13px] ${
                    current ? "text-ink-900" : done ? "text-ink-700" : "text-ink-400"
                  }`}
                >
                  <span className="sm:hidden">{s.short}</span>
                  <span className="hidden sm:inline">{s.label}</span>
                </span>
                {answers[s.id] && (
                  <span className="mx-auto mt-0.5 hidden max-w-[11rem] truncate text-xs text-ink-500 sm:block">
                    {answers[s.id]}
                  </span>
                )}
              </>
            );
            return (
              <li key={s.id} aria-current={current ? "step" : undefined} className="text-center">
                {canGo ? (
                  <button
                    type="button"
                    onClick={() => onGo(s.id)}
                    className="group mx-auto flex w-full flex-col items-center rounded-xl pb-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame-500"
                    aria-label={`Go back to step ${i + 1}: ${s.label}${
                      answers[s.id] ? ` (${answers[s.id]})` : ""
                    }`}
                  >
                    {marker}
                    <span className="group-hover:underline">{text}</span>
                  </button>
                ) : (
                  <div className="flex flex-col items-center pb-1">
                    {marker}
                    <span>{text}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

/* —— Step 1: Location —— */

function LocationStep({
  headingRef,
  current,
  onPicked,
  onContinue,
}: {
  headingRef: React.RefObject<HTMLHeadingElement>;
  current: Place | null;
  onPicked: (p: Place) => void;
  onContinue: () => void;
}) {
  const [q, setQ] = useState("");
  const [matches, setMatches] = useState<Place[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [lookupErr, setLookupErr] = useState<string | null>(null);
  const [geoBusy, setGeoBusy] = useState(false);
  const [geoErr, setGeoErr] = useState<string | null>(null);
  const uid = useId();

  async function lookup() {
    const term = q.trim();
    if (!term) return;
    setSearching(true);
    setLookupErr(null);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(term)}`);
      const data = await res.json();
      const results = (data.results ?? []).map(
        (r: { lat: number; lng: number; displayName: string }) => ({
          lat: r.lat,
          lng: r.lng,
          displayName: r.displayName,
        }),
      );
      setMatches(results);
    } catch {
      setMatches(null);
      setLookupErr("We couldn't reach the place search just now. Check your connection and try again.");
    } finally {
      setSearching(false);
    }
  }

  function useMyLocation() {
    if (!("geolocation" in navigator)) {
      setGeoErr("Your browser doesn't support geolocation. Type a city or address instead.");
      return;
    }
    setGeoBusy(true);
    setGeoErr(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoBusy(false);
        onPicked({ lat: pos.coords.latitude, lng: pos.coords.longitude, displayName: "My location" });
      },
      (err) => {
        setGeoBusy(false);
        setGeoErr(err.message || "We couldn't read your location. Type a city or address instead.");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60_000 },
    );
  }

  return (
    <StepCard headingRef={headingRef} eyebrow="Question 1 of 3" title="Where are you?">
      <p className="leading-relaxed text-ink-700">
        We'll search OpenStreetMap for Christian churches near you. We only show churches that community
        contributors have tagged, and we never invent listings.
      </p>

      {current && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-flame-500/40 bg-flame-50 p-4">
          <div className="min-w-0">
            <div className="eyebrow">Your answer so far</div>
            <div className="mt-1 truncate font-medium text-ink-900">{current.displayName}</div>
          </div>
          <button type="button" onClick={onContinue} className="btn btn-primary btn-sm">
            Keep this
            <ArrowIcon size={14} />
          </button>
        </div>
      )}

      <div className="mt-6">
        <button
          type="button"
          onClick={useMyLocation}
          disabled={geoBusy}
          className="btn btn-dark w-full disabled:opacity-60 sm:w-auto"
        >
          <Glyph id="compass" size={18} strokeWidth={1.7} />
          {geoBusy ? "Reading your location…" : "Use my current location"}
        </button>
        {geoErr && (
          <p role="alert" className="mt-3 text-sm text-flame-700">
            {geoErr}
          </p>
        )}

        <div className="my-6 flex items-center gap-4 text-xs uppercase tracking-[0.18em] text-ink-400">
          <span aria-hidden className="h-px flex-1 bg-ink-200" />
          or type a city / address
          <span aria-hidden className="h-px flex-1 bg-ink-200" />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookup();
          }}
          className="flex flex-col gap-2 sm:flex-row"
          role="search"
        >
          <label htmlFor={`${uid}-place`} className="sr-only">
            City, town or address
          </label>
          <input
            id={`${uid}-place`}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="e.g. Lagos, Nigeria · 123 Main St, Austin · São Paulo"
            autoComplete="off"
            enterKeyHint="search"
            className="input flex-1 text-base"
          />
          <button
            type="submit"
            disabled={!q.trim() || searching}
            className="btn btn-primary shrink-0 disabled:opacity-60"
          >
            {searching ? "Searching…" : "Search"}
          </button>
        </form>

        <div aria-live="polite">
          {lookupErr && <p className="mt-3 text-sm text-flame-700">{lookupErr}</p>}
          {matches && matches.length === 0 && (
            <p className="mt-3 text-sm text-ink-600">No place matched that. Try a city name.</p>
          )}
          {matches && matches.length > 0 && (
            <>
              <p className="mt-4 text-xs text-ink-500">
                {matches.length} {matches.length === 1 ? "place" : "places"} found. Choose yours:
              </p>
              <ul className="mt-2 divide-y divide-ink-200 overflow-hidden rounded-2xl border border-ink-200 bg-card">
                {matches.map((m, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => onPicked(m)}
                      className="flex min-h-[3.25rem] w-full items-center gap-3 px-4 py-3 text-left text-sm text-ink-900 transition-colors hover:bg-flame-50 focus-visible:bg-flame-50 focus-visible:outline-none"
                    >
                      <Glyph id="map" size={18} strokeWidth={1.6} className="shrink-0 text-flame-700" />
                      <span className="min-w-0 flex-1">{m.displayName}</span>
                      <ArrowIcon size={14} className="shrink-0 text-ink-400" />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-ink-500">
        <LockIcon size={13} className="mt-0.5 shrink-0" />
        Our server passes your location only to public OpenStreetMap services: Nominatim to look up a place you type and the Overpass API to find churches near you. We don't track it.
      </p>
    </StepCard>
  );
}

/* —— Step 2: Distance —— */

function DistanceStep({
  headingRef,
  value,
  onChange,
  onPick,
  onBack,
}: {
  headingRef: React.RefObject<HTMLHeadingElement>;
  value: number;
  onChange: (km: number) => void;
  onPick: (km: number) => void;
  onBack: () => void;
}) {
  return (
    <StepCard
      headingRef={headingRef}
      eyebrow="Question 2 of 3"
      title="How far are you willing to travel?"
    >
      <p className="leading-relaxed text-ink-700">
        Pick a starting radius. You can widen it on the next screen if needed.
      </p>
      <ChoiceGroup
        label="How far are you willing to travel?"
        className="mt-6 grid gap-3 sm:grid-cols-2"
        options={RADII.map((r, i) => ({
          id: r.km,
          body: (on: boolean) => (
            <span className="flex items-center gap-4">
              <RangeMark level={i} on={on} />
              <span className="min-w-0">
                <span className="block font-serif text-xl leading-snug">{r.label}</span>
                <span className={`mt-0.5 block text-sm ${on ? "text-white/70" : "text-ink-500"}`}>
                  up to {r.km} km
                </span>
              </span>
            </span>
          ),
        }))}
        value={value}
        onChange={onChange}
        onCommit={onPick}
      />
      <StepNav onBack={onBack} onNext={() => onPick(value)} nextLabel="Continue" />
    </StepCard>
  );
}

/** Concentric rings that widen with the radius — a quick picture of "how far". */
function RangeMark({ level, on }: { level: number; on: boolean }) {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      aria-hidden
      className={`shrink-0 ${on ? "text-[rgb(var(--gold-bright))]" : "text-flame-600"}`}
    >
      {[0, 1, 2, 3].map((ring) => (
        <circle
          key={ring}
          cx="22"
          cy="22"
          r={5 + ring * 5}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity={ring <= level ? 0.95 : 0.18}
        />
      ))}
      <circle cx="22" cy="22" r="2.2" fill="currentColor" />
    </svg>
  );
}

/* —— Step 3: Tradition —— */

function TraditionStep({
  headingRef,
  value,
  onChange,
  onPick,
  onBack,
}: {
  headingRef: React.RefObject<HTMLHeadingElement>;
  value: string;
  onChange: (t: string) => void;
  onPick: (t: string) => void;
  onBack: () => void;
}) {
  return (
    <StepCard
      headingRef={headingRef}
      eyebrow="Question 3 of 3"
      title="Any tradition you'd like to start with?"
    >
      <p className="leading-relaxed text-ink-700">
        Pick a starting point. You can widen it on the next screen. It isn't our place to decide which
        faithful church a believer chooses. We only help you narrow the first list.
      </p>
      <ChoiceGroup
        label="Any tradition you'd like to start with?"
        className="mt-6 grid gap-2.5 sm:grid-cols-2"
        options={TRADITION_OPTIONS.map((t) => ({
          id: t.id,
          wide: t.id === "any",
          body: (on: boolean) => (
            <span className="block">
              <span className="block font-serif text-lg leading-snug">{t.label}</span>
              {t.note && (
                <span className={`mt-0.5 block text-xs ${on ? "text-white/70" : "text-ink-500"}`}>
                  {t.note}
                </span>
              )}
            </span>
          ),
        }))}
        value={value}
        onChange={onChange}
        onCommit={onPick}
      />
      <StepNav onBack={onBack} onNext={() => onPick(value)} nextLabel="Show churches" />
    </StepCard>
  );
}

/**
 * A radio group of large cards. A click or tap chooses the option and moves on (one tap per
 * question); with the keyboard the arrow keys move the choice and Enter moves on.
 */
function ChoiceGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
  onCommit,
  className = "",
}: {
  label: string;
  options: { id: T; body: (on: boolean) => ReactNode; wide?: boolean }[];
  value: T;
  onChange: (v: T) => void;
  onCommit: (v: T) => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const cur = options.findIndex((o) => o.id === value);
    let next = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (cur + 1) % options.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft")
      next = (cur - 1 + options.length) % options.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = options.length - 1;
    if (next < 0) return;
    e.preventDefault();
    onChange(options[next].id);
    ref.current?.querySelectorAll<HTMLButtonElement>("[role=radio]")[next]?.focus();
  }

  return (
    <div ref={ref} role="radiogroup" aria-label={label} onKeyDown={onKeyDown} className={className}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={String(o.id)}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onCommit(o.id)}
            className={[
              "relative min-h-[4rem] rounded-2xl border p-4 pr-12 text-left transition-colors duration-150 md:p-5 md:pr-12",
              o.wide ? "sm:col-span-2" : "",
              on
                ? "surface-night !border-flame-500 text-white"
                : "border-ink-200 bg-card text-ink-900 hover:border-flame-500",
            ].join(" ")}
          >
            {o.body(on)}
            <span
              aria-hidden
              className={`absolute right-4 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full border ${
                on ? "border-transparent bg-flame-500 text-white" : "border-ink-300 text-transparent"
              }`}
            >
              <CheckIcon size={13} />
            </span>
          </button>
        );
      })}
    </div>
  );
}

function StepNav({
  onBack,
  onNext,
  nextLabel,
}: {
  onBack: () => void;
  onNext: () => void;
  nextLabel: string;
}) {
  return (
    <div className="mt-7 flex items-center justify-between gap-3 border-t border-ink-200 pt-5">
      <button type="button" onClick={onBack} className="btn btn-ghost">
        <ArrowIcon size={15} className="rotate-180" />
        Back
      </button>
      <button type="button" onClick={onNext} className="btn btn-primary">
        {nextLabel}
        <ArrowIcon size={15} />
      </button>
    </div>
  );
}

/* —— Step 4: Results —— */

function ResultsStep({
  headingRef,
  place,
  radiusKm,
  tradition,
  results,
  loading,
  error,
  onStartOver,
  onChangePlace,
  onRadius,
  onTradition,
  onRetry,
  onAskIntro,
}: {
  headingRef: React.RefObject<HTMLHeadingElement>;
  place: Place | null;
  radiusKm: number;
  tradition: string;
  results: DecoratedChurch[] | null;
  loading: boolean;
  error: string | null;
  onStartOver: () => void;
  onChangePlace: () => void;
  onRadius: (km: number) => void;
  onTradition: (t: string) => void;
  onRetry: () => void;
  onAskIntro: () => void;
}) {
  const uid = useId();
  const [filter, setFilter] = useState("");
  // Introductions are routed through the cloud; without it the offer would be a dead end.
  const { configured: canIntroduce } = useAuth();

  const shown = useMemo(() => {
    if (!results) return [];
    if (!filter.trim()) return results;
    return results.filter((c) =>
      matchesQuery(
        [c.name, c.denomination, c.address.full, c.address.street, c.address.city]
          .filter(Boolean)
          .join(" "),
        filter,
      ),
    );
  }, [results, filter]);

  const count = results?.length ?? 0;
  const nextKm = RADII.find((r) => r.km > radiusKm)?.km;

  return (
    <div className="space-y-5">
      <section className="card p-5 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="eyebrow">Searching near</div>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mt-1.5 font-serif text-2xl leading-tight text-ink-900 outline-none md:text-3xl"
            >
              {place?.displayName ?? "your location"}
            </h2>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button type="button" onClick={onChangePlace} className="btn btn-outline btn-sm">
              Change place
            </button>
            <button type="button" onClick={onStartOver} className="btn btn-ghost btn-sm">
              Start over
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-4 border-t border-ink-200 pt-5 md:grid-cols-[minmax(0,1fr)_16rem]">
          <div>
            <div id={`${uid}-radius`} className="text-xs font-medium text-ink-600">
              How far
            </div>
            <div role="group" aria-labelledby={`${uid}-radius`} className="mt-2 flex flex-wrap gap-2">
              {RADII.map((r) => (
                <button
                  key={r.km}
                  type="button"
                  aria-pressed={radiusKm === r.km}
                  onClick={() => radiusKm !== r.km && onRadius(r.km)}
                  title={r.label}
                  className={`chip min-h-[2.5rem] ${radiusKm === r.km ? "chip-active" : ""}`}
                >
                  {r.km} km
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor={`${uid}-tradition`} className="text-xs font-medium text-ink-600">
              Tradition
            </label>
            <select
              id={`${uid}-tradition`}
              value={tradition}
              onChange={(e) => onTradition(e.target.value)}
              className="input mt-2 !py-2.5 text-sm"
            >
              {TRADITION_OPTIONS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <p className="sr-only" role="status" aria-live="polite">
        {loading
          ? "Searching OpenStreetMap for churches…"
          : error
            ? "The search did not finish."
            : results
              ? `${count} ${count === 1 ? "church" : "churches"} found, nearest first.`
              : ""}
      </p>

      {loading && <ResultsSkeleton />}

      {error && !loading && (
        <div role="alert" className="card flex flex-wrap items-center justify-between gap-4 p-5 md:p-6">
          <div className="min-w-0 flex-1">
            <h3 className="font-serif text-xl text-ink-900">The search didn't finish.</h3>
            <p className="mt-1 text-sm leading-relaxed text-ink-600">{error}</p>
          </div>
          <button type="button" onClick={onRetry} className="btn btn-dark">
            Try again
          </button>
        </div>
      )}

      {!loading && !error && results && results.length === 0 && (
        <EmptyState
          glyph="church"
          title="No churches matched yet."
          action={
            <>
              {nextKm && (
                <button type="button" onClick={() => onRadius(nextKm)} className="btn btn-dark">
                  Widen to {nextKm} km
                </button>
              )}
              {tradition !== "any" && (
                <button type="button" onClick={() => onTradition("any")} className="btn btn-outline">
                  Try any tradition
                </button>
              )}
            </>
          }
        >
          OpenStreetMap may not have churches tagged in this area, or your filters may be narrow.
          Try widening the radius, or loosening the tradition.
        </EmptyState>
      )}

      {!loading && !error && results && results.length > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-700">
              <strong className="text-ink-900">{results.length}</strong> church
              {results.length === 1 ? "" : "es"} found, nearest first.
            </p>
            {results.length > 6 && (
              <SearchField
                id={`${uid}-filter`}
                label="Filter these churches by name or street"
                placeholder="Filter by name or street"
                value={filter}
                onChange={setFilter}
                count={filter.trim() ? `${shown.length} of ${results.length}` : undefined}
                className="w-full sm:w-80"
              />
            )}
          </div>

          {shown.length === 0 ? (
            <p className="card-subtle px-5 py-8 text-center text-sm text-ink-600">
              None of these {results.length} churches match “{filter.trim()}”.{" "}
              <button
                type="button"
                onClick={() => setFilter("")}
                className="font-medium text-flame-700 underline-offset-4 hover:underline"
              >
                Clear the filter
              </button>
            </p>
          ) : (
            <ol className="space-y-3">
              {shown.map((c) => (
                <ChurchCard
                  key={c.id}
                  church={c}
                  userLat={place?.lat}
                  userLng={place?.lng}
                  query={filter}
                />
              ))}
            </ol>
          )}

          <p className="text-xs leading-relaxed text-ink-500">
            Data: © OpenStreetMap contributors (ODbL), community-edited. Some entries may be
            incomplete or out of date, so please check with the church directly before visiting.
          </p>
        </>
      )}

      {!loading && canIntroduce && (
        <section className="surface-night relative overflow-hidden rounded-3xl border p-6 md:p-8">
          <span aria-hidden className="night-wash" />
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div className="max-w-xl">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
                Rather be introduced?
              </div>
              <h3 className="mt-2 font-serif text-2xl leading-snug text-white">
                Ask a pastor to get in touch.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/70">
                Walking into a new church alone can be hard. You can ask a pastor in your city to
                make the first move, and you'll see exactly what is shared before you send it.
              </p>
            </div>
            <button type="button" onClick={onAskIntro} className="btn btn-primary shrink-0">
              Request an introduction
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function ChurchCard({
  church,
  userLat,
  userLng,
  query,
}: {
  church: DecoratedChurch;
  userLat?: number;
  userLng?: number;
  query: string;
}) {
  const addressBits = [
    church.address.housenumber && church.address.street
      ? `${church.address.housenumber} ${church.address.street}`
      : church.address.street,
    church.address.city,
    church.address.state,
    church.address.postcode,
    church.address.country,
  ].filter(Boolean) as string[];
  const address = church.address.full ?? addressBits.join(", ");

  const directionsUrl = `https://www.google.com/maps/dir/?api=1${
    userLat !== undefined && userLng !== undefined ? `&origin=${userLat},${userLng}` : ""
  }&destination=${church.lat},${church.lng}`;

  const osmUrl = `https://www.openstreetmap.org/${church.osmType}/${church.id.split("/")[1]}`;
  const name = church.name ?? "Unnamed church";

  const facts: { label: string; value: ReactNode }[] = [];
  if (church.serviceTimes) facts.push({ label: "Services", value: church.serviceTimes });
  if (church.openingHours) facts.push({ label: "Hours", value: church.openingHours });
  if (church.phone)
    facts.push({
      label: "Phone",
      value: (
        <a href={`tel:${church.phone}`} className="text-flame-700 underline-offset-4 hover:underline">
          {church.phone}
        </a>
      ),
    });
  if (church.email)
    facts.push({
      label: "Email",
      value: (
        <a
          href={`mailto:${church.email}`}
          className="break-all text-flame-700 underline-offset-4 hover:underline"
        >
          {church.email}
        </a>
      ),
    });
  if (church.wheelchair && church.wheelchair !== "no")
    facts.push({ label: "Accessibility", value: `Wheelchair: ${church.wheelchair}` });

  return (
    <li className="card p-5 transition-colors hover:border-flame-500/50 md:p-6">
      <div className="flex items-start gap-4">
        <span
          aria-hidden
          className="hidden h-11 w-11 shrink-0 place-items-center rounded-2xl bg-flame-50 text-flame-700 sm:grid"
        >
          <Glyph id="church" size={22} strokeWidth={1.5} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
            <h3 className="min-w-0 font-serif text-xl leading-snug text-ink-900 md:text-2xl">
              <Highlight text={name} query={query} />
            </h3>
            <span className="tabular shrink-0 rounded-full bg-flame-50 px-3 py-1 text-xs font-semibold text-flame-700">
              {formatDistance(church.distanceKm)}
              <span className="sr-only"> away</span>
            </span>
          </div>

          <p className="mt-1 text-sm text-ink-500">
            {church.denomination ? (
              church.denomination
            ) : (
              <span className="italic">Denomination not listed in OpenStreetMap</span>
            )}
          </p>

          {address && (
            <p className="mt-2 text-sm leading-relaxed text-ink-700">
              <Highlight text={address} query={query} />
            </p>
          )}

          {facts.length > 0 && (
            <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
              {facts.map((f) => (
                <div key={f.label} className="flex gap-2">
                  <dt className="shrink-0 font-medium text-ink-900">{f.label}:</dt>
                  <dd className="min-w-0 text-ink-600">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-dark btn-sm"
              aria-label={`Directions to ${name} (opens Google Maps in a new tab)`}
            >
              Directions
              <ExternalIcon size={13} />
            </a>
            {church.website && (
              <a
                href={church.website}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
                aria-label={`Website of ${name} (opens in a new tab)`}
              >
                Website
                <ExternalIcon size={13} />
              </a>
            )}
            <a
              href={osmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm"
              title="See what OpenStreetMap knows about this church"
              aria-label={`${name} on OpenStreetMap (opens in a new tab)`}
            >
              View on OSM
              <ExternalIcon size={13} />
            </a>
          </div>
        </div>
      </div>
    </li>
  );
}

function ResultsSkeleton() {
  return (
    <div aria-hidden>
      <p className="text-sm text-ink-500">Searching OpenStreetMap…</p>
      <ul className="mt-3 space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="card p-5 md:p-6">
            <div className="skeleton h-5 w-2/3 rounded" />
            <div className="skeleton mt-3 h-3.5 w-1/3 rounded" />
            <div className="skeleton mt-4 h-3.5 w-4/5 rounded" />
            <div className="mt-5 flex gap-2">
              <div className="skeleton h-9 w-28 rounded-full" />
              <div className="skeleton h-9 w-24 rounded-full" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StepCard({
  headingRef,
  eyebrow,
  title,
  children,
}: {
  headingRef: React.RefObject<HTMLHeadingElement>;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="card glow-ring p-6 md:p-9">
      <div className="eyebrow">{eyebrow}</div>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-2 font-serif text-3xl leading-tight text-ink-900 outline-none md:text-4xl"
      >
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}
