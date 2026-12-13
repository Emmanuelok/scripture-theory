"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CUSTOM_PLANS_BASE,
  SLOT_CHANGE_EVENT,
  emptyPlan,
  loadCustomPlans,
  newDay,
  saveCustomPlans,
  type CustomReadingDay,
  type CustomReadingPlan,
} from "@/lib/custom-plans";
import { canon, getBook } from "@/data/bible/canon";
import { parseReference, referenceHref } from "@/lib/reference";
import { Icon } from "@/components/bible/icons";
import { EmptyState } from "@/components/ui/kit";
import { toast } from "@/lib/shell";

/* ──────────────────────────────────────────────────────────────────
   ReadingPlanBuilder — add/edit/remove custom reading plans + their
   per-day entries. All on-device, per-slot.
────────────────────────────────────────────────────────────────── */

/** "John 3" → "Opens John 3"; undefined when the reference is not understood. */
function describeReference(reference: string): string | undefined {
  const p = parseReference(reference.trim());
  const book = p && getBook(p.bookId);
  if (!p || !book) return undefined;
  return `${book.name} ${p.chapter}${p.verse !== undefined ? `:${p.verse}` : ""}`;
}

export default function ReadingPlanBuilder() {
  const [plans, setPlans] = useState<CustomReadingPlan[]>([]);
  const [editing, setEditing] = useState<CustomReadingPlan | null>(null);
  const [mounted, setMounted] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  // "Add a whole book" shortcut
  const [fillBook, setFillBook] = useState("john");
  const [fillPace, setFillPace] = useState(1);

  useEffect(() => {
    setPlans(loadCustomPlans());
    setMounted(true);
    if (typeof window === "undefined") return;
    const onSlot = () => {
      setPlans(loadCustomPlans());
      setEditing(null);
    };
    window.addEventListener(SLOT_CHANGE_EVENT, onSlot);
    return () => window.removeEventListener(SLOT_CHANGE_EVENT, onSlot);
  }, []);

  function persist(next: CustomReadingPlan[]) {
    setPlans(next);
    saveCustomPlans(next);
  }

  function startNew() {
    setEditing(emptyPlan());
  }

  function startEdit(p: CustomReadingPlan) {
    setEditing(JSON.parse(JSON.stringify(p)) as CustomReadingPlan);
  }

  function cancel() {
    setEditing(null);
  }

  function commit() {
    if (!editing) return;
    const trimmed: CustomReadingPlan = {
      ...editing,
      name: editing.name.trim() || "Untitled plan",
      tagline: editing.tagline?.trim() || undefined,
      description: editing.description?.trim() || undefined,
      days: editing.days
        .filter((d) => (d.reference ?? "").trim().length > 0)
        .map((d, i) => ({ ...d, day: i + 1 })),
    };
    const exists = plans.some((p) => p.id === trimmed.id);
    const next = exists
      ? plans.map((p) => (p.id === trimmed.id ? trimmed : p))
      : [...plans, trimmed];
    persist(next);
    setEditing(null);
    toast(`“${trimmed.name}” saved · ${trimmed.days.length} ${trimmed.days.length === 1 ? "day" : "days"}`);
  }

  function remove(id: string) {
    persist(plans.filter((p) => p.id !== id));
    setConfirmDelete(null);
    toast("Plan deleted");
  }

  function moveDay(idx: number, by: -1 | 1) {
    if (!editing) return;
    const to = idx + by;
    if (to < 0 || to >= editing.days.length) return;
    const days = editing.days.slice();
    [days[idx], days[to]] = [days[to], days[idx]];
    setEditing({ ...editing, days: days.map((d, i) => ({ ...d, day: i + 1 })) });
  }

  /** Append a whole book, a chapter (or a few) per day. */
  function addBook() {
    if (!editing) return;
    const book = getBook(fillBook);
    if (!book) return;
    const kept = editing.days.filter((d) => d.reference.trim());
    const added: CustomReadingDay[] = [];
    for (let c = 1; c <= book.chapters; c += fillPace) {
      const end = Math.min(book.chapters, c + fillPace - 1);
      added.push({
        ...newDay(kept.length + added.length + 1),
        reference: end > c ? `${book.name} ${c}–${end}` : `${book.name} ${c}`,
      });
    }
    setEditing({ ...editing, days: [...kept, ...added] });
    toast(`${book.name} added · ${added.length} ${added.length === 1 ? "day" : "days"}`);
  }

  function addDay() {
    if (!editing) return;
    setEditing({ ...editing, days: [...editing.days, newDay(editing.days.length + 1)] });
  }

  function updateDay(idx: number, patch: Partial<CustomReadingDay>) {
    if (!editing) return;
    const days = editing.days.map((d, i) => (i === idx ? { ...d, ...patch } : d));
    setEditing({ ...editing, days });
  }

  function removeDay(idx: number) {
    if (!editing) return;
    const days = editing.days.filter((_, i) => i !== idx).map((d, i) => ({ ...d, day: i + 1 }));
    setEditing({ ...editing, days });
  }

  function exportJson(plan: CustomReadingPlan) {
    const blob = new Blob([JSON.stringify(plan, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `plan-${plan.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "plan"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!mounted) {
    return (
      <div aria-busy="true" className="space-y-3">
        <div className="skeleton h-12 rounded-full" />
        <div className="skeleton h-40 rounded-3xl" />
        <span className="sr-only">Loading your plans…</span>
      </div>
    );
  }

  // EDIT MODE
  if (editing) {
    const filled = editing.days.filter((d) => d.reference.trim()).length;
    return (
      <div className="space-y-5">
        <div className="card space-y-4 p-5 md:p-7">
          <div>
            <div className="eyebrow">{plans.some((p) => p.id === editing.id) ? "Editing" : "New plan"}</div>
            <h2 className="mt-1 font-serif text-2xl text-ink-900">{editing.name || "Untitled plan"}</h2>
          </div>

          <Field
            label="Plan name"
            value={editing.name}
            onChange={(v) => setEditing({ ...editing, name: v })}
            placeholder="Lent · 40 days through Mark"
            required
          />
          <Field
            label="Short tagline (optional)"
            value={editing.tagline ?? ""}
            onChange={(v) => setEditing({ ...editing, tagline: v })}
            placeholder="Walk with Jesus to the cross."
          />
          <label className="block">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-600">
              Description (optional)
            </span>
            <textarea
              value={editing.description ?? ""}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              rows={2}
              className="input mt-1.5 text-[16px]"
            />
          </label>
        </div>

        {/* Days */}
        <div className="card p-5 md:p-7">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="eyebrow">Days</div>
              <h3 className="mt-1 font-serif text-xl text-ink-900">
                {editing.days.length} {editing.days.length === 1 ? "day" : "days"}
              </h3>
            </div>
            <button type="button" onClick={addDay} className="btn btn-dark min-h-[2.75rem]">
              <Icon id="plus" size={16} />
              Add a day
            </button>
          </div>

          {/* Shortcut: a whole book at a steady pace */}
          <div className="mb-5 rounded-2xl border border-dashed border-ink-300 bg-card-subtle p-4">
            <div className="text-sm font-medium text-ink-900">Add a whole book</div>
            <p className="mt-0.5 text-xs text-ink-500">
              One day per reading, added after the days you already have. Edit any of them afterwards.
            </p>
            <div className="mt-3 flex flex-wrap items-end gap-2">
              <label className="min-w-[10rem] flex-1">
                <span className="sr-only">Book</span>
                <select
                  value={fillBook}
                  onChange={(e) => setFillBook(e.target.value)}
                  className="input !py-2.5 text-[16px]"
                >
                  {canon.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} · {b.chapters}
                    </option>
                  ))}
                </select>
              </label>
              <label className="w-[11.5rem]">
                <span className="sr-only">Pace</span>
                <select
                  value={fillPace}
                  onChange={(e) => setFillPace(Number(e.target.value))}
                  className="input !py-2.5 text-[16px]"
                >
                  <option value={1}>1 chapter a day</option>
                  <option value={2}>2 chapters a day</option>
                  <option value={3}>3 chapters a day</option>
                  <option value={5}>5 chapters a day</option>
                </select>
              </label>
              <button type="button" onClick={addBook} className="btn btn-outline min-h-[2.75rem]">
                Add {Math.ceil((getBook(fillBook)?.chapters ?? 0) / fillPace)} days
              </button>
            </div>
          </div>

          {editing.days.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink-500">No days yet. Add one to start.</p>
          ) : (
            <ol className="space-y-3">
              {editing.days.map((d, i) => {
                const understood = d.reference.trim() ? describeReference(d.reference) : undefined;
                return (
                  <li key={i} className="rounded-2xl border border-ink-200 bg-card-subtle p-4">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="tabular font-serif text-lg text-flame-700">
                        Day {String(d.day).padStart(2, "0")}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => moveDay(i, -1)}
                          disabled={i === 0}
                          aria-label={`Move day ${d.day} earlier`}
                          title="Move earlier"
                          className="grid h-10 w-10 place-items-center rounded-full text-ink-500 hover:bg-ink-100 hover:text-ink-900 disabled:opacity-30"
                        >
                          <Icon id="chevron-up" size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveDay(i, 1)}
                          disabled={i === editing.days.length - 1}
                          aria-label={`Move day ${d.day} later`}
                          title="Move later"
                          className="grid h-10 w-10 place-items-center rounded-full text-ink-500 hover:bg-ink-100 hover:text-ink-900 disabled:opacity-30"
                        >
                          <Icon id="chevron-down" size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDay(i)}
                          aria-label={`Remove day ${d.day}`}
                          title="Remove"
                          className="grid h-10 w-10 place-items-center rounded-full text-ink-500 hover:bg-ink-100 hover:text-ink-900"
                        >
                          <Icon id="trash" size={15} />
                        </button>
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <Field
                          label="Passage reference"
                          value={d.reference}
                          onChange={(v) => updateDay(i, { reference: v })}
                          placeholder="John 3 · Mark 1:1–20 · Psalm 23"
                          required
                        />
                        {d.reference.trim() && (
                          <p
                            className={`mt-1.5 flex items-center gap-1.5 text-xs ${understood ? "text-ink-600" : "text-ink-500"}`}
                            aria-live="polite"
                          >
                            {understood ? (
                              <>
                                <Icon id="check" size={12} strokeWidth={2.6} className="text-flame-700" />
                                Opens {understood}
                              </>
                            ) : (
                              "We can't open this reference yet, so it is kept as written."
                            )}
                          </p>
                        )}
                      </div>
                      <Field
                        label="Day title (optional)"
                        value={d.title ?? ""}
                        onChange={(v) => updateDay(i, { title: v })}
                        placeholder="Born again"
                      />
                    </div>
                    <label className="mt-3 block">
                      <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-600">
                        Short meditation (optional)
                      </span>
                      <textarea
                        value={d.meditation ?? ""}
                        onChange={(e) => updateDay(i, { meditation: e.target.value })}
                        rows={2}
                        placeholder="One sentence to carry through the day."
                        className="input mt-1.5 text-[16px]"
                      />
                    </label>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <p className="text-xs text-ink-500">
          Plans are saved on this device for each walk. Switch walks on{" "}
          <Link href="/me" className="text-flame-700 hover:underline">
            /me
          </Link>{" "}
          to keep each person's plans separate.
        </p>

        {/* Save stays in reach however long the plan grows. */}
        <div
          className="sticky z-20 mr-[4.25rem] flex items-center justify-end gap-3 rounded-full border border-ink-200 bg-ink-50/95 py-1.5 pl-1.5 pr-1.5 shadow-lift backdrop-blur-xl sm:justify-between sm:pl-5 md:mr-0"
          style={{ bottom: "calc(var(--bottom-nav, 0px) + 0.75rem)" }}
        >
          <span className="tabular hidden truncate text-sm text-ink-600 sm:inline">
            {filled} {filled === 1 ? "day" : "days"} with a passage
          </span>
          <span className="flex shrink-0 gap-1.5">
            <button type="button" onClick={cancel} className="btn btn-ghost min-h-[2.75rem]">
              Cancel
            </button>
            <button type="button" onClick={commit} className="btn btn-primary min-h-[2.75rem]">
              Save plan
            </button>
          </span>
        </div>
      </div>
    );
  }

  // LIST MODE
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-2xl text-ink-900">Your plans</h2>
        {plans.length > 0 && (
          <button type="button" onClick={startNew} className="btn btn-primary min-h-[2.75rem]">
            <Icon id="plus" size={16} />
            New plan
          </button>
        )}
      </div>

      {plans.length === 0 ? (
        <EmptyState
          glyph="open-book"
          title="No custom plans yet."
          action={
            <button type="button" onClick={startNew} className="btn btn-primary">
              Start your first plan
              <Icon id="arrow-right" size={16} />
            </button>
          }
        >
          Build a 40-day Lenten walk, a 30-day path for a friend who just said yes, a year through the
          Psalms, or anything else the Spirit puts in front of you.
        </EmptyState>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 md:gap-4">
          {plans.map((p) => {
            const first = p.days.map((d) => referenceHref(d.reference)).find(Boolean);
            return (
              <li key={p.id} className="card flex flex-col p-5">
                <div className="eyebrow">
                  {p.days.length} {p.days.length === 1 ? "day" : "days"} · custom
                </div>
                <h3 className="mt-1 font-serif text-xl text-ink-900">{p.name || "Untitled plan"}</h3>
                {p.tagline && <p className="mt-0.5 text-sm italic text-ink-600">{p.tagline}</p>}
                {p.description && (
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-700">{p.description}</p>
                )}

                {p.days.length > 0 && (
                  <ul className="mt-3 space-y-1 text-xs text-ink-600">
                    {p.days.slice(0, 4).map((d) => {
                      const href = referenceHref(d.reference);
                      return (
                        <li key={d.day} className="truncate">
                          <span className="text-flame-700">Day {d.day}:</span>{" "}
                          {href ? (
                            <Link href={href} className="hover:underline">
                              {d.reference}
                            </Link>
                          ) : (
                            <span>{d.reference}</span>
                          )}
                          {d.title && <span className="text-ink-500"> · {d.title}</span>}
                        </li>
                      );
                    })}
                    {p.days.length > 4 && <li className="text-ink-500">+ {p.days.length - 4} more</li>}
                  </ul>
                )}

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                  {first && (
                    <Link href={first} className="btn btn-primary btn-sm min-h-[2.5rem]">
                      Begin day 1
                    </Link>
                  )}
                  <button type="button" onClick={() => startEdit(p)} className="btn btn-dark btn-sm min-h-[2.5rem]">
                    Edit
                  </button>
                  <button type="button" onClick={() => exportJson(p)} className="btn btn-outline btn-sm min-h-[2.5rem]">
                    Export
                  </button>
                  {confirmDelete === p.id ? (
                    <span className="ml-auto inline-flex items-center gap-1 text-xs text-ink-700">
                      Delete?
                      <button type="button" onClick={() => remove(p.id)} className="btn btn-dark btn-sm min-h-[2.5rem]">
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(null)}
                        className="btn btn-ghost btn-sm min-h-[2.5rem]"
                      >
                        Keep
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(p.id)}
                      className="btn btn-ghost btn-sm ml-auto min-h-[2.5rem] text-ink-500"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-600">{label}</span>
      <input
        type="text"
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input mt-1.5 text-[16px]"
      />
    </label>
  );
}
