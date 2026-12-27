"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import CareNote from "@/components/CareNote";
import {
  deleteTestimony,
  displayName,
  editTestimony,
  isTestimonyCloudConfigured,
  listMyTestimonies,
  submitTestimony,
  validateTestimony,
  type MyTestimony,
} from "@/lib/testimonies-cloud";
import { toast } from "@/lib/shell";
import { copyText } from "@/components/library/CopyLinkButton";
import { CheckIcon, CopyIcon, LockIcon } from "@/components/library/icons";

// Shown only where somebody really reads that inbox. Empty means the email route is not offered.
const INTAKE_EMAIL = process.env.NEXT_PUBLIC_TESTIMONY_EMAIL || "";
const TEXT_MAX = 2000;

type Form = {
  firstName: string;
  city: string;
  country: string;
  before: string;
  encounter: string;
  now: string;
  verse: string;
  contact: string;
  consent: boolean;
  initialsOnly: boolean;
};

const empty: Form = {
  firstName: "",
  city: "",
  country: "",
  before: "",
  encounter: "",
  now: "",
  verse: "",
  contact: "",
  consent: false,
  initialsOnly: false,
};

type SendState =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "sent" }
  | { status: "queued"; message: string }
  | { status: "error"; message: string };

type Errors = Partial<Record<keyof Form, string>>;

const STORY: { key: "before" | "encounter" | "now"; label: string; short: string; placeholder: string }[] = [
  {
    key: "before",
    label: "Before: what your life looked like before Jesus met you",
    short: "Before",
    placeholder: "A few honest sentences.",
  },
  {
    key: "encounter",
    label: "Jesus met me: the moment, the verse, the friend or the prayer",
    short: "Jesus met me",
    placeholder: "Tell us what happened.",
  },
  {
    key: "now",
    label: "Now: what your life is like with Him today",
    short: "Now",
    placeholder: "One or two sentences is plenty.",
  },
];

