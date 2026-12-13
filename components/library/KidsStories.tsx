"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { kidsStories, kidsAges, type KidsStory } from "@/data/kids-stories";
import { EmptyState } from "@/components/ui/kit";
import SaveButton from "@/components/ui/SaveButton";
import Dialog from "@/components/library/Dialog";
import SearchField from "@/components/library/SearchField";
import CopyLinkButton from "@/components/library/CopyLinkButton";
import ReaderFooter from "@/components/library/ReaderFooter";
import { Highlight, matchesQuery } from "@/components/library/Highlight";
import { ArrowIcon } from "@/components/library/icons";
import { referenceHref } from "@/lib/reference";

type Age = KidsStory["age"];

// Roughly how long the story takes read aloud, unhurried, to a small child.
function minutesAloud(s: KidsStory) {
  const words = s.body.join(" ").split(/\s+/).length;
  return Math.max(1, Math.round(words / 120));
}

function storyText(s: KidsStory) {
  return `${s.title} ${s.reference} ${s.body.join(" ")} ${s.bigIdea}`;
}

function passageHref(s: KidsStory) {
  return referenceHref(s.reference) ?? `/bible/${s.bookId}/${s.chapter}`;
}

function setHash(id: string | null) {
  const url = id
    ? `${window.location.pathname}${window.location.search}#${id}`
    : `${window.location.pathname}${window.location.search}`;
  window.history.replaceState(window.history.state, "", url);
}

// Remembers the read-aloud text size on this device only.
const SIZE_KEY = "scripture-theory-kids-text";

export default function KidsStories() {
  const [age, setAge] = useState<Age | "all">("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const searched = useMemo(() => kidsStories.filter((s) => matchesQuery(storyText(s), q)), [q]);
  const filtered = useMemo(
    () => (age === "all" ? searched : searched.filter((s) => s.age === age)),
    [searched, age],
  );

  // A link such as /kids#noah opens that story straight away.
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id && kidsStories.some((s) => s.id === id)) setOpen(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const show = useCallback((id: string | null) => {
    setOpen(id);
    setHash(id);
  }, []);

  const current = open ? kidsStories.find((s) => s.id === open) : undefined;
  // Previous / next follow the Bible's own order through whatever is on screen.
  const walk = current && filtered.some((s) => s.id === current.id) ? filtered : kidsStories;
  const at = current ? walk.findIndex((s) => s.id === current.id) : -1;
  const filtering = q.trim() !== "" || age !== "all";

  return (
    <div>
      <div className="sticky top-[var(--header-h)] z-20 -mx-5 border-y border-ink-200/70 bg-ink-50 px-5 py-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <SearchField
            id="kids-search"
            label="Search the stories"
            placeholder="Noah, David, Easter…"
            value={q}
            onChange={setQ}
            count={
              filtering
                ? `${filtered.length} of ${kidsStories.length}`
                : `${kidsStories.length} stories`
            }
            className="w-full md:w-96 md:shrink-0"
          />
          <div
            role="group"
            aria-label="Filter by age"
            className="-mx-5 flex gap-2 overflow-x-auto px-5 scrollbar-none md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
          >
            <AgeChip on={age === "all"} onClick={() => setAge("all")} n={searched.length}>
              All ages
            </AgeChip>
            {kidsAges.map((a) => (
              <AgeChip
                key={a}
                on={age === a}
                onClick={() => setAge(a as Age)}
                n={searched.filter((s) => s.age === a).length}
              >
                {a}
              </AgeChip>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            glyph="open-book"
            title="No story matches."
            action={
              <>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setQ("");
                    setAge("all");
                  }}
                >
                  Show every story
                </button>
                {q.trim() && (
                  <a href={`/search?q=${encodeURIComponent(q.trim())}`} className="btn btn-dark">
                    Search the Bible for “{q.trim()}”
                  </a>
                )}
              </>
            }
          >
            Try a name or a simpler word, or choose a different age.
          </EmptyState>
        </div>
      ) : (
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <li key={s.id} id={s.id} className="scroll-mt-[calc(var(--header-h)+6rem)]">
              <button
                type="button"
                onClick={() => show(s.id)}
                aria-haspopup="dialog"
                className="card card-hover group flex h-full w-full flex-col p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame-500 md:p-6"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="eyebrow">
                    <Highlight text={s.reference} query={q} />
                  </span>
                  <AgePill age={s.age} />
                </span>
                <span className="mt-2.5 block font-serif text-2xl leading-snug text-ink-900 transition-colors group-hover:text-flame-700">
                  <Highlight text={s.title} query={q} />
                </span>
                <span className="mt-3 line-clamp-3 block text-[15px] leading-relaxed text-ink-600">
                  {s.body[0]}
                </span>
                <span className="mt-auto flex items-center justify-between gap-2 pt-5 text-xs">
                  <span className="text-ink-500">About {minutesAloud(s)} min read aloud</span>
                  <span className="flex items-center gap-1.5 font-medium text-flame-700">
                    Read the story
                    <ArrowIcon size={13} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}

      {current && (
        <StoryReader
          story={current}
          onClose={() => show(null)}
          onPrev={at > 0 ? () => show(walk[at - 1].id) : undefined}
          onNext={at >= 0 && at < walk.length - 1 ? () => show(walk[at + 1].id) : undefined}
          position={at >= 0 ? `${at + 1} of ${walk.length}` : ""}
        />
      )}
    </div>
  );
}

function AgeChip({
  on,
  onClick,
  n,
  children,
}: {
  on: boolean;
  onClick: () => void;
  n: number;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`chip min-h-[2.5rem] shrink-0 ${on ? "chip-active" : ""}`}
    >
      {children}
      <span className="tabular font-normal">{n}</span>
    </button>
  );
}

