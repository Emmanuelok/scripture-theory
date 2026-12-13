"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";

/* ──────────────────────────────────────────────────────────────────
   MeTabs — the personal dashboard, in four views instead of one
   seven-thousand-pixel scroll.

   Deep links keep working: /me#names opens People, /me#reminders opens
   Settings, and so on — the hash chooses the tab, then scrolls to the
   block. A view is mounted the first time it is opened and kept, so
   charts measure themselves visible and nothing re-fetches on return.
────────────────────────────────────────────────────────────────── */

type TabId = "walk" | "rhythm" | "people" | "settings";

const TABS: { id: TabId; label: string; glyph: GlyphId }[] = [
  { id: "walk", label: "My walk", glyph: "path" },
  { id: "rhythm", label: "Rhythm", glyph: "compass" },
  { id: "people", label: "People", glyph: "people" },
  { id: "settings", label: "Settings", glyph: "settings" },
];

/** Anchors that other pages link to → the tab that holds them. */
const HASH_HOME: Record<string, TabId> = {
  walk: "walk",
  rhythm: "rhythm",
  people: "people",
  names: "people",
  settings: "settings",
  yours: "settings",
  reminders: "settings",
  device: "settings",
};

export default function MeTabs({
  walk,
  rhythm,
  people,
  settings,
}: {
  walk: ReactNode;
  rhythm: ReactNode;
  people: ReactNode;
  settings: ReactNode;
}) {
  const [tab, setTab] = useState<TabId>("walk");
  const [opened, setOpened] = useState<Set<TabId>>(() => new Set<TabId>(["walk"]));
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const open = useCallback((id: TabId) => {
    setTab(id);
    setOpened((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  }, []);

  // The hash picks the tab, then the block inside it.
  useEffect(() => {
    function fromHash() {
      const hash = window.location.hash.replace(/^#/, "");
      const home = HASH_HOME[hash];
      if (!home) return;
      open(home);
      // Wait for the panel to mount before scrolling to the block.
      window.setTimeout(() => {
        if (hash !== home) document.getElementById(hash)?.scrollIntoView({ block: "start" });
      }, 80);
    }
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [open]);

  function choose(id: TabId) {
    open(id);
    // Reflect the view in the address bar without adding history entries.
    window.history.replaceState(null, "", id === "walk" ? window.location.pathname : `#${id}`);
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = TABS.findIndex((t) => t.id === tab);
    const next = TABS[(i + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length];
    choose(next.id);
    refs.current[next.id]?.focus();
  }

  const panels: Record<TabId, ReactNode> = { walk, rhythm, people, settings };

  return (
    <div>
      <div
        className="surface-glass sticky z-20 -mx-5 border-y border-ink-200/70 px-5 py-2.5"
        style={{ top: "var(--header-h)" }}
      >
        <div
          role="tablist"
          aria-label="My walk"
          onKeyDown={onKey}
          className="flex gap-1.5 overflow-x-auto scrollbar-none"
        >
          {TABS.map((t) => {
            const on = tab === t.id;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  refs.current[t.id] = el;
                }}
                role="tab"
                type="button"
                id={`me-tab-${t.id}`}
                aria-selected={on}
                aria-controls={`me-panel-${t.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => choose(t.id)}
                className={[
                  "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors duration-200",
                  on ? "bg-ink-900 font-medium text-ink-50" : "text-ink-600 hover:bg-ink-100 hover:text-ink-900",
                ].join(" ")}
              >
                <Glyph id={t.glyph} size={16} strokeWidth={1.7} />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {TABS.map((t) => (
        <div
          key={t.id}
          id={`me-panel-${t.id}`}
          role="tabpanel"
          aria-labelledby={`me-tab-${t.id}`}
          hidden={tab !== t.id}
          className="pt-8"
        >
          {opened.has(t.id) ? panels[t.id] : null}
        </div>
      ))}
    </div>
  );
}

/** Doors out of the Settings view to the other personal pages. */
export function MeDoors() {
  const doors: { href: string; title: string; desc: string; glyph: GlyphId }[] = [
    { href: "/saved", title: "Saved", desc: "Pages and passages you kept for later.", glyph: "bookmark" },
    { href: "/account", title: "Account & sync", desc: "An optional way to carry your walk between devices.", glyph: "user" },
    { href: "/accessibility", title: "Accessibility", desc: "Text size, contrast, motion, reading font.", glyph: "settings" },
    { href: "/privacy", title: "Privacy", desc: "What stays on this device and what never leaves it.", glyph: "key" },
  ];
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {doors.map((d) => (
        <li key={d.href}>
          <Link href={d.href} className="card card-hover group flex h-full items-start gap-4 p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-flame-50 text-flame-700 transition-colors duration-300 group-hover:bg-flame-600 group-hover:text-[rgb(var(--on-flame))]">
              <Glyph id={d.glyph} size={20} strokeWidth={1.6} />
            </span>
            <span className="min-w-0">
              <span className="block font-serif text-lg text-ink-900">{d.title}</span>
              <span className="mt-0.5 block text-sm leading-relaxed text-ink-600">{d.desc}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
