"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { toast } from "@/lib/shell";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import { ArrowIcon, CheckIcon } from "@/components/library/icons";
import {
  listIncomingIntroRequests,
  listMyClaims,
  updateIntroStatus,
  type ChurchClaim,
  type IntroRequest,
} from "@/lib/pastor";
import { findStage } from "@/data/path";

/* ──────────────────────────────────────────────────────────────────
   PastorDashboardLive — pastors see real intro requests routed to
   their claimed churches. Stored in the Postgres database; degrades gracefully.
────────────────────────────────────────────────────────────────── */

type Tab = "pending" | "accepted" | "completed" | "all";

/** People leave "email or phone" — link whichever it is, and leave anything else as text. */
function contactHref(contact: string): string | null {
  const c = contact.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return `mailto:${c}`;
  if (/^\+?[\d\s().-]{6,}$/.test(c)) return `tel:${c.replace(/[^\d+]/g, "")}`;
  return null;
}

function fmtRelative(iso: string) {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Date.now() - then;
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}

export default function PastorDashboardLive() {
  const { configured, ready, user } = useAuth();
  const [claims, setClaims] = useState<ChurchClaim[]>([]);
  const [requests, setRequests] = useState<IntroRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("pending");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("");

  useEffect(() => {
    if (!configured || !ready || !user) {
      setLoading(false);
      return;
    }
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configured, ready, user]);

  async function refresh() {
    setLoading(true);
    try {
      const [c, r] = await Promise.all([listMyClaims(), listIncomingIntroRequests()]);
      setClaims(c);
      setRequests(r);
    } catch {
      setStatus("We couldn't load your requests just now. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    if (tab === "all") return requests;
    return requests.filter((r) => r.status === tab);
  }, [requests, tab]);

  const counts = useMemo(() => {
    return {
      pending: requests.filter((r) => r.status === "pending").length,
      accepted: requests.filter((r) => r.status === "accepted").length,
      completed: requests.filter((r) => r.status === "completed").length,
      all: requests.length,
    };
  }, [requests]);

  async function setStatusFor(id: string, next: IntroRequest["status"]) {
    setBusyId(id);
    try {
      const res = await updateIntroStatus(id, next);
      if (!res.ok) {
        setStatus(res.error ?? "Could not update.");
        return;
      }
      setStatus(`Marked ${next}.`);
      toast(`Marked ${next}.`);
      await refresh();
    } catch {
      setStatus("Could not update.");
    } finally {
      setBusyId(null);
    }
  }

  if (!ready) {
    return (
      <Card>
        <div role="status" aria-live="polite">
          <span className="sr-only">Checking whether you're signed in…</span>
          <div className="skeleton h-3 w-28 rounded" />
          <div className="skeleton mt-4 h-7 w-3/5 rounded" />
          <div className="skeleton mt-4 h-4 w-4/5 rounded" />
          <div className="skeleton mt-6 h-11 w-44 rounded-full" />
        </div>
      </Card>
    );
  }

  if (!configured) {
    return (
      <StateCard glyph="settings" eyebrow="Setup needed" title="Pastor accounts aren't yet enabled.">
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          Pastor accounts open once the site&apos;s database is connected. Here&apos;s a preview of the
          dashboard you&apos;ll see.
        </p>
        <DashboardPreview />
      </StateCard>
    );
  }

  if (!user) {
    return (
      <StateCard
        glyph="key"
        eyebrow="Sign in to continue"
        title="You need to sign in to use the pastor's dashboard."
      >
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          Sign in with the account you used to claim your church. If you don&apos;t have one yet, you can make one with a
          name and a passphrase.
        </p>
        <Link href="/account" className="btn btn-primary mt-5">
          Sign in
          <ArrowIcon size={15} />
        </Link>
      </StateCard>
    );
  }

  if (loading && claims.length === 0) {
    return (
      <Card>
        <div role="status" aria-live="polite">
          <span className="sr-only">Loading your dashboard…</span>
          <div className="skeleton h-7 w-2/5 rounded" />
          <div className="skeleton mt-4 h-4 w-3/5 rounded" />
          <div className="skeleton mt-6 h-24 w-full rounded-2xl" />
        </div>
      </Card>
    );
  }

  if (claims.length === 0) {
    return (
      <StateCard glyph="church" eyebrow="Almost ready" title="Claim your church first.">
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          Tell us which church you serve and how we can check it. Newcomers&apos; requests come here once that is done.
        </p>
        {status && (
          <p role="alert" className="mt-3 text-sm text-flame-700">
            {status}
          </p>
        )}
        <Link href="/connect/claim" className="btn btn-primary mt-5">
          Claim a church
          <ArrowIcon size={15} />
        </Link>
      </StateCard>
    );
  }

  if (!claims.some((c) => c.verified)) {
    const refused = claims.find((c) => c.review_reason && c.status !== "pending");
    return (
      <StateCard
        glyph="church"
        eyebrow="Being checked"
        title={refused ? "Your claim isn't verified." : "Someone is checking your claim."}
      >
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          {refused
            ? `The reason given: ${refused.review_reason}`
            : "We check every church before we show anyone a newcomer's name or contact. When yours is verified, the requests from your city appear here."}
        </p>
        <Link href="/connect/claim" className="btn btn-primary mt-5">
          {refused ? "Change my claim" : "See my claim"}
          <ArrowIcon size={15} />
        </Link>
      </StateCard>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="surface-night relative overflow-hidden rounded-[2rem] border p-6 md:p-9">
        <span aria-hidden className="night-wash" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
              Welcome, pastor
            </div>
            <h2 className="mt-2 font-serif text-3xl leading-tight text-white md:text-4xl">
              {counts.pending} newcomer{counts.pending === 1 ? "" : "s"} waiting.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/70">
              Here are the names of believers who asked to meet a pastor in your city. Reply in your
              own words and in your own time, and mark each one when you've reached out. Please keep what they tell you
              private, and use their contact details only to answer them.
            </p>
          </div>
          <dl className="grid w-full grid-cols-3 gap-3 sm:w-auto">
            <Mini label="Pending" value={String(counts.pending)} />
            <Mini label="Accepted" value={String(counts.accepted)} />
            <Mini label="Completed" value={String(counts.completed)} />
          </dl>
        </div>
      </section>

      {/* My churches */}
      <Card>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="eyebrow">Routing</div>
            <h3 className="mt-1.5 font-serif text-xl text-ink-900 md:text-2xl">
              {claims.length} claimed church{claims.length === 1 ? "" : "es"}
            </h3>
          </div>
          <Link href="/connect/claim" className="btn btn-outline btn-sm">
            Add another
            <ArrowIcon size={14} />
          </Link>
        </div>
        <ul className="mt-4 flex flex-wrap gap-2">
          {claims.map((c) => (
            <li
              key={c.id}
              className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-card-subtle px-3.5 py-1.5 text-sm text-ink-800"
              title={`${c.church_name} · ${c.city}, ${c.country}`}
            >
              <Glyph id="church" size={15} strokeWidth={1.6} className="text-flame-700" />
              {c.church_name} <span className="text-ink-500">· {c.city}{c.verified ? "" : " · being checked"}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* Filter */}
      <div
        role="group"
        aria-label="Filter requests by status"
        className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 scrollbar-none sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {(["pending", "accepted", "completed", "all"] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            aria-pressed={tab === t}
            className={`chip min-h-[2.5rem] capitalize ${tab === t ? "chip-active" : ""}`}
          >
            {t} <span className="tabular font-normal">{counts[t]}</span>
          </button>
        ))}
      </div>

      {status && (
        <p className="text-sm text-ink-600" role="status">
          {status}
        </p>
      )}

      {/* Requests */}
      {loading ? (
        <div aria-hidden className="space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="card p-5 md:p-6">
              <div className="skeleton h-3 w-40 rounded" />
              <div className="skeleton mt-3 h-6 w-1/3 rounded" />
              <div className="skeleton mt-4 h-4 w-4/5 rounded" />
              <div className="skeleton mt-5 h-9 w-44 rounded-full" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          glyph="door"
          title={tab === "pending" ? "Nothing pending right now." : `No ${tab} requests yet.`}
        >
          {tab === "pending"
            ? "Disciples will appear here when they ask for an intro."
            : undefined}
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {filtered.map((r) => {
            const stage = r.stage ? findStage(r.stage) : null;
            const claim = r.target_claim_id
              ? claims.find((c) => c.id === r.target_claim_id)
              : null;
            const href = r.contact ? contactHref(r.contact) : null;
            return (
              <li key={r.id}>
                <article className="card p-5 md:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="eyebrow">
                        {stage ? `Stage ${stage.stage} · ${stage.name}` : "Intro request"} ·{" "}
                        {fmtRelative(r.created_at)}
                      </div>
                      <h3 className="mt-1.5 font-serif text-xl text-ink-900 md:text-2xl">
                        {r.alias || "An anonymous believer"}
                      </h3>
                      <div className="mt-1 text-sm text-ink-500">
                        {claim ? (
                          <>To: {claim.church_name}</>
                        ) : r.target_city ? (
                          <>
                            To: any pastor in {r.target_city}
                            {r.target_country ? `, ${r.target_country}` : ""}
                          </>
                        ) : (
                          <>To: any pastor in your area</>
                        )}
                      </div>
                    </div>
                    <StatusPill status={r.status} />
                  </div>

                  {r.note && (
                    <blockquote className="mt-4 border-l-2 border-flame-500/70 pl-4 font-serif text-lg italic leading-relaxed text-ink-800">
                      "{r.note}"
                    </blockquote>
                  )}

                  {r.contact && (
                    <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-ink-700">
                      <span className="eyebrow">Contact</span>
                      {href ? (
                        <a
                          href={href}
                          className="break-all font-medium text-flame-700 underline-offset-4 hover:underline"
                        >
                          {r.contact}
                        </a>
                      ) : (
                        <span className="break-all font-medium text-ink-900">{r.contact}</span>
                      )}
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-ink-200 pt-4">
                    {r.status === "pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => setStatusFor(r.id, "accepted")}
                          disabled={busyId === r.id}
                          className="btn btn-primary btn-sm disabled:opacity-50"
                        >
                          Accept, I'll reach out
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatusFor(r.id, "declined")}
                          disabled={busyId === r.id}
                          className="btn btn-outline btn-sm disabled:opacity-50"
                        >
                          Decline
                        </button>
                      </>
                    )}
                    {r.status === "accepted" && (
                      <button
                        type="button"
                        onClick={() => setStatusFor(r.id, "completed")}
                        disabled={busyId === r.id}
                        className="btn btn-dark btn-sm disabled:opacity-50"
                      >
                        <CheckIcon size={14} />
                        Mark completed
                      </button>
                    )}
                    {r.status !== "pending" && (
                      <button
                        type="button"
                        onClick={() => setStatusFor(r.id, "pending")}
                        disabled={busyId === r.id}
                        className="btn btn-ghost btn-sm disabled:opacity-50"
                      >
                        Reopen
                      </button>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Card({ children }: { children: ReactNode }) {
  return <div className="card glow-ring p-6 md:p-9">{children}</div>;
}

function StateCard({
  glyph,
  eyebrow,
  title,
  children,
}: {
  glyph: GlyphId;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <span
          aria-hidden
          className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-flame-50 text-flame-700"
        >
          <Glyph id={glyph} size={28} strokeWidth={1.5} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="eyebrow">{eyebrow}</div>
          <h2 className="mt-2 font-serif text-2xl leading-tight text-ink-900 md:text-3xl">{title}</h2>
          {children}
        </div>
      </div>
    </Card>
  );
}

/**
 * The shape of the dashboard, drawn with placeholder bars only — no invented people or
 * requests — so a pastor can see what will be here once the deployment is configured.
 */
function DashboardPreview() {
  return (
    <div aria-hidden className="mt-6 select-none rounded-2xl border border-dashed border-ink-300 p-4 md:p-5">
      <div className="grid grid-cols-3 gap-2">
        {["Pending", "Accepted", "Completed"].map((l) => (
          <div key={l} className="rounded-xl border border-ink-200 bg-card-subtle px-3 py-2.5 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500">{l}</div>
            <div className="mt-1 font-serif text-xl text-ink-400">–</div>
          </div>
        ))}
      </div>
      <div className="mt-3 space-y-2">
        {[0, 1].map((i) => (
          <div key={i} className="rounded-xl border border-ink-200 bg-card-subtle p-4">
            <div className="h-2.5 w-32 rounded bg-ink-200" />
            <div className="mt-2.5 h-4 w-1/3 rounded bg-ink-200" />
            <div className="mt-3 h-2.5 w-4/5 rounded bg-ink-100" />
            <div className="mt-4 flex gap-2">
              <div className="h-7 w-36 rounded-full bg-ink-200" />
              <div className="h-7 w-20 rounded-full bg-ink-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-center">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/60">{label}</dt>
      <dd className="tabular mt-1 font-serif text-2xl text-white">{value}</dd>
    </div>
  );
}

function StatusPill({ status }: { status: IntroRequest["status"] }) {
  // Theme tokens only, so the pills read correctly on the dark theme too.
  const colors: Record<IntroRequest["status"], string> = {
    pending: "bg-flame-50 text-flame-700 border-flame-500/40",
    accepted: "bg-ink-900 text-ink-50 border-ink-900",
    declined: "bg-ink-100 text-ink-600 border-ink-200",
    completed: "bg-card text-ink-800 border-ink-300",
  };
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${colors[status]}`}
    >
      {status === "completed" && <CheckIcon size={12} />}
      {status}
    </span>
  );
}