function AgePill({ age }: { age: Age }) {
  return (
    <span className="shrink-0 rounded-full border border-ink-200 bg-ink-100/60 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-700">
      {age}
    </span>
  );
}

function StoryReader({
  story,
  onClose,
  onPrev,
  onNext,
  position,
}: {
  story: KidsStory;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  position: string;
}) {
  // The reader only ever mounts in the browser (after a tap or a #link), so storage is safe here.
  const [large, setLarge] = useState(() => {
    try {
      return window.localStorage.getItem(SIZE_KEY) === "large";
    } catch {
      return false;
    }
  });

  function toggleSize() {
    setLarge((v) => {
      try {
        window.localStorage.setItem(SIZE_KEY, v ? "normal" : "large");
      } catch {
        /* not remembered, still applied */
      }
      return !v;
    });
  }

  // ← / → turn to the neighbouring story while the reader is open.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowLeft" && onPrev) onPrev();
      else if (e.key === "ArrowRight" && onNext) onNext();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onPrev, onNext]);

  const sizeGlyph = (
    <span aria-hidden className="font-serif text-base leading-none">
      A<span className="text-xs">A</span>
    </span>
  );

  return (
    <Dialog onClose={onClose} labelledBy="kids-story-title" size="lg">
      <article key={story.id}>
        <header className="border-b border-ink-200 px-6 pb-5 pt-6 md:px-9 md:pt-8">
          <p className="flex flex-wrap items-center gap-2.5 pr-12">
            <AgePill age={story.age} />
            <span className="text-xs text-ink-500">About {minutesAloud(story)} min read aloud</span>
          </p>
          <h2
            id="kids-story-title"
            data-autofocus
            tabIndex={-1}
            className="mt-3 pr-10 font-serif text-3xl leading-tight text-ink-900 outline-none md:text-4xl"
          >
            {story.title}
          </h2>
          <p className="mt-1.5 text-sm">
            <Link href={passageHref(story)} className="text-flame-700 underline-offset-4 hover:underline">
              {story.reference}
            </Link>
          </p>
        </header>

        <div className="px-6 py-7 md:px-9">
          <div
            className={`space-y-5 font-serif text-ink-900 ${
              large ? "text-[1.45rem] leading-[1.7]" : "text-[1.2rem] leading-[1.8]"
            }`}
          >
            {story.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <section className="mt-8 rounded-2xl border border-flame-500/30 bg-flame-50 p-5">
            <h3 className="eyebrow">Big idea</h3>
            <p className="mt-1.5 font-serif text-xl leading-snug text-ink-900 md:text-2xl">
              {story.bigIdea}
            </p>
          </section>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <section className="card-subtle p-5">
              <h3 className="eyebrow">A prayer to pray together</h3>
              <p className="mt-2 text-[1.02rem] italic leading-relaxed text-ink-800">{story.prayer}</p>
            </section>
            <section className="card-subtle p-5">
              <h3 className="eyebrow">A question to talk about</h3>
              <p className="mt-2 text-[1.02rem] leading-relaxed text-ink-800">{story.question}</p>
            </section>
          </div>

          <p className="mt-6">
            <Link href={passageHref(story)} className="btn btn-outline btn-sm">
              Read the real passage — {story.reference}
              <ArrowIcon size={13} />
            </Link>
          </p>
        </div>

        <ReaderFooter
          noun="story"
          position={position}
          onPrev={onPrev}
          onNext={onNext}
          actions={
            <>
              <button
                type="button"
                onClick={toggleSize}
                aria-pressed={large}
                className={`chip min-h-[2.5rem] ${large ? "chip-active" : ""}`}
              >
                {sizeGlyph}
                Larger text
              </button>
              <CopyLinkButton hash={story.id} done="Link to this story copied" />
              <SaveButton variant="pill" href={`/kids#${story.id}`} title={story.title} section="Kids" />
            </>
          }
          compactActions={
            <>
              <button
                type="button"
                onClick={toggleSize}
                aria-pressed={large}
                aria-label="Larger text"
                className={`grid h-10 w-10 place-items-center rounded-full transition-colors ${
                  large ? "bg-ink-900 text-ink-50" : "text-ink-600 hover:bg-ink-100"
                }`}
              >
                {sizeGlyph}
              </button>
              <CopyLinkButton variant="icon" hash={story.id} done="Link to this story copied" />
              <SaveButton href={`/kids#${story.id}`} title={story.title} section="Kids" />
            </>
          }
        />
      </article>
    </Dialog>
  );
}