export default function TestimonyForm() {
  const uid = useId();
  const { user } = useAuth();
  const [mine, setMine] = useState<MyTestimony[]>([]);
  // The id of a story already sent, when that is what's being changed.
  const [changing, setChanging] = useState<string | null>(null);
  const [form, setForm] = useState<Form>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [send, setSend] = useState<SendState>({ status: "idle" });
  const loadMine = useCallback(async () => {
    setMine(user ? await listMyTestimonies() : []);
  }, [user]);
  useEffect(() => {
    void loadMine();
  }, [loadMine]);

  function change(t: MyTestimony) {
    setForm({
      firstName: t.first_name,
      city: t.city ?? "",
      country: t.country ?? "",
      before: t.before_text,
      encounter: t.encounter,
      now: t.now_text,
      verse: t.verse ?? "",
      contact: t.contact ?? "",
      consent: false,
      initialsOnly: t.initials_only,
    });
    setChanging(t.id);
    setSubmitted(false);
    setSend({ status: "idle" });
    formRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  async function takeBack(t: MyTestimony) {
    if (!window.confirm("Take this story back? It's deleted from the site and from our records.")) return;
    const res = await deleteTestimony(t.id);
    toast(res.ok ? "Your story is deleted" : (res.error ?? "We couldn't delete it. Please try again."));
    if (changing === t.id) {
      setChanging(null);
      setForm(empty);
    }
    await loadMine();
  }

  const formRef = useRef<HTMLFormElement>(null);
  const reviewRef = useRef<HTMLHeadingElement>(null);

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  }

  const subject = `Testimony of Jesus: ${form.firstName || "(name)"} ${form.city ? `· ${form.city}` : ""}`;

  const body = useMemo(() => {
    return [
      "A testimony to Jesus submitted through ScriptureID.",
      "",
      `Name:     ${form.firstName}${form.initialsOnly ? " (publish initials only)" : ""}`,
      form.city || form.country ? `Place:    ${[form.city, form.country].filter(Boolean).join(", ")}` : null,
      form.verse ? `Verse:    ${form.verse}` : null,
      form.contact ? `Contact:  ${form.contact}` : "Contact:  (declined)",
      "",
      "Before:",
      form.before,
      "",
      "Jesus met me:",
      form.encounter,
      "",
      "Now:",
      form.now,
      "",
      "Consent:",
      "I confirm this is my own story, and I give permission for an editor to read it and to publish it here.",
    ]
      .filter((x) => x !== null)
      .join("\n");
  }, [form]);

  const mailto = `mailto:${INTAKE_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  async function copy() {
    const ok = await copyText(`${INTAKE_EMAIL ? `To: ${INTAKE_EMAIL}\n` : ""}Subject: ${subject}\n\n${body}`);
    toast(ok ? "Message copied" : "Couldn’t copy. Select the text and copy it by hand.");
  }

  // Check the answers before the review step, so nobody finds out at the very end.
  function validate(): Errors {
    const next: Errors = {};
    if (!form.firstName.trim()) next.firstName = "Add a first name (or initials).";
    for (const s of STORY) {
      if (!form[s.key].trim()) next[s.key] = "Write a sentence or two here.";
    }
    if (!form.consent) next.consent = "Please tick this box so an editor may read your story.";
    // The editorial queue has its own limits (lengths); surface those here too.
    if (Object.keys(next).length === 0 && isTestimonyCloudConfigured()) {
      const v = validateTestimony({
        firstName: form.firstName,
        before: form.before,
        encounter: form.encounter,
        now: form.now,
        verse: form.verse,
        contact: form.contact,
        country: form.country,
      });
      if (!v.ok && v.error) {
        const e = v.error;
        const key: keyof Form = e.startsWith("Before")
          ? "before"
          : e.startsWith("Jesus met me")
            ? "encounter"
            : e.startsWith("Now")
              ? "now"
              : e.startsWith("Verse")
                ? "verse"
                : e.startsWith("Contact")
                  ? "contact"
                  : e.startsWith("Country")
                    ? "country"
                    : "firstName";
        next[key] = e;
      }
    }
    return next;
  }

  function onReview(e: React.FormEvent) {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    const first = (Object.keys(empty) as (keyof Form)[]).find((k) => next[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setSubmitted(true);
  }

  // Bring the review step into view and tell assistive tech where we are.
  useEffect(() => {
    if (!submitted) return;
    reviewRef.current?.focus({ preventScroll: true });
    reviewRef.current?.scrollIntoView({ block: "start" });
  }, [submitted]);

  async function sendViaSite() {
    setSend({ status: "sending" });

    // First choice: write to the editorial queue in the database (so testimonies
    // are real, durable, and reviewable). Falls back to the legacy email
    // intake when the database isn't configured on this deploy.
    if (isTestimonyCloudConfigured()) {
      try {
        const story = {
          firstName: form.firstName,
          initialsOnly: form.initialsOnly,
          city: form.city,
          country: form.country,
          before: form.before,
          encounter: form.encounter,
          now: form.now,
          verse: form.verse,
          contact: form.contact,
        };
        const res = changing ? await editTestimony(changing, story) : await submitTestimony(story);
        if (res.ok) {
          setSend({ status: "sent" });
          setChanging(null);
          await loadMine();
        } else {
          setSend({
            status: "error",
            message: res.error || "Could not save your testimony. Please copy it, and try again in a little while.",
          });
        }
      } catch {
        setSend({
          status: "error",
          message: "We couldn't reach the server. Please copy your story, and try again.",
        });
      }
      return;
    }

    // Legacy email-intake path — only runs when no database is connected.
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "testimony",
          subject,
          body,
          replyTo: form.contact.includes("@") ? form.contact : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSend({
          status: "error",
          message: (data && data.error) || "We couldn't reach the server. Please copy your story, and try again.",
        });
        return;
      }
      if (data.delivered) {
        setSend({ status: "sent" });
      } else {
        setSend({
          status: "queued",
          message:
            data.message ||
            "Stories can't be received here yet, so yours wasn't sent. Please copy it and keep it.",
        });
      }
    } catch {
      setSend({
        status: "error",
        message: "We couldn't reach the server. Please copy your story, and try again.",
      });
    }
  }

  const errorCount = Object.values(errors).filter(Boolean).length;
  const wallName = form.firstName.trim()
    ? displayName({ first_name: form.firstName, initials_only: form.initialsOnly })
    : "";

  if (submitted) {
    return (
      <div className="card glow-ring p-5 md:p-8">
        <div className="eyebrow">Final step</div>
        <h2
          ref={reviewRef}
          tabIndex={-1}
          className="mt-1.5 scroll-mt-28 font-serif text-2xl text-ink-900 outline-none md:text-3xl"
        >
          Send your testimony
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-600">
          Here&apos;s exactly what an editor will read. Nothing has left your device yet.
        </p>

        <pre className="mt-5 max-h-[26rem] overflow-y-auto whitespace-pre-wrap break-words rounded-2xl border border-ink-200 bg-ink-50 p-4 font-sans text-sm leading-relaxed text-ink-800 md:p-5">
{`${INTAKE_EMAIL ? `To: ${INTAKE_EMAIL}\n` : ""}Subject: ${subject}

${body}`}
        </pre>

        <div className="card-subtle mt-4 flex items-start gap-3 p-4 text-sm leading-relaxed text-ink-700">
          <LockIcon size={15} className="mt-0.5 shrink-0 text-flame-700" />
          <p>
            If it is published, the wall will show it as{" "}
            <strong className="text-ink-900">
              {wallName}
              {form.country.trim() ? ` · ${form.country.trim()}` : ""}
            </strong>
            , word for word as you wrote it. The wall never shows your city or how to reach you.
          </p>
        </div>

        {!user && (
          <p className="mt-4 text-sm leading-relaxed text-ink-700">
            To send it here,{" "}
            <Link href="/account" className="link-underline text-flame-700">
              sign in or make an account
            </Link>{" "}
            first, so that you can change your story or take it back later. An account needs only a made-up name and a
            passphrase. Copy your story before you go, because this page doesn&apos;t keep it.
            {INTAKE_EMAIL && " Without an account you can still send it by email."}
          </p>
        )}
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            onClick={sendViaSite}
            disabled={!user || send.status === "sending" || send.status === "sent"}
            className="btn btn-primary"
          >
            {send.status === "sent" && <CheckIcon size={15} />}
            {send.status === "sending"
              ? "Sending…"
              : send.status === "sent"
                ? "Sent"
                : changing
                  ? "Send my changes"
                  : "Send it to an editor"}
          </button>
          {INTAKE_EMAIL && (
            <a href={mailto} className="btn btn-dark">
              Open in my email client
            </a>
          )}
          <button type="button" onClick={copy} className="btn btn-outline">
            <CopyIcon size={15} />
            Copy the whole message
          </button>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setSend({ status: "idle" });
            }}
            className="btn btn-ghost"
          >
            Edit my answers
          </button>
        </div>

        <div aria-live="polite">
          {send.status === "sent" && (
            <p className="mt-4 flex items-start gap-2.5 rounded-2xl border border-flame-500/40 bg-flame-50 p-4 text-[15px] leading-relaxed text-ink-900">
              <CheckIcon size={16} className="mt-1 shrink-0 text-flame-700" />
              Sent. An editor will read it before anything shows. You can see where it stands, change it or take it back on
              this page whenever you&apos;re signed in.
            </p>
          )}
          {send.status === "queued" && (
            <p className="card-subtle mt-4 p-4 text-[15px] leading-relaxed text-ink-800">{send.message}</p>
          )}
        </div>
        {send.status === "error" && (
          <p
            role="alert"
            className="mt-4 rounded-2xl border border-flame-600/60 bg-flame-50 p-4 text-[15px] leading-relaxed text-ink-900"
          >
            <strong className="font-semibold">It didn&apos;t send.</strong> {send.message}
          </p>
        )}

        <p className="mt-6 text-xs leading-relaxed text-ink-500">
          An editor reads every story before it is published. Nobody changes your words: a story is published as you wrote
          it, or not at all. You can take it back at any time.
        </p>
      </div>
    );
  }

  // 16px text in every field so a phone doesn't zoom the page on focus.
  const field = "input mt-2 text-base";
  const fid = (k: keyof Form) => `${uid}-${k}`;
  const describe = (k: keyof Form, hint?: boolean) =>
    [errors[k] ? `${fid(k)}-err` : null, hint ? `${fid(k)}-hint` : null].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className="space-y-8">
    {mine.length > 0 && (
      <section className="card p-5 md:p-8">
        <h2 className="font-serif text-2xl text-ink-900">Stories you&apos;ve sent</h2>
        <ul className="mt-4 divide-y divide-ink-200">
          {mine.map((t) => (
            <li key={t.id} className="py-4">
              <div className="text-sm text-ink-900">
                {displayName(t)}
                {t.country ? ` · ${t.country}` : ""}
              </div>
              <p className="mt-1 text-xs text-ink-600">
                {t.status === "published"
                  ? "On the wall."
                  : t.status === "pending"
                    ? "Waiting for an editor to read it. Only you and the editor can see it."
                    : "Not on the wall. An editor decided not to publish it, or took it down."}
              </p>
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-700">{t.encounter}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => change(t)} className="btn btn-outline btn-sm min-h-[40px]">
                  Change it
                </button>
                <button type="button" onClick={() => void takeBack(t)} className="btn btn-outline btn-sm min-h-[40px]">
                  Take it back
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    )}
    <form
      ref={formRef}
      noValidate
      onSubmit={onReview}
      className="card glow-ring space-y-8 p-5 md:p-8"
      aria-label="Your testimony"
    >
      {changing && (
        <p className="rounded-2xl border border-ink-200 bg-card-subtle p-4 text-sm leading-relaxed text-ink-800" role="status">
          You&apos;re changing a story you&apos;ve already sent. It comes off the wall until an editor has read it again.{" "}
          <button
            type="button"
            className="link-underline text-flame-700"
            onClick={() => {
              setChanging(null);
              setForm(empty);
            }}
          >
            Leave it as it was
          </button>
        </p>
      )}
      <div className="card-subtle p-4 md:p-5">
        <h2 className="flex items-center gap-2 font-serif text-lg text-ink-900">
          <LockIcon size={15} className="text-flame-700" />
          Who sees what
        </h2>
        <ul className="mt-2.5 space-y-1.5 text-sm leading-relaxed text-ink-700">
          <li>
            <strong className="text-ink-900">On the public wall:</strong> your first name (or just
            your initials) and your country, beside your story and your verse.
          </li>
          <li>
            <strong className="text-ink-900">Only an editor and you:</strong> your city and how to reach
            you. Neither is ever sent to the wall.
          </li>
          <li>
            <strong className="text-ink-900">Nothing is published</strong> until an editor has read it, and you can change it
            or take it back at any time.
          </li>
          <li>
            <strong className="text-ink-900">Please protect others.</strong> Leave out surnames, and don&apos;t name anyone who
            could be harmed by being named.
          </li>
        </ul>
      </div>

      {errorCount > 0 && (
        <p
          role="alert"
          className="rounded-2xl border border-flame-600/60 bg-flame-50 p-4 text-sm leading-relaxed text-ink-900"
        >
          {errorCount === 1 ? "One thing still needs" : `${errorCount} things still need`} your
          attention before the review step. See the notes below.
        </p>
      )}

      <Group legend="About you" first>
        <div>
          <FieldLabel htmlFor={fid("firstName")} required>
            First name
          </FieldLabel>
          <input
            id={fid("firstName")}
            name="firstName"
            value={form.firstName}
            onChange={(e) => set("firstName", e.target.value)}
            autoComplete="given-name"
            maxLength={64}
            aria-required
            aria-invalid={!!errors.firstName}
            aria-describedby={describe("firstName")}
            className={field}
          />
          <FieldError id={`${fid("firstName")}-err`} message={errors.firstName} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor={fid("country")}>Country (optional)</FieldLabel>
            <input
              id={fid("country")}
              name="country"
              value={form.country}
              onChange={(e) => set("country", e.target.value)}
              autoComplete="country-name"
              maxLength={64}
              aria-invalid={!!errors.country}
              aria-describedby={describe("country")}
              className={field}
            />
            <FieldError id={`${fid("country")}-err`} message={errors.country} />
          </div>
          <div>
            <FieldLabel htmlFor={fid("city")}>City (optional)</FieldLabel>
            <input
              id={fid("city")}
              name="city"
              value={form.city}
              onChange={(e) => set("city", e.target.value)}
              autoComplete="address-level2"
              aria-describedby={describe("city", true)}
              className={field}
            />
            <p id={`${fid("city")}-hint`} className="mt-1.5 text-xs text-ink-500">
              Only an editor and you can see this. It isn&apos;t shown on the wall.
            </p>
          </div>
        </div>

        <CheckRow
          name="initialsOnly"
          checked={form.initialsOnly}
          onChange={(v) => set("initialsOnly", v)}
        >
          Publish my initials only, not my full first name.
        </CheckRow>
      </Group>

      <Group legend="Your story">
        {STORY.map((s) => {
          const len = form[s.key].length;
          return (
            <div key={s.key}>
              <FieldLabel htmlFor={fid(s.key)} required>
                {s.label}
              </FieldLabel>
              <textarea
                id={fid(s.key)}
                name={s.key}
                value={form[s.key]}
                onChange={(e) => set(s.key, e.target.value)}
                rows={4}
                maxLength={TEXT_MAX}
                placeholder={s.placeholder}
                aria-required
                aria-invalid={!!errors[s.key]}
                aria-describedby={describe(s.key)}
                className={`${field} leading-relaxed`}
              />
              <div className="mt-1 flex items-start justify-between gap-3">
                <FieldError id={`${fid(s.key)}-err`} message={errors[s.key]} />
                {len > TEXT_MAX * 0.8 && (
                  <span className="tabular ml-auto shrink-0 text-xs text-ink-500">
                    {len} / {TEXT_MAX}
                  </span>
                )}
              </div>
            </div>
          );
        })}

        <CareNote text={`${form.before}\n${form.encounter}\n${form.now}`} onlyWhenNoticed />

        <div>
          <FieldLabel htmlFor={fid("verse")}>A verse that holds your story (optional)</FieldLabel>
          <input
            id={fid("verse")}
            name="verse"
            value={form.verse}
            onChange={(e) => set("verse", e.target.value)}
            placeholder="e.g. John 8:11 or Romans 8:38–39"
            maxLength={64}
            aria-invalid={!!errors.verse}
            aria-describedby={describe("verse")}
            className={field}
          />
          <FieldError id={`${fid("verse")}-err`} message={errors.verse} />
        </div>
      </Group>

      <Group legend="Before you send">
        <div>
          <FieldLabel htmlFor={fid("contact")}>
            How can our editor reach you, if needed? (optional)
          </FieldLabel>
          <input
            id={fid("contact")}
            name="contact"
            value={form.contact}
            onChange={(e) => set("contact", e.target.value)}
            placeholder="Email or WhatsApp"
            autoComplete="email"
            maxLength={256}
            aria-invalid={!!errors.contact}
            aria-describedby={describe("contact", true)}
            className={field}
          />
          <p id={`${fid("contact")}-hint`} className="mt-1.5 text-xs text-ink-500">
            Only an editor and you can see this. It is never published.
          </p>
          <FieldError id={`${fid("contact")}-err`} message={errors.contact} />
        </div>

        <CheckRow
          name="consent"
          checked={form.consent}
          onChange={(v) => set("consent", v)}
          required
          invalid={!!errors.consent}
          describedBy={errors.consent ? `${fid("consent")}-err` : undefined}
          accent
        >
          This is my own story. I give an editor permission to read it and to publish it here, as I wrote it, so that
          Jesus may be lifted up.
        </CheckRow>
        <FieldError id={`${fid("consent")}-err`} message={errors.consent} />
      </Group>

      <div className="flex flex-col gap-3 border-t border-ink-200 pt-6 sm:flex-row sm:items-center">
        <button type="submit" className="btn btn-primary">
          Review &amp; send <span aria-hidden>→</span>
        </button>
        <p className="text-xs leading-relaxed text-ink-500">
          Nothing is sent yet. The next step shows you exactly what will go.
        </p>
      </div>
    </form>
    </div>
  );
}

/** A titled group of fields. The rule sits on the wrapper so the legend isn't drawn across it. */
function Group({
  legend,
  first,
  children,
}: {
  legend: string;
  first?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={first ? "" : "border-t border-ink-200 pt-7"}>
      <fieldset>
        <legend className="p-0 font-serif text-xl text-ink-900">{legend}</legend>
        <div className="mt-4 space-y-5">{children}</div>
      </fieldset>
    </div>
  );
}

function FieldLabel({
  htmlFor,
  required,
  children,
}: {
  htmlFor: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium leading-snug text-ink-800">
      {children}{" "}
      {required && (
        <span className="text-flame-700">
          <span aria-hidden>*</span>
          <span className="sr-only">(required)</span>
        </span>
      )}
    </label>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-sm font-medium text-flame-700">
      {message}
    </p>
  );
}

function CheckRow({
  name,
  checked,
  onChange,
  required,
  invalid,
  describedBy,
  accent,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  accent?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${
        invalid
          ? "border-flame-600/70 bg-flame-50"
          : accent
            ? "border-flame-500/30 bg-flame-50"
            : "border-ink-200 bg-ink-50"
      }`}
    >
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-required={required || undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="mt-0.5 h-5 w-5 shrink-0 accent-flame-600"
      />
      <span className="text-[15px] leading-relaxed text-ink-800">{children}</span>
    </label>
  );
}
