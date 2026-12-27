"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  useProfile,
  type JournalEntry,
  type JournalKind,
  type SecretPrayer,
  type Gratitude,
  type Season,
  type SecretPlaceState,
} from "@/lib/profile";
import { SEASONS, todaysPrompt } from "@/data/secret-prompts";
import { useRecordActivity } from "@/lib/lastActivity";
import { findThematicallySimilar, type ThemeMatch } from "@/lib/journalThemes";
import { referenceHref } from "@/lib/reference";
import { toast } from "@/lib/shell";
import CareNote from "@/components/CareNote";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import { Field, KeptNote, ScriptureQuote, Segmented, SelectCard, WRITING } from "@/components/practice/parts";
import quotations from "@/data/quotes/components-SecretPlace.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

/* ──────────────────────────────────────────────────────────────────
   The Secret Place — a private room for writing, prayer and thanks.

   Everything here is kept in the reader's profile on this device, in
   the same shape it has always had (entries · prayers · gratitudes).
   Nothing on this page uploads, syncs or shares anything.
────────────────────────────────────────────────────────────────── */

const KIND_LABEL: Record<JournalKind, string> = {
  reflection: "Reflection",
  prayer: "Prayer",
  gratitude: "Gratitude",
  confession: "Confession",
  lesson: "What I learned",
  letter: "A letter to the Father",
};

const KIND_PROMPT: Record<JournalKind, string> = {
  reflection: "Where is your heart today? What is the Spirit stirring?",
  prayer: "Bring your request to the Father, in your own words.",
  gratitude: "What good gift would you like to thank Him for?",
  confession: "Bring it into the light. He is faithful and just (1 John 1:9).",
  lesson: "What did the Lord teach you today?",
  letter: "Dear Father, …",
};

const KIND_GLYPH: Record<JournalKind, GlyphId> = {
  reflection: "lamp",
  prayer: "hands",
  gratitude: "sparkles",
  confession: "dove",
  lesson: "open-book",
  letter: "pen",
};

const KINDS = Object.keys(KIND_LABEL) as JournalKind[];

type Tab = "journal" | "prayers" | "gratitudes";

const BODY_ID = "secret-place-body";
const PAGE_SIZE = 8;

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function confirmed(message: string) {
  return typeof window !== "undefined" && window.confirm(message);
}

export default function SecretPlace() {
  const { profile, update, mounted } = useProfile();
  const sp: SecretPlaceState = profile.secretPlace ?? {};
  const [tab, setTab] = useState<Tab>("journal");

  useRecordActivity(
    mounted
      ? {
          type: "secret-place",
          href: "/secret-place",
          label: "Secret Place",
          sublabel: "Journal · prayer · gratitude",
        }
      : null,
    [mounted]
  );

  // Pre-fill from URL params — e.g. when arriving from a course week's
  // "Journal this prompt" link.
  const [seed, setSeed] = useState<{ title?: string; body?: string } | null>(null);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const promptParam = url.searchParams.get("prompt");
    const titleParam = url.searchParams.get("title");
    if (promptParam || titleParam) {
      setSeed({
        title: titleParam ?? undefined,
        body: promptParam ? `${promptParam}\n\n` : undefined,
      });
      // Clean the URL so a refresh doesn't keep re-seeding
      url.searchParams.delete("prompt");
      url.searchParams.delete("title");
      window.history.replaceState({}, "", url.pathname + (url.search ? `?${url.searchParams.toString()}` : ""));
    }
  }, []);

  if (!mounted) {
    return (
      <div className="space-y-4" aria-busy="true">
        <span className="sr-only">Opening the door…</span>
        <div className="skeleton h-72 !rounded-[2rem]" />
        <div className="skeleton h-40 !rounded-3xl" />
        <div className="skeleton h-64 !rounded-3xl" />
      </div>
    );
  }

  if (!sp.setupComplete) {
    return <SetupWizard onDone={(state) => update({ secretPlace: { ...state, setupComplete: true, startedAt: new Date().toISOString() } })} />;
  }

  const entries = sp.entries ?? [];
  const prayers = sp.prayers ?? [];
  const gratitudes = sp.gratitudes ?? [];

  function writeNow() {
    setTab("journal");
    window.requestAnimationFrame(() => {
      const el = document.getElementById(BODY_ID);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
    });
  }

  return (
    <div className="space-y-8 md:space-y-10">
      <Greeting alias={sp.alias} season={sp.season} anchorVerse={sp.anchorVerse} anchorRef={sp.anchorRef} />
      <DailyPromptCard season={sp.season} onWrite={writeNow} />

      <div>
        <Segmented<Tab>
          label="The Secret Place"
          value={tab}
          onChange={setTab}
          items={[
            { id: "journal", label: "Journal", count: entries.length },
            { id: "prayers", label: "Prayers", count: prayers.filter((p) => p.status === "active").length },
            { id: "gratitudes", label: "Gratitudes", count: gratitudes.length },
          ]}
        />

        {/* All three stay mounted so a half-written entry survives a change of tab. */}
        <div className="mt-5" hidden={tab !== "journal"}>
          <JournalSection
            entries={entries}
            seedTitle={seed?.title}
            seedBody={seed?.body}
            onSave={(e) => update({ secretPlace: { ...sp, entries: [e, ...entries] } })}
            onDelete={(id) => update({ secretPlace: { ...sp, entries: entries.filter((x) => x.id !== id) } })}
          />
        </div>
        <div className="mt-5" hidden={tab !== "prayers"}>
          <PrayerJournalSection
            prayers={prayers}
            onAdd={(p) => update({ secretPlace: { ...sp, prayers: [p, ...prayers] } })}
            onUpdate={(id, patch) =>
              update({
                secretPlace: {
                  ...sp,
                  prayers: prayers.map((p) => (p.id === id ? { ...p, ...patch } : p)),
                },
              })
            }
            onDelete={(id) => update({ secretPlace: { ...sp, prayers: prayers.filter((p) => p.id !== id) } })}
          />
        </div>
        <div className="mt-5" hidden={tab !== "gratitudes"}>
          <GratitudeSection
            gratitudes={gratitudes}
            onAdd={(g) => update({ secretPlace: { ...sp, gratitudes: [g, ...gratitudes] } })}
            onDelete={(id) => update({ secretPlace: { ...sp, gratitudes: gratitudes.filter((g) => g.id !== id) } })}
          />
        </div>
      </div>

      <SettingsPanel
        sp={sp}
        onChange={(patch) => update({ secretPlace: { ...sp, ...patch } })}
        onReset={() => {
          if (confirmed("Clear the whole Secret Place? This deletes every entry, prayer, and gratitude.")) {
            update({ secretPlace: undefined });
          }
        }}
        onExport={() => exportAll(sp)}
      />
    </div>
  );
}

