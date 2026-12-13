"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { submitFeedbackAction } from "@/lib/server/actions/first-batch";

const KINDS = [
  { key: "idea", label: "An idea" },
  { key: "problem", label: "Something's not working" },
  { key: "thanks", label: "A word of thanks" },
  { key: "other", label: "Something else" },
] as const;

export default function FeedbackForm() {
  const { configured, user } = useAuth();
  const params = useSearchParams();
  const [kind, setKind] = useState<(typeof KINDS)[number]["key"]>("idea");
  const [body, setBody] = useState("");
  const [wantReply, setWantReply] = useState(false);
  const [contact, setContact] = useState("");
  const [page, setPage] = useState<string>("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    // The page someone came from, if they followed the footer link.
    const from = params.get("from") || (typeof document !== "undefined" ? document.referrer : "");
    try {
      const path = from.startsWith("/") ? from : new URL(from).origin === window.location.origin ? new URL(from).pathname : "";
      if (path && path !== "/feedback") setPage(path.slice(0, 200));
    } catch {
      /* not a same-site address */
    }
  }, [params]);

  useEffect(() => {
    if (user?.email && !contact) setContact(user.email);
  }, [user, contact]);

  if (!configured) {
    return (
      <div className="rounded-3xl border border-ink-200 bg-card p-6 md:p-8 text-sm leading-relaxed text-ink-700">
        The feedback form isn&apos;t switched on yet. Please check back soon.
      </div>
    );
  }

  if (state === "sent") {
    return (
      <div role="status" className="rounded-3xl border border-ink-200 bg-card p-6 md:p-8">
        <h2 className="font-serif text-2xl text-ink-900">Thank you</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          Your message has reached the team. {wantReply ? "We'll reply to the address you gave." : "We read every one."}
        </p>
        <button
          onClick={() => {
            setBody("");
            setState("idle");
          }}
          className="mt-4 rounded-full border border-ink-300 px-4 py-2 text-sm text-ink-800 hover:border-ink-900"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form
      className="rounded-3xl border border-ink-200 bg-card p-6 md:p-8"
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        setState("sending");
        const res = await submitFeedbackAction({ kind, body, page: page || undefined, contact: wantReply ? contact : undefined });
        if (res.ok) setState("sent");
        else {
          setState("idle");
          setError(res.error ?? "That didn't send. Please try again.");
        }
      }}
    >
      <fieldset>
        <legend className="text-sm font-medium text-ink-900">What would you like to tell us?</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <label
              key={k.key}
              className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm ${
                kind === k.key ? "border-ink-900 bg-ink-900 text-ink-50" : "border-ink-300 text-ink-700 hover:border-ink-900"
              }`}
            >
              <input type="radio" name="kind" value={k.key} checked={kind === k.key} onChange={() => setKind(k.key)} className="sr-only" />
              {k.label}
            </label>
          ))}
        </div>
      </fieldset>

      <label htmlFor="feedback-body" className="mt-6 block text-sm font-medium text-ink-900">
        Your message
      </label>
      <textarea
        id="feedback-body"
        required
        minLength={3}
        maxLength={2000}
        rows={6}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={kind === "problem" ? "What were you trying to do, and what happened instead?" : ""}
        className="mt-2 w-full rounded-2xl border border-ink-200 bg-card px-4 py-3 text-ink-900 focus:border-flame-500 focus:outline-none"
      />
      {page && <p className="mt-2 text-xs text-ink-500">We&apos;ll include the page you came from ({page}) so we can find the problem.</p>}

      <label className="mt-5 flex items-center gap-2 text-sm text-ink-800">
        <input type="checkbox" checked={wantReply} onChange={(e) => setWantReply(e.target.checked)} />
        I&apos;d like a reply
      </label>
      {wantReply && (
        <input
          type="email"
          required
          autoComplete="email"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          aria-label="Email address for a reply"
          placeholder="you@example.com"
          className="mt-2 w-full rounded-2xl border border-ink-200 bg-card px-4 py-2 text-sm text-ink-900 focus:border-flame-500 focus:outline-none"
        />
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={state === "sending" || body.trim().length < 3}
          className="inline-flex items-center rounded-full bg-flame-600 px-5 py-2 text-sm text-ink-50 hover:bg-flame-700 disabled:opacity-50"
        >
          {state === "sending" ? "Sending…" : "Send"}
        </button>
        <span className="text-xs text-ink-500">
          {wantReply
            ? "Your address is used only to reply to this message."
            : user
              ? "Because you're signed in, it's linked to your account."
              : "Sent without your name or email."}
        </span>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-flame-700">
          {error}
        </p>
      )}
    </form>
  );
}
