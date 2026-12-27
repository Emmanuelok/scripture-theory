"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { useAuth } from "@/lib/auth";
import Dialog from "@/components/library/Dialog";
import { blockAuthorAction, reportItemAction } from "@/lib/server/actions/safety";
import { REPORT_REASONS, type ItemKind } from "@/lib/safety";
import { toast } from "@/lib/shell";

/**
 * Report a post, or stop seeing the person who wrote it. The same button is
 * on every kind of post anyone can read.
 */
export default function PostMenu({
  kind,
  id,
  canBlock = true,
  onGone,
  className = "",
}: {
  kind: ItemKind;
  id: string;
  canBlock?: boolean;
  /** The post should leave the page now: it was reported or its author blocked. */
  onGone?: () => void;
  className?: string;
}) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const base = useId();

  async function report() {
    if (!reason) return setProblem("Please choose a reason.");
    setBusy(true);
    const r = await reportItemAction(kind, id, reason, note).catch(() => ({ ok: false as const, error: "That didn't go through. Please try again." }));
    setBusy(false);
    if (!r.ok) return setProblem(r.error ?? "That didn't go through. Please try again.");
    setOpen(false);
    toast("Thank you. A moderator will read it.");
  }

  async function block() {
    if (!window.confirm("Block whoever wrote this? They won't be told. You can undo it on your account page.")) return;
    setBusy(true);
    const r = await blockAuthorAction(kind, id).catch(() => ({ ok: false as const, error: "That didn't go through. Please try again." }));
    setBusy(false);
    if (!r.ok) return setProblem(r.error ?? "That didn't go through. Please try again.");
    setOpen(false);
    toast(r.hid === "person" ? "Blocked. You won't see what they post under this name." : "Hidden. This post has no name, so we've hidden only this one.");
    onGone?.();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setProblem("");
          setOpen(true);
        }}
        className={`btn btn-ghost btn-sm shrink-0 text-ink-500 ${className}`}
      >
        Report
      </button>
      {open && (
        <Dialog onClose={() => setOpen(false)} labelledBy={`${base}-title`} size="sm">
          <div className="p-6">
            <h2 id={`${base}-title`} className="font-serif text-2xl text-ink-900">
              Report this post
            </h2>
            {!user ? (
              <p className="mt-3 text-sm leading-relaxed text-ink-700">
                Please{" "}
                <Link href="/account" className="link-underline text-flame-700">
                  sign in
                </Link>{" "}
                first, so that each person counts once. The writer never learns who reported them. If someone is in danger right
                now, call your local emergency number.
              </p>
            ) : (
              <>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">
                  A moderator will read it. When three people report a post, it comes down until someone has looked. The writer
                  never learns who reported them.
                </p>
                <fieldset className="mt-4">
                  <legend className="sr-only">Why are you reporting it?</legend>
                  {REPORT_REASONS.map((r) => (
                    <label key={r.key} className="flex cursor-pointer items-start gap-3 py-1.5 text-sm text-ink-800">
                      <input
                        type="radio"
                        name={`${base}-reason`}
                        value={r.key}
                        checked={reason === r.key}
                        onChange={() => setReason(r.key)}
                        className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--flame-600))]"
                      />
                      {r.label}
                    </label>
                  ))}
                </fieldset>
                {reason === "danger" && (
                  <p className="mt-2 rounded-2xl border border-flame-500/40 bg-flame-50 p-3 text-sm leading-relaxed text-ink-800">
                    We can&apos;t reach the person or send help, and nobody here is on call. If you know who they are, please contact
                    them or your local emergency number now.
                  </p>
                )}
                <label htmlFor={`${base}-note`} className="mt-3 block text-sm font-medium text-ink-800">
                  Anything else? (optional)
                </label>
                <textarea id={`${base}-note`} value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={300} className="input mt-1 text-base" />
                {problem && (
                  <p role="alert" className="mt-3 text-sm text-flame-700">
                    {problem}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={report} disabled={busy} className="btn btn-primary btn-sm min-h-[40px] disabled:opacity-50">
                    Send report
                  </button>
                  {canBlock && (
                    <button type="button" onClick={block} disabled={busy} className="btn btn-outline btn-sm min-h-[40px] disabled:opacity-50">
                      Block the writer
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </Dialog>
      )}
    </>
  );
}
