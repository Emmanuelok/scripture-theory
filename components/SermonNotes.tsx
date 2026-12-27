"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useProfile, type SermonNote } from "@/lib/profile";
import { slotKey } from "@/lib/slots";
import { referenceHref } from "@/lib/reference";
import { toast } from "@/lib/shell";
import { EmptyState } from "@/components/ui/kit";
import SearchField from "@/components/library/SearchField";
import { copyText } from "@/components/library/CopyLinkButton";
import { Highlight, matchesQuery } from "@/components/library/Highlight";
import { ArrowIcon, CopyIcon, LockIcon, PrintIcon } from "@/components/library/icons";

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

type FieldKey = Exclude<keyof SermonNote, "id" | "date">;

const DETAILS: { key: FieldKey; label: string; placeholder: string }[] = [
  { key: "passage", label: "Passage", placeholder: "Romans 8:28-39" },
  { key: "title", label: "Sermon title (if given)", placeholder: "" },
  { key: "preacher", label: "Preacher", placeholder: "" },
  { key: "church", label: "Church / gathering", placeholder: "" },
];

const BODY: { key: FieldKey; label: string; short: string; placeholder: string; rows: number }[] = [
  { key: "bigIdea", label: "The big idea", short: "Big idea", placeholder: "In one sentence, what is the sermon saying?", rows: 2 },
  { key: "outline", label: "Outline / what was said", short: "Outline", placeholder: "Main points, illustrations and quotes, in your own shorthand.", rows: 7 },
  { key: "questions", label: "Questions to study", short: "Questions to study", placeholder: "Where do I want to dig deeper? What did I not understand?", rows: 3 },
  { key: "application", label: "Application to my life", short: "Application", placeholder: "What will I do this week? Who do I need to share this with?", rows: 3 },
  { key: "prayer", label: "Prayer", short: "Prayer", placeholder: "Father, in light of this Word…", rows: 3 },
];

// A note in progress survives a reload or a phone going to sleep mid-sermon. It lives
// only in this browser and is removed as soon as the note is saved or discarded.
const DRAFT_BASE = "scripture-theory-sermon-draft";
/** Each person on a shared device has their own draft. */
const DRAFT_KEY = () => slotKey(DRAFT_BASE);
type StoredDraft = { openId: string | null; draft: Partial<SermonNote> };

function readDraft(): StoredDraft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY());
    if (!raw) return null;
    const v = JSON.parse(raw) as StoredDraft;
    return v && typeof v === "object" && v.draft ? v : null;
  } catch {
    return null;
  }
}

function writeDraft(v: StoredDraft | null) {
  try {
    if (v) window.localStorage.setItem(DRAFT_KEY(), JSON.stringify(v));
    else window.localStorage.removeItem(DRAFT_KEY());
  } catch {
    /* storage full or blocked — the note still saves normally */
  }
}

function hasContent(d: Partial<SermonNote>) {
  return [...DETAILS, ...BODY].some((f) => ((d[f.key] as string | undefined) ?? "").trim() !== "");
}

function longDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function shortDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function noteAsText(s: SermonNote) {
  const lines = [s.title || "Sermon", [longDate(s.date), s.preacher, s.church].filter(Boolean).join(" · ")];
  if (s.passage) lines.push(s.passage);
  for (const f of BODY) {
    const v = s[f.key];
    if (v) lines.push("", f.short.toUpperCase(), v);
  }
  return lines.join("\n");
}

