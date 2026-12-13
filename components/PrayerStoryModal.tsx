"use client";

import { useEffect, useRef } from "react";
import type { PrayerDot } from "@/components/WorldMap";
import { categoryById } from "@/data/prayer-categories";
import { prayerFor } from "@/lib/prayer-intelligence";

function timeAgo(iso: string | null): string {
  if (!iso) return "";
  const ms = Date.now() - Date.parse(iso);
  if (Number.isNaN(ms)) return "";
  const m = Math.floor(ms / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export default function PrayerStoryModal({
  dot,
  onClose,
}: {
  dot: PrayerDot | null;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Lock body scroll while modal is open; move focus in, and hand it back on close.
  useEffect(() => {
    if (!dot) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const opener = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener("keydown", onKey);
      opener?.focus?.({ preventScroll: true });
    };
  }, [dot, onClose]);

  if (!dot) return null;
  const cat = categoryById(dot.categoryId);
  if (!cat) return null;

  // Read the actual story and pick the most-fitting scripture set.
  // Falls back to the category's general anchors when no sub-topic fires.
  const prayer = prayerFor(cat, dot.title, dot.description);

  return (
    <>
      <div
        className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="fixed inset-x-3 bottom-3 top-3 z-[61] overflow-y-auto overscroll-contain rounded-3xl border border-ink-200 bg-card shadow-lift focus:outline-none md:inset-x-auto md:bottom-10 md:left-1/2 md:top-10 md:w-[40rem] md:-translate-x-1/2"
        role="dialog"
        aria-modal="true"
        aria-labelledby="prayer-story-title"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-ink-200 bg-card p-4">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="text-xl shrink-0" aria-hidden>{cat.emoji}</span>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-widest text-flame-700">
                {cat.label}
                {prayer.subLabel && (
                  <span className="ml-1.5 text-ink-500 normal-case tracking-normal">
                    · {prayer.subLabel}
                  </span>
                )}
              </div>
              <div className="text-xs text-ink-500 truncate">
                {dot.placeName} · {dot.source}
                {dot.publishedAt && ` · ${timeAgo(dot.publishedAt)}`}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-sm -mr-2 min-h-[40px] shrink-0 text-ink-600"
            aria-label="Close"
          >
            Close ✕
          </button>
        </div>

        <div className="p-5 md:p-6 space-y-6">
          {/* The story */}
          <section>
            <div className="text-[10px] uppercase tracking-widest text-ink-500">
              The story
            </div>
            <h2 id="prayer-story-title" className="font-serif text-xl text-ink-900 mt-1 leading-snug">
              {dot.title}
            </h2>
            {dot.description && (
              <p className="mt-2 text-sm text-ink-700 leading-relaxed">{dot.description}</p>
            )}
            <a
              href={dot.link}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline mt-3 inline-flex min-h-[32px] items-center gap-1 text-sm text-flame-700"
            >
              Read the full story at {dot.source} →
            </a>
          </section>

          {/* Why Scripture asks us to pray here */}
          <section className="rounded-2xl bg-card-subtle border border-ink-200 p-4">
            <div className="text-[10px] uppercase tracking-widest text-flame-700">
              Why Scripture asks us to pray here
            </div>
            <p className="mt-2 text-sm text-ink-800 leading-relaxed">{prayer.why}</p>
          </section>

          {/* Anchor verses */}
          <section>
            <div className="text-[10px] uppercase tracking-widest text-flame-700">
              Anchor Scriptures
            </div>
            <ul className="mt-3 space-y-3">
              {prayer.anchors.map((a) => (
                <li key={a.ref} className="border-l-2 border-flame-500/60 pl-4">
                  <p className="font-serif text-[1.05rem] italic leading-relaxed text-ink-900">&ldquo;{a.text}&rdquo;</p>
                  <div className="mt-1 text-xs text-ink-500">— {a.ref}</div>
                </li>
              ))}
            </ul>
          </section>

          {/* Prayer prompts */}
          <section className="surface-night relative overflow-hidden rounded-2xl border p-5">
            <span aria-hidden className="night-wash" />
            <div className="relative text-[10px] font-medium uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
              Pray now
            </div>
            <ol className="relative mt-3 space-y-2.5">
              {prayer.prompts.map((p, i) => (
                <li key={i} className="flex gap-3 text-[0.95rem] leading-relaxed">
                  <span className="shrink-0 font-serif text-[rgb(var(--gold-bright))]">{i + 1}.</span>
                  <span className="text-white/90">{p}</span>
                </li>
              ))}
            </ol>
            <p className="relative mt-4 text-xs italic text-white/65">
              Take 60 seconds to pray, even silently, and then close this and pray for one more.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
