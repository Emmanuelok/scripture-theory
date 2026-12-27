"use client";

import Link from "next/link";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { submitIntroRequest } from "@/lib/pastor";
import { findStage } from "@/data/path";
import Dialog from "@/components/library/Dialog";
import { CheckIcon, LockIcon } from "@/components/library/icons";
import MyIntroRequests from "@/components/MyIntroRequests";

type Props = {
  stage: number;
  defaultAlias?: string;
  /** Prefill the city (e.g. from the church finder). */
  defaultCity?: string;
  defaultCountry?: string;
  /**
   * When the modal is opened from the church finder itself, "find a church"
   * should simply close it rather than navigate to the page we're already on.
   */
  onFindChurch?: () => void;
  onClose: () => void;
};

/**
 * Modal a disciple opens from the Path tracker (or the church finder) to
 * request a real introduction to a pastor. Saves to the database when signed in;
 * gracefully tells the user what to do otherwise.
 */
export default function IntroRequestModal({
  stage,
  defaultAlias,
  defaultCity,
  defaultCountry,
  onFindChurch,
  onClose,
}: Props) {
  const { configured, ready, user } = useAuth();
  const [alias, setAlias] = useState(defaultAlias ?? "");
  const [city, setCity] = useState(defaultCity ?? "");
  const [country, setCountry] = useState(defaultCountry ?? "");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string>("");
  const [cityMissing, setCityMissing] = useState(false);
  const [done, setDone] = useState(false);
  const uid = useId();
  const titleId = `${uid}-title`;
  const stageInfo = findStage(stage);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!city.trim()) {
      setCityMissing(true);
      setStatus("Tell us your city so we can send this to a pastor near you.");
      document.getElementById(`${uid}-city`)?.focus();
      return;
    }
    setCityMissing(false);
    setBusy(true);
    setStatus("");
    try {
      const res = await submitIntroRequest({
        alias: anonymous ? undefined : alias.trim() || undefined,
        contact: anonymous ? undefined : contact.trim() || undefined,
        stage,
        note: note.trim() || undefined,
        target_city: city.trim(),
        target_country: country.trim() || undefined,
        anonymous,
      });
      if (!res.ok) {
        setStatus(res.error ?? "Could not submit. Try again.");
        return;
      }
      setDone(true);
    } catch {
      setStatus("Could not submit. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const findChurch = onFindChurch ? (
    <button type="button" onClick={onFindChurch} className="btn btn-primary">
      Find a church near me
    </button>
  ) : (
    <Link href="/connect" className="btn btn-primary">
      Find a church near me
    </Link>
  );

  return (
    <Dialog onClose={onClose} labelledBy={titleId}>
      <div className="p-6 md:p-8">
        <p className="eyebrow pr-12">Stage {stage} · Pastor introduction</p>
        <h2
          id={titleId}
          data-autofocus
          tabIndex={-1}
          className="mt-2 pr-10 font-serif text-2xl leading-tight text-ink-900 outline-none md:text-3xl"
        >
          Ask a pastor to get in touch.
        </h2>

        {done ? (
          <div className="mt-6 space-y-4">
            <div className="flex gap-3 rounded-2xl border border-flame-500/30 bg-flame-50 p-5">
              <span
                aria-hidden
                className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-flame-600 text-white"
              >
                <CheckIcon size={15} />
              </span>
              <div>
                <div className="eyebrow">Sent</div>
                <p className="mt-1 text-sm leading-relaxed text-ink-800">
                  Pastors we have checked in <strong>{city}</strong> can see your request, now or when one joins. They see only
                  what you put here.
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-ink-600">
              <strong className="text-ink-900">What happens next:</strong> a pastor may accept or decline, and there may not be
              one in your city yet. You can see where your request stands, or take it back, on the page where you find a
              church. Before you meet, meet somewhere public, and tell someone you trust where you&apos;ll be.
            </p>
            <MyIntroRequests className="!p-5" />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={onClose} className="btn btn-primary">
                Done
              </button>
              {onFindChurch ? (
                <button type="button" onClick={onFindChurch} className="btn btn-outline">
                  Back to the churches near me
                </button>
              ) : (
                <Link href="/connect" className="btn btn-outline">
                  Browse churches near me
                </Link>
              )}
            </div>
          </div>
        ) : !configured ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm leading-relaxed text-ink-700">
              Sending requests to pastors needs accounts, which aren't switched on for this site
              yet. In the meantime, nothing you type here is sent anywhere, and you can take a
              practical next step now:
            </p>
            <Field
              id={`${uid}-city-local`}
              label="Your city (for your records)"
              value={city}
              onChange={setCity}
              placeholder="Lagos"
              autoComplete="address-level2"
            />
            <div className="flex flex-wrap gap-2 pt-2">
              {findChurch}
              <button type="button" onClick={onClose} className="btn btn-outline">
                Close
              </button>
            </div>
          </div>
        ) : !ready ? (
          <div className="mt-6 space-y-3" role="status" aria-live="polite">
            <span className="sr-only">Checking whether you're signed in…</span>
            <div className="skeleton h-4 w-4/5 rounded" />
            <div className="skeleton h-4 w-3/5 rounded" />
            <div className="skeleton h-11 w-full rounded-2xl" />
          </div>
        ) : !user ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm leading-relaxed text-ink-700">
              To ask a pastor to get in touch, you need an account, so that you can see the answer and take your request back.
              It needs only a name you make up and a passphrase, with no email address. Your request is never public.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href="/account" className="btn btn-primary">
                Sign in to send
              </Link>
              {onFindChurch ? (
                <button type="button" onClick={onFindChurch} className="btn btn-outline">
                  Or just find a church near me
                </button>
              ) : (
                <Link href="/connect" className="btn btn-outline">
                  Or just find a church near me
                </Link>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="mt-5 space-y-5">
            <p className="text-sm leading-relaxed text-ink-600">
              Only pastors our administrators have checked for that city can see this, and it is never shown to the public.
              There may not be one in your city yet.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id={`${uid}-city`}
                label="Your city"
                required
                value={city}
                onChange={(v) => {
                  setCity(v);
                  if (v.trim()) setCityMissing(false);
                }}
                placeholder="Lagos"
                autoComplete="address-level2"
                invalid={cityMissing}
                describedBy={cityMissing ? `${uid}-status` : undefined}
              />
              <Field
                id={`${uid}-country`}
                label="Country"
                value={country}
                onChange={setCountry}
                placeholder="Nigeria"
                autoComplete="country-name"
              />
            </div>

            {!anonymous && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  id={`${uid}-alias`}
                  label="Your first name (or any name)"
                  value={alias}
                  onChange={setAlias}
                  placeholder="Emma"
                  autoComplete="given-name"
                />
                <Field
                  id={`${uid}-contact`}
                  label="How can they reach you?"
                  value={contact}
                  onChange={setContact}
                  placeholder="email or phone"
                />
              </div>
            )}

            <div>
              <label htmlFor={`${uid}-note`} className="eyebrow block">
                Anything you'd like to share (optional)
              </label>
              <textarea
                id={`${uid}-note`}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  stage === 3
                    ? "Where you are in your walk; what you'd like to talk about (baptism, doubts, your story)."
                    : "Where you are in your walk; what you'd like to talk about."
                }
                className="input mt-2 text-base"
              />
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-ink-200 bg-card-subtle p-4 text-sm leading-relaxed text-ink-700">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-[rgb(var(--flame-600))]"
              />
              <span>
                <strong className="text-ink-900">Send anonymously.</strong> The pastor will see only
                your city and your note, with no name, contact details or other identifier. They
                can't contact you, but you can see where it stands, and take it back, when you sign in.
              </span>
            </label>

            {/* Exactly the fields that are written to the request — nothing else is sent. */}
            <section
              aria-labelledby={`${uid}-shared`}
              className="rounded-2xl border border-ink-200 p-4 md:p-5"
            >
              <h3
                id={`${uid}-shared`}
                className="flex items-center gap-2 text-sm font-semibold text-ink-900"
              >
                <LockIcon size={15} className="text-flame-700" />
                What the pastor will see
              </h3>
              <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
                <Shared label="City" value={city.trim()} empty="Not filled in yet" />
                <Shared label="Country" value={country.trim()} empty="Not given" />
                <Shared
                  label="Name"
                  value={anonymous ? "" : alias.trim()}
                  empty={anonymous ? "Not shared" : "Not given (shown as “An anonymous believer”)"}
                />
                <Shared
                  label="Contact"
                  value={anonymous ? "" : contact.trim()}
                  empty={anonymous ? "Not shared" : "Not given"}
                />
                <Shared
                  label="Your stage"
                  value={stageInfo ? `Stage ${stageInfo.stage} · ${stageInfo.name}` : `Stage ${stage}`}
                  empty=""
                />
                <Shared label="Your note" value={note.trim()} empty="None" clamp />
              </dl>
              <p className="mt-3 border-t border-ink-200 pt-3 text-xs leading-relaxed text-ink-500">
                Only what is listed here is sent. Nothing else on this device, such as your
                journal, prayers, notes or reading, goes with the request.
              </p>
            </section>

            {status && (
              <p
                id={`${uid}-status`}
                role="alert"
                className="rounded-xl border border-flame-500/40 bg-flame-50 px-4 py-3 text-sm text-ink-800"
              >
                {status}
              </p>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <button type="submit" disabled={busy} className="btn btn-primary disabled:opacity-50">
                {busy ? "Sending…" : "Send to a pastor in my city"}
              </button>
              <button type="button" onClick={onClose} className="btn btn-outline">
                Not now
              </button>
            </div>
          </form>
        )}
      </div>
    </Dialog>
  );
}

function Shared({
  label,
  value,
  empty,
  clamp,
}: {
  label: string;
  value: string;
  empty: ReactNode;
  clamp?: boolean;
}) {
  return (
    <>
      <dt className="text-ink-500">{label}</dt>
      <dd
        className={`min-w-0 break-words ${value ? "text-ink-900" : "italic text-ink-400"} ${
          clamp ? "line-clamp-3" : ""
        }`}
      >
        {value || empty}
      </dd>
    </>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  required,
  autoComplete,
  invalid,
  describedBy,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
  invalid?: boolean;
  describedBy?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow block">
        {label}
        {required && <span className="ml-1 normal-case tracking-normal text-ink-500">(needed)</span>}
      </label>
      {/* 16px text so iOS doesn't zoom the page when the field takes focus. */}
      <input
        id={id}
        type="text"
        required={required}
        aria-required={required || undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`input mt-2 text-base ${invalid ? "!border-flame-600" : ""}`}
      />
    </div>
  );
}
