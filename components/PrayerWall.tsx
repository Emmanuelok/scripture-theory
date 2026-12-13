"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import {
  deleteRequest,
  flagRequest,
  listMyIntercessions,
  listMyRequests,
  listPrayedIds,
  listRequests,
  markAnswered,
  prayFor,
  submitRequest,
  validateBody,
  type PrayerRequest,
} from "@/lib/prayer-wall";
import { Glyph } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import { Field, Segmented, WRITING } from "@/components/practice/parts";
import { toast } from "@/lib/shell";

/* ──────────────────────────────────────────────────────────────────
   PrayerWall — two-way intercession across the global Body.

   Three tabs:
     • Intercede — feed of open requests; tap to pray for one
     • Post a request — short form, anonymous-by-default
     • My posts / my intercessions — personal history
────────────────────────────────────────────────────────────────── */

type Tab = "intercede" | "post" | "mine";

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
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function avatarColor(seed: string) {
  // Deterministic pastel from string
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return `hsl(${h % 360} 60% 45%)`;
}

export default function PrayerWall() {
  const { configured, ready, user } = useAuth();
  const [tab, setTab] = useState<Tab>("intercede");
  const [feed, setFeed] = useState<PrayerRequest[]>([]);
  const [mine, setMine] = useState<PrayerRequest[]>([]);
  const [intercessions, setIntercessions] = useState<
    { request: PrayerRequest; prayedAt: string }[]
  >([]);
  const [prayedIds, setPrayedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  // Submit form state
  const [body, setBody] = useState("");
  const [alias, setAlias] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [language, setLanguage] = useState("en");
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState("");

  // Action state
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionStatus, setActionStatus] = useState("");

  useEffect(() => {
    if (!configured || !ready) {
      setLoading(false);
      return;
    }
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configured, ready, user]);

  async function refresh() {
    setLoading(true);
    setLoadError(false);
    try {
      const [f, p] = await Promise.all([listRequests({ limit: 60 }), listPrayedIds()]);
      setFeed(f);
      setPrayedIds(p);
      if (user) {
        const [m, i] = await Promise.all([listMyRequests(), listMyIntercessions()]);
        setMine(m);
        setIntercessions(i);
      } else {
        setMine([]);
        setIntercessions([]);
      }
    } catch {
      // The network dropped mid-request — say so and offer another try.
      setLoadError(true);
    }
    setLoading(false);
  }

  async function onPray(requestId: string) {
    setBusyId(requestId);
    setActionStatus("");
    const res = await prayFor(requestId);
    setBusyId(null);
    if (!res.ok) {
      setActionStatus(res.error ?? "Could not record your prayer.");
      return;
    }
    // Optimistic-ish: update local feed
    setFeed((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, prayer_count: res.count ?? r.prayer_count + (prayedIds.has(r.id) ? 0 : 1) }
          : r
      )
    );
    setPrayedIds((prev) => new Set(prev).add(requestId));
    setActionStatus("We've recorded your prayer, and He hears you.");
  }

  async function onFlag(requestId: string) {
    const reason =
      typeof window !== "undefined"
        ? window.prompt("Briefly: why are you flagging this? (visible to moderators)")
        : null;
    if (!reason) return;
    setBusyId(requestId);
    const res = await flagRequest(requestId, reason);
    setBusyId(null);
    setActionStatus(res.ok ? "Thank you. We've flagged it for review." : res.error ?? "Could not flag.");
    await refresh();
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = validateBody(body);
    if (!v.ok) {
      setSubmitStatus(v.error ?? "Invalid request.");
      return;
    }
    setSubmitting(true);
    setSubmitStatus("");
    const res = await submitRequest({
      body,
      alias: anonymous ? undefined : alias.trim() || undefined,
      anonymous,
      language,
    });
    setSubmitting(false);
    if (!res.ok) {
      setSubmitStatus(res.error ?? "Could not submit.");
      return;
    }
    setBody("");
    setAlias("");
    setSubmitStatus("Your request is posted, and believers around the world will lift it up.");
    toast("Posted to the Wall");
    await refresh();
    setTab("mine");
  }

  async function onDelete(id: string) {
    if (typeof window !== "undefined" && !window.confirm("Delete this request?")) return;
    setBusyId(id);
    const res = await deleteRequest(id);
    setBusyId(null);
    if (!res.ok) setActionStatus(res.error ?? "Could not delete.");
    await refresh();
  }

  async function onAnswered(id: string) {
    setBusyId(id);
    const res = await markAnswered(id);
    setBusyId(null);
    if (!res.ok) setActionStatus(res.error ?? "Could not mark answered.");
    await refresh();
  }

  if (!ready) return <FeedSkeleton label="Loading…" />;

  if (!configured) {
    return (
      <Card>
        <div className="flex items-start gap-4">
          <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-2xl bg-flame-50 text-flame-700 sm:grid">
            <Glyph id="hands" size={20} strokeWidth={1.6} />
          </span>
          <div className="min-w-0">
            <div className="eyebrow">Setup needed</div>
            <h2 className="mt-1 font-serif text-2xl text-ink-900">The Prayer Wall needs cloud sync.</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">
              This is the one part of the platform that works across devices: a believer in one city
              asks for prayer, and another believer somewhere else lifts them up. It needs Supabase to
              be configured. See{" "}
              <Link href="/account" className="link-underline text-flame-700">
                /account
              </Link>{" "}
              for setup.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <Segmented<Tab>
        label="Prayer Wall"
        value={tab}
        onChange={setTab}
        items={[
          { id: "intercede", label: "Intercede" },
          { id: "post", label: "Post a request" },
          { id: "mine", label: "My posts" },
        ]}
      />

      {actionStatus && (
        <p className="rounded-2xl border border-ink-200 bg-card px-4 py-2.5 text-sm text-ink-700" role="status">
          {actionStatus}
        </p>
      )}

      {loadError && (
        <Card>
          <div className="eyebrow">Couldn't load</div>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">
            The Wall couldn't be reached just now. Check your connection and try again.
          </p>
          <button type="button" onClick={() => void refresh()} className="btn btn-outline btn-sm mt-4 min-h-[40px]">
            Try again
          </button>
        </Card>
      )}

      {tab === "intercede" && !loadError && (
        <Intercede
          feed={feed}
          prayedIds={prayedIds}
          loading={loading}
          onPray={onPray}
          onFlag={onFlag}
          busyId={busyId}
          signedIn={!!user}
          onPost={() => setTab("post")}
        />
      )}

      {tab === "post" && (
        <PostForm
          body={body}
          setBody={setBody}
          alias={alias}
          setAlias={setAlias}
          anonymous={anonymous}
          setAnonymous={setAnonymous}
          language={language}
          setLanguage={setLanguage}
          submitting={submitting}
          status={submitStatus}
          onSubmit={onSubmit}
          signedIn={!!user}
        />
      )}

      {tab === "mine" && !loadError && (
        <Mine
          posts={mine}
          intercessions={intercessions}
          loading={loading}
          busyId={busyId}
          onDelete={onDelete}
          onAnswered={onAnswered}
          signedIn={!!user}
          onIntercede={() => setTab("intercede")}
        />
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────── */

function Intercede({
  feed,
  prayedIds,
  loading,
  onPray,
  onFlag,
  busyId,
  signedIn,
  onPost,
}: {
  feed: PrayerRequest[];
  prayedIds: Set<string>;
  loading: boolean;
  onPray: (id: string) => void;
  onFlag: (id: string) => void;
  busyId: string | null;
  signedIn: boolean;
  onPost: () => void;
}) {
  if (loading && feed.length === 0) return <FeedSkeleton label="Listening for requests…" />;
  if (feed.length === 0) {
    return (
      <EmptyState
        glyph="hands"
        title="No open requests right now."
        action={
          <button type="button" onClick={onPost} className="btn btn-outline">
            Post a request
          </button>
        }
      >
        Be the first to post. Somewhere, a believer is eager to carry someone's prayer today.
      </EmptyState>
    );
  }
  return (
    <div className="space-y-3">
      {!signedIn && (
        <div className="rounded-2xl border border-flame-500/40 bg-flame-50 p-4 text-sm leading-relaxed text-ink-800">
          You're reading the wall. To <strong>pray for someone</strong> or post a request, sign in
          on{" "}
          <Link href="/account" className="link-underline text-flame-700">
            /account
          </Link>
          .
        </div>
      )}
      {feed.map((r) => (
        <RequestCard
          key={r.id}
          r={r}
          prayed={prayedIds.has(r.id)}
          onPray={() => onPray(r.id)}
          onFlag={() => onFlag(r.id)}
          busy={busyId === r.id}
          canPray={signedIn}
        />
      ))}
    </div>
  );
}

function RequestCard({
  r,
  prayed,
  onPray,
  onFlag,
  busy,
  canPray,
}: {
  r: PrayerRequest;
  prayed: boolean;
  onPray: () => void;
  onFlag: () => void;
  busy: boolean;
  canPray: boolean;
}) {
  const name = r.alias?.trim() || "Anonymous";
  const initial = (name[0] ?? "A").toUpperCase();
  return (
    <article className="card p-5 md:p-6">
      <div className="flex items-start gap-3 md:gap-4">
        <div
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full font-serif text-lg text-white"
          style={{ background: avatarColor(r.id) }}
          aria-hidden
        >
          {initial}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate font-serif text-lg leading-tight text-ink-900">{name}</div>
              <div className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-flame-700">
                {fmtRelative(r.created_at)} · {r.language.toUpperCase()}
                {r.status === "answered" && <span className="ml-2">· Answered ✓</span>}
              </div>
            </div>
            <button
              type="button"
              onClick={onFlag}
              disabled={busy}
              className="btn btn-ghost btn-sm -mr-3 -mt-1.5 shrink-0 text-ink-500"
              title="Flag for moderation"
            >
              ⚑ flag
            </button>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-[1.02rem] leading-relaxed text-ink-800">{r.body}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={onPray}
              disabled={busy || !canPray || prayed}
              className={`btn btn-sm min-h-[40px] disabled:opacity-100 ${
                prayed
                  ? "border border-flame-500/50 bg-flame-50 text-flame-700"
                  : canPray
                  ? "btn-primary"
                  : "border border-ink-200 bg-card text-ink-500"
              }`}
              aria-pressed={prayed}
            >
              <Glyph id="hands" size={16} />
              {prayed ? "You prayed" : busy ? "…" : "Pray for this"}
            </button>
            <span className="text-xs text-ink-500">
              <strong className="tabular font-medium text-ink-900">{r.prayer_count}</strong>{" "}
              {r.prayer_count === 1 ? "believer has" : "believers have"} prayed
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ──────────────────────────────────────────────────────────────── */

function PostForm({
  body,
  setBody,
  alias,
  setAlias,
  anonymous,
  setAnonymous,
  language,
  setLanguage,
  submitting,
  status,
  onSubmit,
  signedIn,
}: {
  body: string;
  setBody: (v: string) => void;
  alias: string;
  setAlias: (v: string) => void;
  anonymous: boolean;
  setAnonymous: (v: boolean) => void;
  language: string;
  setLanguage: (v: string) => void;
  submitting: boolean;
  status: string;
  onSubmit: (e: React.FormEvent) => void;
  signedIn: boolean;
}) {
  if (!signedIn) {
    return (
      <Card>
        <div className="eyebrow">Sign in to post</div>
        <h2 className="mt-1 font-serif text-2xl text-ink-900">Every request comes from a signed-in believer.</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          Requiring sign-in keeps the Wall prayerful. You can still post{" "}
          <strong>anonymously</strong>, because we only need to know you're a real believer and not a bot.
        </p>
        <Link href="/account" className="btn btn-primary mt-5">
          Sign in →
        </Link>
      </Card>
    );
  }

  const remaining = 600 - body.length;
  return (
    <Card>
      <form onSubmit={onSubmit} className="space-y-5">
        <Field label="What do you want the Body to lift up?" htmlFor="wall-body">
          <textarea
            id="wall-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={5}
            maxLength={600}
            placeholder="My father is dying. Pray for peace at the bedside, and that he'd see Christ before he goes."
            aria-describedby="wall-body-help"
            className={`${WRITING} !min-h-[9rem]`}
          />
          <div id="wall-body-help" className="mt-1.5 flex justify-between gap-3 text-xs text-ink-500">
            <span>5–600 characters · keep it specific</span>
            <span className={`tabular ${remaining < 60 ? "font-medium text-flame-700" : ""}`}>{remaining} left</span>
          </div>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Language" htmlFor="wall-language">
            <select
              id="wall-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="input"
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="pt">Português</option>
              <option value="fr">Français</option>
              <option value="sw">Kiswahili</option>
              <option value="hi">हिन्दी</option>
              <option value="ar">العربية</option>
              <option value="zh">中文</option>
            </select>
          </Field>

          {!anonymous && (
            <Field label="Name to show (optional)" htmlFor="wall-alias">
              <input
                id="wall-alias"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                maxLength={40}
                placeholder="Emma"
                autoComplete="given-name"
                className="input"
              />
            </Field>
          )}
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-ink-200 bg-card p-4 text-sm leading-relaxed text-ink-700">
          <input
            type="checkbox"
            checked={anonymous}
            onChange={(e) => setAnonymous(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--flame-600))]"
          />
          <span>
            <strong className="font-medium text-ink-900">Post anonymously.</strong> Your post is unlinked from
            your account in the public feed. You'll still see it in "My posts," and only you can
            edit or delete it.
          </span>
        </label>

        {status && (
          <p className="text-sm text-ink-700" role="status">
            {status}
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={submitting || body.trim().length < 5}
            className="btn btn-primary w-full sm:w-auto"
          >
            {submitting ? "Posting…" : "Post to the Wall"}
          </button>
          <p className="text-xs italic text-ink-500">
            "Bear one another's burdens, and so fulfill the law of Christ." — Gal 6:2
          </p>
        </div>
      </form>
    </Card>
  );
}

/* ──────────────────────────────────────────────────────────────── */

function Mine({
  posts,
  intercessions,
  loading,
  busyId,
  onDelete,
  onAnswered,
  signedIn,
  onIntercede,
}: {
  posts: PrayerRequest[];
  intercessions: { request: PrayerRequest; prayedAt: string }[];
  loading: boolean;
  busyId: string | null;
  onDelete: (id: string) => void;
  onAnswered: (id: string) => void;
  signedIn: boolean;
  onIntercede: () => void;
}) {
  if (!signedIn) {
    return (
      <Card>
        <p className="text-sm leading-relaxed text-ink-700">
          Sign in to see your own posts and the requests you've prayed for.{" "}
          <Link href="/account" className="link-underline text-flame-700">
            /account
          </Link>
        </p>
      </Card>
    );
  }
  if (loading && posts.length === 0 && intercessions.length === 0) return <FeedSkeleton label="Loading…" />;

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-3 font-serif text-2xl text-ink-900">Posts I've made</h2>
        {posts.length === 0 ? (
          <EmptyState glyph="pen" title="You haven't posted yet.">
            The Body is here when you're ready.
          </EmptyState>
        ) : (
          <ul className="space-y-3">
            {posts.map((r) => (
              <li key={r.id} className="card p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="text-[10px] font-medium uppercase tracking-[0.16em] text-flame-700">
                    {fmtRelative(r.created_at)} · {r.language.toUpperCase()}
                    {r.status === "answered" && <span className="ml-2">· Answered ✓</span>}
                    {r.status === "hidden" && (
                      <span className="ml-2 text-ink-500">Hidden (under review)</span>
                    )}
                  </div>
                  <span className="text-xs text-ink-500">
                    <strong className="tabular font-medium text-ink-900">{r.prayer_count}</strong> have prayed
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap leading-relaxed text-ink-800">{r.body}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {r.status !== "answered" && (
                    <button
                      type="button"
                      onClick={() => onAnswered(r.id)}
                      disabled={busyId === r.id}
                      className="btn btn-primary btn-sm min-h-[40px]"
                    >
                      Mark answered ✓
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDelete(r.id)}
                    disabled={busyId === r.id}
                    className="btn btn-outline btn-sm min-h-[40px]"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-serif text-2xl text-ink-900">
          People I've lifted up{" "}
          <span className="font-sans text-sm text-ink-500">({intercessions.length})</span>
        </h2>
        {intercessions.length === 0 ? (
          <EmptyState
            glyph="hands"
            title="You haven't prayed for anyone on the Wall yet."
            action={
              <button type="button" onClick={onIntercede} className="btn btn-outline">
                Open Intercede
              </button>
            }
          >
            Open the Intercede tab and carry someone's request today.
          </EmptyState>
        ) : (
          <ul className="space-y-2">
            {intercessions.map(({ request, prayedAt }) => (
              <li key={request.id} className="rounded-2xl border border-ink-200 bg-card p-4">
                <div className="flex items-baseline justify-between gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-flame-700">
                  <span>Prayed {fmtRelative(prayedAt)}</span>
                  <span>{request.status === "answered" ? "Answered ✓" : "Open"}</span>
                </div>
                <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-ink-800">{request.body}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="card p-6 md:p-8">{children}</div>;
}

/** Placeholder cards in the shape of the feed while it loads. */
function FeedSkeleton({ label }: { label: string }) {
  return (
    <div className="space-y-3" aria-busy="true">
      <span className="sr-only">{label}</span>
      {[0, 1, 2].map((i) => (
        <div key={i} className="card p-5 md:p-6" aria-hidden>
          <div className="flex items-start gap-4">
            <div className="skeleton h-10 w-10 shrink-0 !rounded-full" />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="skeleton h-4 w-32" />
              <div className="skeleton h-3 w-full" />
              <div className="skeleton h-3 w-4/5" />
              <div className="skeleton mt-2 h-9 w-36 !rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
