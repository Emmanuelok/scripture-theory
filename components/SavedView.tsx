"use client";

import { PageHero } from "@/components/ui/Tile";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Glyph } from "@/components/ui/Glyph";
import { EmptyState, Page } from "@/components/ui/kit";
import { clearRecents, useRecents } from "@/lib/recents";
import { useSaved } from "@/lib/saved";
import { toast } from "@/lib/shell";
import { locate } from "@/lib/site-map";

/* ──────────────────────────────────────────────────────────────────
   /saved — the shelf.

   Anything kept with the bookmark in the section bar (or a Save button
   on a page) lands here, with room for a line of your own beside it.
   The second tab is plain history: the last pages opened on this device.
────────────────────────────────────────────────────────────────── */

type Tab = "saved" | "recent";

function when(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function SavedView() {
  const { saved, remove, setNote, save, mounted } = useSaved();
  const recents = useRecents();
  const [tab, setTab] = useState<Tab>("saved");
  const [filter, setFilter] = useState<string>("all");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  const withSection = useMemo(
    () =>
      saved.map((s) => ({
        ...s,
        sectionTitle: s.section ?? locate(s.href)?.section.title ?? "Other",
      })),
    [saved],
  );
  const sectionsPresent = useMemo(
    () => Array.from(new Set(withSection.map((s) => s.sectionTitle))),
    [withSection],
  );
  const list =
    filter === "all" ? withSection : withSection.filter((s) => s.sectionTitle === filter);

  function onRemove(id: string) {
    const item = saved.find((s) => s.id === id);
    remove(id);
    if (item) toast(`Removed “${item.title}”`);
  }

  return (
    <Page width="prose">
      <PageHero
        title={<>Pages you&apos;ve kept for later</>}
        intro="Tap the bookmark at the top of any page and it will wait for you here. Your saved pages are stored on this device and only reach your other devices if you have turned on sync."
      />

      <div
        role="tablist"
        aria-label="Saved and recent"
        className="inline-flex border border-ink-200 bg-card p-1"
      >
        {(
          [
            ["saved", "Saved", saved.length],
            ["recent", "Recently opened", recents.length],
          ] as const
        ).map(([id, label, count]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={[
              "px-4 py-2 text-sm transition-colors",
              tab === id ? "bg-ink-900 font-medium text-ink-50" : "text-ink-600 hover:text-ink-900",
            ].join(" ")}
          >
            {label}
            {mounted && count > 0 && (
              <span className="ml-2 tabular text-xs opacity-80">{count}</span>
            )}
          </button>
        ))}
      </div>

      {tab === "saved" && (
        <div className="mt-8">
          {!mounted ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="skeleton h-24 rounded-3xl" />
              ))}
            </div>
          ) : saved.length === 0 ? (
            <EmptyState
              glyph="bookmark"
              title="Nothing saved yet"
              action={
                <>
                  <Link href="/explore" className="btn btn-primary">
                    Explore the platform
                  </Link>
                  <Link href="/bible" className="btn btn-outline">
                    Open the Bible
                  </Link>
                </>
              }
            >
              Look for the bookmark on the right of the bar under the header. One tap keeps the
              page; another lets it go.
            </EmptyState>
          ) : (
            <>
              {sectionsPresent.length > 1 && (
                <div className="mb-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setFilter("all")}
                    className={`chip ${filter === "all" ? "chip-active" : ""}`}
                  >
                    All
                  </button>
                  {sectionsPresent.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setFilter(s)}
                      className={`chip ${filter === s ? "chip-active" : ""}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
              <ul className="space-y-3">
                {list.map((item) => {
                  const isEditing = editing === item.id;
                  return (
                    <li key={item.id} className="card p-5">
                      <div className="flex items-start gap-4">
                        <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-flame-50 text-flame-700">
                          <Glyph
                            id={locate(item.href)?.item.glyph ?? "bookmark"}
                            size={19}
                            strokeWidth={1.6}
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <Link href={item.href} className="group inline-block">
                            <span className="link-underline font-serif text-xl leading-snug text-ink-900">
                              {item.title}
                            </span>
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-500">
                            <span>{item.sectionTitle}</span>
                            <span aria-hidden>·</span>
                            <span>{when(item.savedAt)}</span>
                          </div>

                          {isEditing ? (
                            <form
                              className="mt-3"
                              onSubmit={(e) => {
                                e.preventDefault();
                                setNote(item.id, draft);
                                setEditing(null);
                              }}
                            >
                              <label htmlFor={`note-${item.id}`} className="sr-only">
                                Note for {item.title}
                              </label>
                              <textarea
                                id={`note-${item.id}`}
                                autoFocus
                                rows={2}
                                maxLength={500}
                                value={draft}
                                onChange={(e) => setDraft(e.target.value)}
                                placeholder="Why did you keep this? A line for your future self."
                                className="input text-sm"
                              />
                              <div className="mt-2 flex gap-2">
                                <button type="submit" className="btn btn-dark btn-sm">
                                  Save note
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditing(null)}
                                  className="btn btn-ghost btn-sm"
                                >
                                  Cancel
                                </button>
                              </div>
                            </form>
                          ) : item.note ? (
                            <button
                              type="button"
                              onClick={() => {
                                setDraft(item.note ?? "");
                                setEditing(item.id);
                              }}
                              className="mt-3 block w-full rounded-2xl border-l-2 border-flame-300 bg-card-subtle px-4 py-2.5 text-left font-serif text-[15px] italic leading-relaxed text-ink-700 hover:bg-ink-100"
                              title="Edit note"
                            >
                              {item.note}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setDraft("");
                                setEditing(item.id);
                              }}
                              className="mt-2 inline-flex items-center gap-1.5 text-xs text-ink-500 hover:text-flame-700"
                            >
                              <Glyph id="pen" size={13} strokeWidth={1.7} />
                              Add a note
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(item.id)}
                          aria-label={`Remove ${item.title} from Saved`}
                          title="Remove"
                          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-400 hover:bg-ink-100 hover:text-ink-900"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            aria-hidden
                            className="h-4 w-4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                          >
                            <path d="M6 6l12 12M18 6L6 18" />
                          </svg>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      )}

      {tab === "recent" && (
        <div className="mt-8">
          {recents.length === 0 ? (
            <EmptyState glyph="clock" title="No history yet">
              As you move around, the last dozen pages you opened on this device will collect here
              so you can pick up where you left off.
            </EmptyState>
          ) : (
            <>
              <ul className="card divide-y divide-ink-200/70 overflow-hidden">
                {recents.map((r) => {
                  const kept = saved.some((s) => s.id === r.href);
                  return (
                    <li key={r.href} className="flex items-center gap-3 px-5 py-3.5">
                      <Glyph
                        id="clock"
                        size={16}
                        strokeWidth={1.7}
                        className="shrink-0 text-ink-400"
                      />
                      <Link href={r.href} className="group min-w-0 flex-1">
                        <span className="link-underline text-[15px] text-ink-900">{r.title}</span>
                        <span className="ml-2 text-xs text-ink-500">{when(r.at)}</span>
                      </Link>
                      {!kept && (
                        <button
                          type="button"
                          onClick={() => {
                            save({ id: r.href, href: r.href, title: r.title });
                            toast("Saved");
                          }}
                          className="btn btn-ghost btn-sm shrink-0"
                        >
                          <Glyph id="bookmark" size={14} strokeWidth={1.8} />
                          Save
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                onClick={() => clearRecents()}
                className="btn btn-ghost btn-sm mt-4"
              >
                Clear history on this device
              </button>
            </>
          )}
        </div>
      )}
    </Page>
  );
}