export default function SermonNotesView() {
  const { profile, update, mounted } = useProfile();
  const sermons = useMemo(() => profile.sermons ?? [], [profile.sermons]);

  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<SermonNote>>({});
  const [editing, setEditing] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [q, setQ] = useState("");
  const paneRef = useRef<HTMLDivElement>(null);
  const restored = useRef(false);

  const sorted = useMemo(() => [...sermons].sort((a, b) => b.date.localeCompare(a.date)), [sermons]);
  const listed = useMemo(
    () =>
      sorted.filter((s) =>
        matchesQuery(
          [s.title, s.passage, s.preacher, s.church, s.bigIdea, s.outline, s.questions, s.application, s.prayer]
            .filter(Boolean)
            .join(" "),
          q,
        ),
      ),
    [sorted, q],
  );
  const opened = openId ? sermons.find((s) => s.id === openId) : null;

  // Pick an unfinished note back up after a reload.
  useEffect(() => {
    if (!mounted || restored.current) return;
    restored.current = true;
    const saved = readDraft();
    if (saved && hasContent(saved.draft)) {
      setOpenId(saved.openId);
      setDraft(saved.draft);
      setEditing(true);
      toast("Your unfinished note is back");
    }
  }, [mounted]);

  // Keep the draft on the device while typing.
  useEffect(() => {
    if (!mounted || !restored.current) return;
    if (editing && hasContent(draft)) writeDraft({ openId, draft });
    else if (!editing) writeDraft(null);
  }, [mounted, editing, draft, openId]);

  function showPane() {
    // On a phone the list and the note share one column: bring the note to the top.
    window.requestAnimationFrame(() => {
      const el = paneRef.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
    });
  }

  if (!mounted) {
    return (
      <div role="status" aria-live="polite" className="space-y-3">
        <span className="sr-only">Loading your sermon notes…</span>
        <div className="skeleton h-12 w-48 rounded-full" />
        <div className="skeleton h-24 w-full rounded-3xl" />
        <div className="skeleton h-24 w-full rounded-3xl" />
      </div>
    );
  }

  function startNew() {
    setOpenId(null);
    setDraft({});
    setEditing(true);
    setConfirmDiscard(false);
    setConfirmDelete(false);
    showPane();
  }

  function save() {
    if (editing && !openId) {
      const s: SermonNote = {
        id: newId(),
        date: new Date().toISOString(),
        ...draft,
      };
      update({ sermons: [s, ...sermons] });
      setOpenId(s.id);
      setDraft({});
      setEditing(false);
    } else if (editing && openId) {
      update({
        sermons: sermons.map((s) => (s.id === openId ? { ...s, ...draft } : s)),
      });
      setEditing(false);
      setDraft({});
    }
    writeDraft(null);
    setConfirmDiscard(false);
    toast("Saved on this device");
    showPane();
  }

  function cancel() {
    const base = openId ? sermons.find((s) => s.id === openId) : undefined;
    const dirty = [...DETAILS, ...BODY].some(
      (f) => ((draft[f.key] as string | undefined) ?? "") !== ((base?.[f.key] as string | undefined) ?? ""),
    );
    if (dirty && !confirmDiscard) {
      setConfirmDiscard(true);
      return;
    }
    setEditing(false);
    setDraft({});
    setConfirmDiscard(false);
    writeDraft(null);
  }

  function startEdit() {
    if (!opened) return;
    setDraft(opened);
    setEditing(true);
    setConfirmDelete(false);
    showPane();
  }

  function deleteOne(id: string) {
    update({ sermons: sermons.filter((s) => s.id !== id) });
    if (openId === id) setOpenId(null);
    setConfirmDelete(false);
    toast("Sermon note deleted");
  }

  const paneOpen = editing || !!opened;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={startNew} className="btn btn-primary">
          <span aria-hidden className="text-lg leading-none">+</span>
          New sermon note
        </button>
        <p className="flex items-center gap-2 text-xs text-ink-500">
          <LockIcon size={13} />
          Your notes stay on this device unless you turn on sync.
        </p>
      </div>

      <div className="mt-6 lg:grid lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start lg:gap-8">
        {/* The list — on a phone it steps aside while a note is open. */}
        <section
          aria-labelledby="all-notes"
          className={`${paneOpen ? "hidden lg:block" : ""} lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]`}
        >
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="all-notes" className="font-serif text-2xl text-ink-900">
              All notes
            </h2>
            <span className="tabular text-xs text-ink-500">{sorted.length}</span>
          </div>

          {sorted.length > 3 && (
            <SearchField
              id="sermon-note-search"
              label="Search your sermon notes"
              placeholder="Search your notes"
              value={q}
              onChange={setQ}
              count={q.trim() ? `${listed.length} of ${sorted.length}` : undefined}
              className="mt-3"
            />
          )}

          {sorted.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                glyph="pen"
                title="No sermon notes yet."
                action={
                  <>
                    <button type="button" onClick={startNew} className="btn btn-primary">
                      Start your first note
                    </button>
                    <Link href="/sermon-library" className="btn btn-outline">
                      Browse the sermon library
                    </Link>
                  </>
                }
              >
                When Sunday comes, start a note here.
              </EmptyState>
            </div>
          ) : listed.length === 0 ? (
            <p className="card-subtle mt-4 px-5 py-8 text-center text-sm text-ink-600">
              No note matches “{q.trim()}”.{" "}
              <button
                type="button"
                onClick={() => setQ("")}
                className="font-medium text-flame-700 underline-offset-4 hover:underline"
              >
                Clear the search
              </button>
            </p>
          ) : (
            <ul className="mt-4 space-y-2 lg:max-h-[calc(100vh-var(--header-h)-12rem)] lg:overflow-y-auto lg:pr-1">
              {listed.map((s) => {
                const on = openId === s.id && !editing;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenId(s.id);
                        setEditing(false);
                        setDraft({});
                        setConfirmDelete(false);
                        showPane();
                      }}
                      aria-current={on ? "true" : undefined}
                      className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                        on
                          ? "border-flame-500 bg-flame-50"
                          : "border-ink-200 bg-card hover:border-flame-500/60"
                      }`}
                    >
                      <span className="eyebrow block">
                        {shortDate(s.date)}
                        {s.preacher && ` · ${s.preacher}`}
                      </span>
                      <span className="mt-1.5 block font-serif text-lg leading-snug text-ink-900">
                        <Highlight text={s.title || s.passage || "Untitled sermon"} query={q} />
                      </span>
                      {s.title && s.passage && (
                        <span className="mt-0.5 block text-xs text-ink-500">
                          <Highlight text={s.passage} query={q} />
                        </span>
                      )}
                      {s.bigIdea && (
                        <span className="mt-1.5 line-clamp-2 block text-sm leading-relaxed text-ink-600">
                          <Highlight text={s.bigIdea} query={q} />
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* The note being read or written */}
        <div ref={paneRef} className="min-w-0 scroll-mt-4">
          {paneOpen && (
            <button
              type="button"
              onClick={() => {
                if (editing) cancel();
                else setOpenId(null);
              }}
              className="btn btn-ghost btn-sm mb-3 lg:hidden"
            >
              <ArrowIcon size={14} className="rotate-180" />
              All notes
            </button>
          )}

          {editing && (
            <NoteForm
              isNew={!openId}
              draft={draft}
              onChange={(key, value) => {
                setDraft((d) => ({ ...d, [key]: value }));
                setConfirmDiscard(false);
              }}
              onSave={save}
              onCancel={cancel}
              confirmDiscard={confirmDiscard}
              onKeep={() => setConfirmDiscard(false)}
            />
          )}

          {opened && !editing && (
            <article className="surface-night relative overflow-hidden rounded-[2rem] border p-6 shadow-lift md:p-9 print:border-0 print:p-0 print:shadow-none">
              <span aria-hidden className="night-wash" />
              <div className="relative">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
                  {longDate(opened.date)}
                  {opened.preacher && ` · ${opened.preacher}`}
                  {opened.church && ` · ${opened.church}`}
                </p>
                <h2 className="mt-2 font-serif text-3xl leading-tight text-white md:text-4xl">
                  {opened.title || "Sermon"}
                </h2>
                {opened.passage && (
                  <p className="mt-2 text-[15px] text-[rgb(var(--gold-bright))]">
                    {(() => {
                      const href = referenceHref(opened.passage);
                      return href ? (
                        <Link
                          href={href}
                          className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
                        >
                          {opened.passage}
                          <ArrowIcon size={13} />
                        </Link>
                      ) : (
                        opened.passage
                      );
                    })()}
                  </p>
                )}

                <div className="mt-7 space-y-6">
                  {BODY.map((f) => {
                    const body = opened[f.key];
                    return body ? <Block key={f.key} label={f.short} body={body} /> : null;
                  })}
                  {!BODY.some((f) => opened[f.key]) && (
                    <p className="text-sm italic text-white/60">
                      Nothing written under this sermon yet. Choose Edit to add your notes.
                    </p>
                  )}
                </div>

                <div className="no-print mt-8 flex flex-wrap items-center gap-2 border-t border-white/10 pt-5">
                  <button type="button" onClick={startEdit} className="btn btn-primary btn-sm">
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-night btn-sm"
                    onClick={async () => {
                      const ok = await copyText(noteAsText(opened));
                      toast(ok ? "Note copied" : "Couldn't copy. Select the text instead.");
                    }}
                  >
                    <CopyIcon size={14} />
                    Copy
                  </button>
                  <button type="button" className="btn btn-night btn-sm" onClick={() => window.print()}>
                    <PrintIcon size={14} />
                    Print
                  </button>
                  <span className="ml-auto flex flex-wrap items-center gap-2">
                    {confirmDelete ? (
                      <>
                        <span className="text-sm text-white/80">Delete this sermon note?</span>
                        <button
                          type="button"
                          onClick={() => deleteOne(opened.id)}
                          className="btn btn-night btn-sm !border-flame-500 !text-[rgb(var(--gold-bright))]"
                        >
                          Yes, delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="btn btn-night btn-sm"
                        >
                          Keep it
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="rounded-full px-3 py-2 text-sm text-white/60 hover:text-white"
                      >
                        Delete
                      </button>
                    )}
                  </span>
                </div>
              </div>
            </article>
          )}

          {!paneOpen && sorted.length > 0 && (
            <div className="card-subtle hidden h-full min-h-[18rem] place-items-center p-10 text-center lg:grid">
              <div>
                <p className="font-serif text-2xl text-ink-900">Catch what your pastor says.</p>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-600">
                  The Word you hear preached fades within hours unless you write it down. Write it
                  here on your device, follow the references into the Bible reader and pray it back
                  during the week.
                </p>
                <p className="mt-4 text-sm text-ink-500">Choose a note on the left, or start a new one.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function NoteForm({
  isNew,
  draft,
  onChange,
  onSave,
  onCancel,
  confirmDiscard,
  onKeep,
}: {
  isNew: boolean;
  draft: Partial<SermonNote>;
  onChange: (key: FieldKey, value: string) => void;
  onSave: () => void;
  onCancel: () => void;
  confirmDiscard: boolean;
  onKeep: () => void;
}) {
  const uid = useId();
  const passageHref = draft.passage ? referenceHref(draft.passage) : null;
  // 16px text in every field so iOS doesn't zoom the page on focus.
  const field = "input mt-2 text-base";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
      className="card glow-ring p-5 md:p-8"
      aria-label={isNew ? "New sermon note" : "Edit sermon note"}
    >
      <div className="eyebrow">{isNew ? "New sermon" : "Editing"}</div>
      <h2 className="mt-2 font-serif text-2xl leading-tight text-ink-900 md:text-3xl">
        Catch what your pastor says.
      </h2>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {DETAILS.map((f) => (
          <div key={f.key}>
            <label htmlFor={`${uid}-${f.key}`} className="eyebrow flex items-center justify-between gap-2">
              {f.label}
              {f.key === "passage" && passageHref && (
                <Link
                  href={passageHref}
                  target="_blank"
                  className="normal-case tracking-normal text-flame-700 underline-offset-4 hover:underline"
                >
                  Open the passage
                </Link>
              )}
            </label>
            <input
              id={`${uid}-${f.key}`}
              value={(draft[f.key] as string) ?? ""}
              onChange={(e) => onChange(f.key, e.target.value)}
              placeholder={f.placeholder}
              autoComplete="off"
              className={field}
            />
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-5 border-t border-ink-200 pt-6">
        {BODY.map((f) => (
          <div key={f.key}>
            <label htmlFor={`${uid}-${f.key}`} className="eyebrow block">
              {f.label}
            </label>
            <textarea
              id={`${uid}-${f.key}`}
              rows={f.rows}
              value={(draft[f.key] as string) ?? ""}
              onChange={(e) => onChange(f.key, e.target.value)}
              placeholder={f.placeholder}
              className={`${field} leading-relaxed`}
            />
          </div>
        ))}
      </div>

      {/* Stays within thumb's reach while the note grows; clears the phone's tab bar. */}
      <div
        className="sticky z-10 -mx-5 mt-6 flex flex-wrap items-center gap-2 border-t border-ink-200 bg-card/95 px-5 py-3 backdrop-blur md:-mx-8 md:px-8"
        style={{ bottom: "var(--bottom-nav)" }}
      >
        <button type="submit" className="btn btn-primary">
          Save
        </button>
        {confirmDiscard ? (
          <>
            <span className="text-sm text-ink-700" role="alert">
              Discard what you've written?
            </span>
            <button type="button" onClick={onCancel} className="btn btn-dark btn-sm">
              Yes, discard
            </button>
            <button type="button" onClick={onKeep} className="btn btn-outline btn-sm">
              Keep writing
            </button>
          </>
        ) : (
          <button type="button" onClick={onCancel} className="btn btn-outline">
            Cancel
          </button>
        )}
        <span className="ml-auto hidden text-xs text-ink-500 sm:block">
          Kept on this device as you type.
        </span>
      </div>
    </form>
  );
}

function Block({ label, body }: { label: string; body: string }) {
  return (
    <section>
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
        {label}
      </h3>
      <p className="mt-2 whitespace-pre-wrap text-[1.05rem] leading-[1.75] text-white/90">{body}</p>
    </section>
  );
}