/* ─── Setup wizard ─── */
function SetupWizard({ onDone }: { onDone: (s: { alias?: string; season?: Season; anchorVerse?: string; anchorRef?: string }) => void }) {
  const [step, setStep] = useState(0);
  const [alias, setAlias] = useState("");
  const [season, setSeason] = useState<Season | undefined>(undefined);
  const [ref, setRef] = useState("");
  const [verse, setVerse] = useState("");

  function finish() {
    onDone({
      alias: alias.trim() || undefined,
      season,
      anchorRef: ref.trim() || undefined,
      anchorVerse: verse.trim() || undefined,
    });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="surface-night relative overflow-hidden rounded-[2rem] border p-7 text-center shadow-lift md:p-10">
        <span aria-hidden className="night-wash" />
        <div className="relative">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-white/10 text-[rgb(var(--gold-bright))]">
            <Glyph id="door" size={22} strokeWidth={1.5} />
          </span>
          <div className="mt-5 text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
            Welcome
          </div>
          <h1 className="mt-2 text-balance font-serif text-3xl leading-tight text-white md:text-[2.6rem]">
            Step into your Secret Place.
          </h1>
          <p className="mx-auto mt-4 max-w-lg font-serif text-lg italic leading-relaxed text-white/80">
            "{bible("Matthew 6:6 | But when … is unseen")}" — Matthew 6:6
          </p>
          <p className="mt-3 text-xs italic text-white/60">
            Everything you write here stays on this device. We never see it and never sync it.
          </p>
        </div>
      </div>

      <form
        className="card mt-4 p-6 md:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          if (step < 2) setStep(step + 1);
          else finish();
        }}
      >
        <div className="mb-5 flex gap-1.5" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                i < step ? "bg-flame-300" : i === step ? "bg-flame-600" : "bg-ink-200"
              }`}
            />
          ))}
        </div>

        {step === 0 && (
          <div className="animate-fade-in">
            <div className="eyebrow">Question 1 of 3 · optional</div>
            <h2 className="mt-1 font-serif text-2xl text-ink-900">What should we call you here?</h2>
            <p className="mt-1 text-sm text-ink-600">A first name, a pseudonym, or nothing at all.</p>
            <label htmlFor="sp-alias" className="sr-only">
              What should we call you here?
            </label>
            <input
              id="sp-alias"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              placeholder="(leave blank to stay anonymous)"
              autoComplete="off"
              className="input mt-4"
              maxLength={40}
            />
            <div className="mt-6 flex justify-end">
              <button type="submit" className="btn btn-primary">
                Continue →
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="animate-fade-in">
            <div className="eyebrow">Question 2 of 3 · optional</div>
            <h2 className="mt-1 font-serif text-2xl text-ink-900">What season are you in?</h2>
            <p className="mt-1 text-sm text-ink-600">
              Pick one and the prompts will adapt to where you are. You can change it any time.
            </p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {SEASONS.map((s) => (
                <li key={s.id}>
                  <SelectCard
                    selected={season === s.id}
                    onClick={() => setSeason(season === s.id ? undefined : s.id)}
                    title={s.label}
                    sub={s.blurb}
                    className="h-full"
                  />
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center justify-between">
              <button type="button" onClick={() => setStep(0)} className="btn btn-ghost -ml-3">
                ← Back
              </button>
              <button type="submit" className="btn btn-primary">
                Continue →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-in">
            <div className="eyebrow">Question 3 of 3 · optional</div>
            <h2 className="mt-1 font-serif text-2xl text-ink-900">Is there a verse anchoring you?</h2>
            <p className="mt-1 text-sm text-ink-600">
              If a particular verse is on your heart, write it here. It will sit at the top of your page.
            </p>
            <label htmlFor="sp-anchor-ref" className="sr-only">
              Reference
            </label>
            <input
              id="sp-anchor-ref"
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder="Reference, e.g. Psalm 23:1"
              autoComplete="off"
              className="input mt-4"
              maxLength={40}
            />
            <label htmlFor="sp-anchor-verse" className="sr-only">
              Verse text (optional)
            </label>
            <textarea
              id="sp-anchor-verse"
              value={verse}
              onChange={(e) => setVerse(e.target.value)}
              placeholder="Verse text (optional)"
              rows={3}
              className="input mt-2"
            />
            <div className="mt-6 flex items-center justify-between gap-3">
              <button type="button" onClick={() => setStep(1)} className="btn btn-ghost -ml-3">
                ← Back
              </button>
              <button type="submit" className="btn btn-primary">
                Open my Secret Place →
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

/* ─── Greeting ─── */
function Greeting({
  alias,
  season,
  anchorVerse,
  anchorRef,
}: {
  alias?: string;
  season?: Season;
  anchorVerse?: string;
  anchorRef?: string;
}) {
  const seasonInfo = SEASONS.find((s) => s.id === season);
  const now = new Date();
  const hour = now.getHours();
  const greet = hour < 5 ? "Quiet night" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const name = alias?.trim() ? `, ${alias}` : "";
  return (
    <header className="surface-night relative overflow-hidden rounded-[2rem] border px-6 py-10 text-center shadow-lift md:px-12 md:py-14">
      <span aria-hidden className="night-wash" />
      <div className="relative">
        <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
          Matthew 6:6 · the inner room
        </div>
        <h1 className="mt-4 text-balance font-serif text-4xl leading-tight text-white md:text-5xl">
          {greet}
          {name}.
        </h1>
        <p className="mt-3 italic text-white/70">Welcome back to your Secret Place.</p>

        {seasonInfo && (
          <div className="mx-auto mt-7 max-w-md border-t border-white/10 pt-6">
            <div className="text-[10px] uppercase tracking-[0.2em] text-white/55">A season of</div>
            <div className="mt-1 font-serif text-2xl text-white">{seasonInfo.label}</div>
            <div className="mt-1 text-sm italic leading-relaxed text-white/70">{seasonInfo.blurb}</div>
            <div className="mt-1.5 text-xs text-[rgb(var(--gold-bright))]">{seasonInfo.verse}</div>
          </div>
        )}

        {anchorVerse && (
          <ScriptureQuote
            className="mx-auto mt-8 max-w-xl [&_figcaption]:flex [&_figcaption]:justify-center"
            tone="night"
            text={anchorVerse}
            reference={anchorRef}
          />
        )}

        <p className="mt-8 inline-flex items-center gap-2 text-xs text-white/55">
          <Glyph id="key" size={13} strokeWidth={1.6} className="text-[rgb(var(--gold-bright))]" />
          This page lives only on this device.
        </p>
      </div>
    </header>
  );
}

/* ─── Daily prompt ─── */
function DailyPromptCard({ season, onWrite }: { season?: Season; onWrite: () => void }) {
  const p = useMemo(() => todaysPrompt(season), [season]);
  const movementLabel = {
    listen: "Listening",
    ask: "Asking",
    remember: "Remembering",
    become: "Becoming",
    release: "Releasing",
  }[p.movement];

  return (
    <section className="rounded-3xl border border-flame-500/30 bg-flame-50 p-6 md:p-8">
      <div className="eyebrow">Today's prompt · {movementLabel}</div>
      <p className="mt-4 font-serif text-xl leading-snug text-ink-900 md:text-2xl">{p.text}</p>
      {p.scripture && (
        <ScriptureQuote
          size="sm"
          className="mt-5 border-l-2 border-flame-500/60 pl-4"
          text={p.scripture.text}
          reference={p.scripture.ref}
        />
      )}
      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" onClick={onWrite} className="btn btn-dark">
          <Glyph id="pen" size={15} strokeWidth={1.7} />
          Write on this
        </button>
        <p className="text-xs italic text-ink-500">Take five minutes and write below.</p>
      </div>
    </section>
  );
}

/* ─── Journal ─── */
function JournalSection({
  entries,
  seedTitle,
  seedBody,
  onSave,
  onDelete,
}: {
  entries: JournalEntry[];
  seedTitle?: string;
  seedBody?: string;
  onSave: (e: JournalEntry) => void;
  onDelete: (id: string) => void;
}) {
  const [kind, setKind] = useState<JournalKind>("reflection");
  const [body, setBody] = useState(seedBody ?? "");
  const [title, setTitle] = useState(seedTitle ?? "");
  const [scriptureRef, setScriptureRef] = useState("");
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  // Re-seed if the param changes after first render
  useEffect(() => {
    if (seedTitle != null) setTitle(seedTitle);
    if (seedBody != null) setBody(seedBody);
    if (seedTitle || seedBody) {
      const el = bodyRef.current;
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
    }
  }, [seedTitle, seedBody]);

  function submit() {
    if (!body.trim()) return;
    onSave({
      id: newId(),
      kind,
      title: title.trim() || undefined,
      body: body.trim(),
      scriptureRef: scriptureRef.trim() || undefined,
      date: new Date().toISOString(),
    });
    setBody("");
    setTitle("");
    setScriptureRef("");
    toast("Saved to the Secret Place");
  }

  // Debounced theme-aware recall — surfaces past entries that share themes
  // with what is being written now. Pure on-device.
  const [matches, setMatches] = useState<ThemeMatch[]>([]);
  useEffect(() => {
    const draft = `${title} ${body}`.trim();
    if (draft.length < 60 || entries.length === 0) {
      setMatches([]);
      return;
    }
    const t = setTimeout(() => {
      setMatches(findThematicallySimilar({ body, title }, entries, 3));
    }, 600);
    return () => clearTimeout(t);
  }, [body, title, entries]);

  const words = body.trim() ? body.trim().split(/\s+/).length : 0;

  return (
    <section aria-label="Journal">
      <form
        className="card p-5 md:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="eyebrow">Write</div>
        <h2 className="mt-1 font-serif text-2xl text-ink-900">{KIND_LABEL[kind]}</h2>
        <p className="mt-1 text-sm italic text-ink-500">{KIND_PROMPT[kind]}</p>

        <div
          role="group"
          aria-label="Kind of entry"
          className="scrollbar-none -mx-5 mt-4 flex gap-1.5 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0"
        >
          {KINDS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              aria-pressed={kind === k}
              className={`chip min-h-[38px] shrink-0 ${kind === k ? "chip-active" : ""}`}
            >
              <Glyph id={KIND_GLYPH[k]} size={14} strokeWidth={1.7} />
              {KIND_LABEL[k]}
            </button>
          ))}
        </div>

        <label htmlFor="secret-place-title" className="sr-only">
          A short title (optional)
        </label>
        <input
          id="secret-place-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="A short title (optional)"
          autoComplete="off"
          className="input mt-4 font-serif text-lg placeholder:font-sans placeholder:text-sm"
          maxLength={120}
        />
        <label htmlFor={BODY_ID} className="sr-only">
          {KIND_PROMPT[kind]}
        </label>
        <textarea
          id={BODY_ID}
          ref={bodyRef}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              submit();
            }
          }}
          rows={8}
          placeholder="Write freely. Nothing is sent anywhere."
          className={`${WRITING} mt-2 !min-h-[12rem]`}
        />
        <label htmlFor="secret-place-ref" className="sr-only">
          A scripture that goes with this (optional)
        </label>
        <input
          id="secret-place-ref"
          value={scriptureRef}
          onChange={(e) => setScriptureRef(e.target.value)}
          placeholder="A scripture that goes with this (optional), e.g. Psalm 23:1"
          autoComplete="off"
          className="input mt-2 text-sm"
          maxLength={60}
        />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="tabular text-xs text-ink-500" aria-live="off">
            {words > 0 ? `${words} ${words === 1 ? "word" : "words"}` : "On this device only."}
            <span className="ml-2 hidden items-center gap-1 md:inline-flex">
              · <span className="kbd">Ctrl</span>
              <span className="kbd">↵</span> saves
            </span>
          </p>
          <button type="submit" disabled={!body.trim()} className="btn btn-primary w-full sm:w-auto">
            Save to the Secret Place
          </button>
        </div>
      </form>

      <CareNote text={`${title}\n${body}`} className="mt-4" />

      {matches.length > 0 && (
        <div className="mt-4 rounded-3xl border border-flame-500/30 bg-flame-50 p-5 md:p-6">
          <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">
            You've been here before
          </div>
          <p className="mt-1 text-sm italic text-ink-700">
            These past entries share themes with what you're writing now
            {matches[0].sharedTerms.length > 0 ? (
              <>
                , such as{" "}
                <span className="text-flame-700">
                  {matches[0].sharedTerms.slice(0, 4).join(", ")}
                </span>.
              </>
            ) : (
              "."
            )}
          </p>
          <ul className="mt-3 space-y-2">
            {matches.map((m) => (
              <li key={m.entry.id} className="rounded-2xl border border-ink-200 bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <KindLabel kind={m.entry.kind} />
                    {m.entry.title && (
                      <div className="mt-0.5 truncate font-serif text-base text-ink-900">{m.entry.title}</div>
                    )}
                  </div>
                  <div className="shrink-0 text-xs text-ink-500">{fmtDate(m.entry.date)}</div>
                </div>
                <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-ink-700">{m.entry.body}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <EntryBrowser entries={entries} onDelete={onDelete} onWrite={() => bodyRef.current?.focus()} />
    </section>
  );
}

function KindLabel({ kind }: { kind: JournalKind }) {
  return (
    <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">
      <Glyph id={KIND_GLYPH[kind]} size={13} strokeWidth={1.7} />
      {KIND_LABEL[kind]}
    </div>
  );
}

/** Past entries: search as you type, filter by kind or by month. */
function EntryBrowser({
  entries,
  onDelete,
  onWrite,
}: {
  entries: JournalEntry[];
  onDelete: (id: string) => void;
  onWrite: () => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<JournalKind | "all">("all");
  const [month, setMonth] = useState("all");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const months = useMemo(() => {
    const keys = Array.from(new Set(entries.map((e) => e.date.slice(0, 7)))).sort().reverse();
    return keys.map((key) => ({
      key,
      label: new Date(`${key}-15T12:00:00`).toLocaleDateString(undefined, { month: "long", year: "numeric" }),
    }));
  }, [entries]);

  const q = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      entries.filter((e) => {
        if (filter !== "all" && e.kind !== filter) return false;
        if (month !== "all" && !e.date.startsWith(month)) return false;
        if (!q) return true;
        return [e.title ?? "", e.body, e.scriptureRef ?? "", KIND_LABEL[e.kind]].some((s) =>
          s.toLowerCase().includes(q),
        );
      }),
    [entries, filter, month, q],
  );

  const filtering = q.length > 0 || filter !== "all" || month !== "all";

  function clear() {
    setQuery("");
    setFilter("all");
    setMonth("all");
    setLimit(PAGE_SIZE);
  }

  if (entries.length === 0) {
    return (
      <div className="mt-6">
        <EmptyState
          glyph="pen"
          title="Nothing written yet."
          action={
            <button type="button" onClick={onWrite} className="btn btn-outline">
              Write the first line
            </button>
          }
        >
          Your entries will gather here, newest first, so you can read them back, search them, and remember what He has done.
        </EmptyState>
      </div>
    );
  }

  const shown = visible.slice(0, limit);

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-serif text-2xl text-ink-900 md:text-3xl">Your entries</h2>
        <p className="text-sm text-ink-500" role="status" aria-live="polite">
          {filtering ? (
            <>
              <span className="tabular font-medium text-ink-900">{visible.length}</span> of {entries.length}
            </>
          ) : (
            <>
              <span className="tabular font-medium text-ink-900">{entries.length}</span>{" "}
              {entries.length === 1 ? "entry" : "entries"}
            </>
          )}
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Glyph
            id="search"
            size={16}
            strokeWidth={1.8}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
          />
          <label htmlFor="secret-place-search" className="sr-only">
            Search your entries
          </label>
          <input
            id="secret-place-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE_SIZE);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.preventDefault();
                setQuery("");
              }
            }}
            placeholder="Search your entries…"
            autoComplete="off"
            className="input !rounded-full !py-2.5 !pl-10 text-sm [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
        <label className="shrink-0">
          <span className="sr-only">Month</span>
          <select
            value={month}
            onChange={(e) => {
              setMonth(e.target.value);
              setLimit(PAGE_SIZE);
            }}
            className="input !rounded-full !py-2.5 text-sm sm:!w-auto"
          >
            <option value="all">All time</option>
            {months.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div
        role="group"
        aria-label="Filter by kind"
        className="scrollbar-none -mx-5 mt-3 flex gap-1.5 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0"
      >
        <FilterChip active={filter === "all"} onClick={() => { setFilter("all"); setLimit(PAGE_SIZE); }}>
          All <span className="tabular opacity-70">{entries.length}</span>
        </FilterChip>
        {KINDS.map((k) => {
          const n = entries.filter((e) => e.kind === k).length;
          if (n === 0) return null;
          return (
            <FilterChip key={k} active={filter === k} onClick={() => { setFilter(k); setLimit(PAGE_SIZE); }}>
              <Glyph id={KIND_GLYPH[k]} size={13} strokeWidth={1.7} />
              {KIND_LABEL[k]} <span className="tabular opacity-70">{n}</span>
            </FilterChip>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            glyph="search"
            title="No entries match."
            action={
              <button type="button" onClick={clear} className="btn btn-outline">
                Clear search and filters
              </button>
            }
          >
            Try a different word, another kind of entry, or a different month.
          </EmptyState>
        </div>
      ) : (
        <>
          <ul className="mt-5 space-y-3">
            {shown.map((e) => (
              <EntryCard key={e.id} entry={e} onDelete={() => onDelete(e.id)} />
            ))}
          </ul>
          {visible.length > shown.length && (
            <div className="mt-5 text-center">
              <button type="button" onClick={() => setLimit(limit + PAGE_SIZE * 2)} className="btn btn-outline">
                Show older entries
                <span className="tabular text-xs text-ink-500">{visible.length - shown.length} more</span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function EntryCard({ entry: e, onDelete }: { entry: JournalEntry; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const long = e.body.length > 520 || e.body.split("\n").length > 8;
  const href = e.scriptureRef ? referenceHref(e.scriptureRef) : null;
  return (
    <li className="card p-5 md:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <KindLabel kind={e.kind} />
          {e.title && <h3 className="mt-1 font-serif text-xl leading-snug text-ink-900">{e.title}</h3>}
        </div>
        <time dateTime={e.date} className="shrink-0 pt-0.5 text-xs text-ink-500">
          {fmtDate(e.date)}
        </time>
      </div>
      <p
        className={`mt-3 whitespace-pre-wrap font-serif text-[1.05rem] leading-relaxed text-ink-800 ${
          long && !open ? "line-clamp-6" : ""
        }`}
      >
        {e.body}
      </p>
      {e.scriptureRef && (
        <div className="mt-3 text-xs text-flame-700">
          —{" "}
          {href ? (
            <Link href={href} className="link-underline">
              {e.scriptureRef}
            </Link>
          ) : (
            e.scriptureRef
          )}
        </div>
      )}
      <div className="mt-3 flex items-center justify-between gap-3">
        {long ? (
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            className="btn btn-ghost btn-sm -ml-3 text-flame-700"
          >
            {open ? "Show less" : "Read it all"}
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={() => {
            if (confirmed("Delete this entry?")) onDelete();
          }}
          className="btn btn-ghost btn-sm -mr-3 text-ink-500"
        >
          Remove
        </button>
      </div>
    </li>
  );
}

/* ─── Prayer journal ─── */
function PrayerJournalSection({
  prayers,
  onAdd,
  onUpdate,
  onDelete,
}: {
  prayers: SecretPrayer[];
  onAdd: (p: SecretPrayer) => void;
  onUpdate: (id: string, patch: Partial<SecretPrayer>) => void;
  onDelete: (id: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [view, setView] = useState<SecretPrayer["status"]>("active");
  const [answerNote, setAnswerNote] = useState<Record<string, string>>({});

  function add() {
    if (!title.trim()) return;
    onAdd({
      id: newId(),
      title: title.trim(),
      body: body.trim() || undefined,
      date: new Date().toISOString(),
      status: "active",
    });
    setTitle("");
    setBody("");
    setView("active");
    toast("Added to your prayers");
  }

  const filtered = prayers.filter((p) => p.status === view);
  const counts = {
    active: prayers.filter((p) => p.status === "active").length,
    answered: prayers.filter((p) => p.status === "answered").length,
    released: prayers.filter((p) => p.status === "released").length,
  };

  function remove(id: string) {
    if (confirmed("Remove this prayer permanently? This can't be undone.")) onDelete(id);
  }

  return (
    <section aria-label="Prayer journal">
      <form
        className="card p-5 md:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <div className="eyebrow">Prayer journal</div>
        <h2 className="mt-1 font-serif text-2xl text-ink-900">What are you asking the Father for?</h2>

        <label htmlFor="secret-prayer-title" className="sr-only">
          Title
        </label>
        <input
          id="secret-prayer-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title, e.g. 'Mom's healing' or 'wisdom for the move'"
          autoComplete="off"
          className="input mt-4"
          maxLength={120}
        />
        <label htmlFor="secret-prayer-body" className="sr-only">
          The fuller request (optional)
        </label>
        <textarea
          id="secret-prayer-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          placeholder="The fuller request, if you want (optional)"
          className={`${WRITING} mt-2 !min-h-[6rem]`}
        />
        <div className="mt-4 flex justify-end">
          <button type="submit" disabled={!title.trim()} className="btn btn-primary w-full sm:w-auto">
            Add to my prayers
          </button>
        </div>
      </form>
      <CareNote text={`${title}\n${body}`} className="mt-4" />

      {prayers.length === 0 ? (
        <div className="mt-6">
          <EmptyState glyph="hands" title="No prayers written down yet.">
            Name what you are asking for. When He answers, or when you lay it down, you can mark it here.
          </EmptyState>
        </div>
      ) : (
        <div className="mt-8">
          <Segmented<SecretPrayer["status"]>
            label="Prayers"
            value={view}
            onChange={setView}
            items={[
              { id: "active", label: "Active", count: counts.active },
              { id: "answered", label: "Answered", count: counts.answered },
              { id: "released", label: "Released", count: counts.released },
            ]}
          />

          <ul className="mt-4 space-y-3">
            {filtered.map((p) => (
              <li key={p.id} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-serif text-lg leading-snug text-ink-900">{p.title}</h3>
                  <time dateTime={p.date} className="shrink-0 pt-1 text-xs text-ink-500">
                    {fmtDate(p.date)}
                  </time>
                </div>
                {p.body && (
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink-700">{p.body}</p>
                )}
                {p.status === "answered" && p.answerNote && (
                  <div className="mt-3 rounded-2xl border border-flame-500/30 bg-flame-50 p-4 text-sm text-ink-800">
                    <div className="mb-1 text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">
                      Answered {p.answeredAt && `· ${fmtDate(p.answeredAt)}`}
                    </div>
                    <p className="leading-relaxed">{p.answerNote}</p>
                  </div>
                )}
                {p.status === "active" && (
                  <div className="mt-4 space-y-3">
                    <label className="block">
                      <span className="sr-only">How He answered “{p.title}”</span>
                      <textarea
                        value={answerNote[p.id] ?? ""}
                        onChange={(e) => setAnswerNote((m) => ({ ...m, [p.id]: e.target.value }))}
                        placeholder="When He answers, write how (optional)…"
                        rows={2}
                        className="input !rounded-xl !px-3 !py-2 text-sm"
                      />
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onUpdate(p.id, {
                            status: "answered",
                            answeredAt: new Date().toISOString(),
                            answerNote: (answerNote[p.id] ?? "").trim() || undefined,
                          });
                          toast("Marked as answered. Thanks be to God.");
                        }}
                        className="btn btn-primary btn-sm min-h-[36px]"
                      >
                        Mark answered ✓
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdate(p.id, { status: "released" })}
                        className="btn btn-outline btn-sm min-h-[36px]"
                        title="Lay this down and trust the Father with it"
                      >
                        Release it
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(p.id)}
                        className="btn btn-ghost btn-sm -mr-3 ml-auto text-ink-500"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}
                {(p.status === "answered" || p.status === "released") && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdate(p.id, { status: "active", answeredAt: undefined, answerNote: undefined })}
                      className="btn btn-outline btn-sm min-h-[36px]"
                    >
                      Move back to active
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(p.id)}
                      className="btn btn-ghost btn-sm -mr-3 ml-auto text-ink-500"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="card-subtle px-5 py-8 text-center text-sm italic text-ink-500">
                No prayers in this view yet.
              </li>
            )}
          </ul>
        </div>
      )}
    </section>
  );
}

/* ─── Gratitude log ─── */
function GratitudeSection({
  gratitudes,
  onAdd,
  onDelete,
}: {
  gratitudes: Gratitude[];
  onAdd: (g: Gratitude) => void;
  onDelete: (id: string) => void;
}) {
  const [text, setText] = useState("");
  const [all, setAll] = useState(false);

  function add() {
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd({ id: newId(), text: trimmed, date: new Date().toISOString() });
    setText("");
  }

  const shown = all ? gratitudes : gratitudes.slice(0, 30);

  return (
    <section aria-label="Gratitudes">
      <form
        className="card p-5 md:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <div className="eyebrow">Gratitudes</div>
        <h2 className="mt-1 font-serif text-2xl text-ink-900">Count the gifts.</h2>
        <p className="mt-1 text-sm italic text-ink-500">Keep it quick. There's no pressure, and small things count.</p>

        <div className="mt-4 flex gap-2">
          <label htmlFor="secret-gratitude" className="sr-only">
            Something you are thankful for
          </label>
          <input
            id="secret-gratitude"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="A morning ray of sun · a friend's text · daily bread …"
            autoComplete="off"
            enterKeyHint="done"
            className="input min-w-0 flex-1"
            maxLength={200}
          />
          <button
            type="submit"
            disabled={!text.trim()}
            aria-label="Add gratitude"
            className="btn btn-primary shrink-0 !px-4 text-lg leading-none"
          >
            +
          </button>
        </div>
      </form>

      {gratitudes.length === 0 ? (
        <div className="mt-6">
          <EmptyState glyph="sparkles" title="No gifts counted yet.">
            Start with one small thing from today.
          </EmptyState>
        </div>
      ) : (
        <>
          <ul className="mt-6 space-y-2">
            {shown.map((g) => (
              <li key={g.id} className="card flex items-start gap-3 !rounded-2xl px-4 py-3">
                <Glyph id="sparkles" size={15} strokeWidth={1.6} className="mt-1 shrink-0 text-flame-700" />
                <span className="min-w-0 flex-1 leading-relaxed text-ink-800">{g.text}</span>
                <time dateTime={g.date} className="hidden shrink-0 pt-1 text-xs text-ink-500 sm:block">
                  {fmtDate(g.date)}
                </time>
                <button
                  type="button"
                  onClick={() => {
                    if (confirmed("Remove this gratitude permanently?")) onDelete(g.id);
                  }}
                  className="-mr-2 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm text-ink-400 hover:bg-ink-100 hover:text-ink-900"
                  aria-label="Remove"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
          {gratitudes.length > shown.length && (
            <div className="mt-4 text-center">
              <button type="button" onClick={() => setAll(true)} className="btn btn-outline btn-sm">
                Show {gratitudes.length - shown.length} more (all kept safely)
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

/* ─── Settings ─── */
function SettingsPanel({
  sp,
  onChange,
  onReset,
  onExport,
}: {
  sp: { alias?: string; season?: Season; anchorVerse?: string; anchorRef?: string };
  onChange: (patch: { alias?: string; season?: Season; anchorVerse?: string; anchorRef?: string }) => void;
  onReset: () => void;
  onExport: () => void;
}) {
  return (
    <section>
      <details className="group card-subtle">
        <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 rounded-3xl p-5 text-sm text-ink-700 hover:text-flame-700 md:px-6 [&::-webkit-details-marker]:hidden">
          <span>Settings: alias, season, anchor verse, export, and reset</span>
          <span aria-hidden className="text-lg text-flame-700 transition-transform group-open:rotate-45">
            +
          </span>
        </summary>
        <div className="space-y-5 px-5 pb-6 md:px-6">
          <Field label="What you're called here" htmlFor="sp-set-alias">
            <input
              id="sp-set-alias"
              value={sp.alias ?? ""}
              onChange={(e) => onChange({ alias: e.target.value || undefined })}
              placeholder="(blank for anonymous)"
              autoComplete="off"
              className="input"
              maxLength={40}
            />
          </Field>

          <Field label="Season" htmlFor="sp-set-season">
            <select
              id="sp-set-season"
              value={sp.season ?? ""}
              onChange={(e) => onChange({ season: (e.target.value || undefined) as Season | undefined })}
              className="input"
            >
              <option value="">(none)</option>
              {SEASONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label} — {s.blurb}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
            <Field label="Anchor verse reference" htmlFor="sp-set-ref">
              <input
                id="sp-set-ref"
                value={sp.anchorRef ?? ""}
                onChange={(e) => onChange({ anchorRef: e.target.value || undefined })}
                placeholder="Psalm 23:1"
                autoComplete="off"
                className="input"
              />
            </Field>
            <Field label="Anchor verse text" htmlFor="sp-set-verse">
              <input
                id="sp-set-verse"
                value={sp.anchorVerse ?? ""}
                onChange={(e) => onChange({ anchorVerse: e.target.value || undefined })}
                placeholder={bible("Psalm 23:1")}
                autoComplete="off"
                className="input"
              />
            </Field>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={onExport}
              className="btn btn-outline btn-sm min-h-[40px]"
              title="Download every entry, prayer, and gratitude as a text file"
            >
              Export everything
            </button>
            <button
              type="button"
              onClick={onReset}
              className="btn btn-sm min-h-[40px] border border-flame-500/40 text-flame-700 hover:bg-flame-50"
            >
              Clear the Secret Place
            </button>
          </div>

          <KeptNote>
            Privacy: this page is kept only on this device, and we never see, sync, or sell any of it.
            Clearing your browser data deletes it too, so export it first.
          </KeptNote>
        </div>
      </details>
    </section>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`chip min-h-[36px] shrink-0 ${active ? "chip-active" : ""}`}
    >
      {children}
    </button>
  );
}

function exportAll(sp: {
  alias?: string;
  season?: Season;
  anchorRef?: string;
  anchorVerse?: string;
  entries?: JournalEntry[];
  prayers?: SecretPrayer[];
  gratitudes?: Gratitude[];
}) {
  if (typeof window === "undefined") return;
  const lines: string[] = [];
  lines.push("Scripture Theory · My Secret Place");
  lines.push(`Exported ${new Date().toLocaleString()}`);
  lines.push("");
  if (sp.alias) lines.push(`Alias: ${sp.alias}`);
  if (sp.season) lines.push(`Season: ${sp.season}`);
  if (sp.anchorRef || sp.anchorVerse) {
    lines.push(`Anchor verse: ${sp.anchorVerse ?? ""}${sp.anchorRef ? ` — ${sp.anchorRef}` : ""}`);
  }
  lines.push("");
  if ((sp.entries ?? []).length > 0) {
    lines.push("─── JOURNAL ───");
    for (const e of sp.entries!) {
      lines.push("");
      lines.push(`[${KIND_LABEL[e.kind]}] ${e.title ?? ""}  (${fmtDate(e.date)})`);
      lines.push(e.body);
      if (e.scriptureRef) lines.push(`— ${e.scriptureRef}`);
    }
    lines.push("");
  }
  if ((sp.prayers ?? []).length > 0) {
    lines.push("─── PRAYERS ───");
    for (const p of sp.prayers!) {
      lines.push("");
      lines.push(`[${p.status.toUpperCase()}] ${p.title}  (${fmtDate(p.date)})`);
      if (p.body) lines.push(p.body);
      if (p.answerNote) lines.push(`Answered: ${p.answerNote}`);
    }
    lines.push("");
  }
  if ((sp.gratitudes ?? []).length > 0) {
    lines.push("─── GRATITUDES ───");
    for (const g of sp.gratitudes!) lines.push(`${fmtDate(g.date)} — ${g.text}`);
  }

  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `secret-place-${new Date().toISOString().slice(0, 10)}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}
