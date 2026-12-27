"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import {
  deleteRequest,
  editRequest,
  listMyIntercessions,
  listMyRequests,
  listPrayedIds,
  listRequests,
  markAnswered,
  prayFor,
  submitRequest,
  validateBody,
  type MyPrayer,
  type PrayerRequest,
} from "@/lib/prayer-wall";
import CareNote from "@/components/CareNote";
import PostMenu from "@/components/PostMenu";
import { Glyph } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import { Field, Segmented, WRITING } from "@/components/practice/parts";
import { toast } from "@/lib/shell";
import quotations from "@/data/quotes/components-PrayerWall.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

/* ──────────────────────────────────────────────────────────────────
   PrayerWall — two-way intercession across the global Body.

   Three tabs:
     • Intercede — feed of open requests; tap to pray for one
     • Post a request — short form, anonymous-by-default
     • My posts / my intercessions — personal history

   A request waits for a moderator until its author has had three approved.
   After that, clear ones go up at once and the rest wait (0014_moderation.sql).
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
  const [mine, setMine] = useState<MyPrayer[]>([]);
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
    const shown = res.request?.review === "shown";
    setSubmitStatus("");
    setActionStatus(
      shown
        ? "Your request is on the Wall."
        : "Thank you. A moderator will read your request before it goes on the Wall. You can see where it stands below."
    );
    toast(shown ? "Posted to the Wall" : "Waiting to be read");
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

  async function onAnswered(id: string, answered: boolean) {
    setBusyId(id);
    const res = await markAnswered(id, answered);
    setBusyId(null);
    if (!res.ok) setActionStatus(res.error ?? "Could not mark answered.");
    await refresh();
  }

  async function onEdit(id: string, input: { body: string; alias?: string; anonymous: boolean; language: string }) {
    const res = await editRequest(id, input);
    if (res.ok) {
      setActionStatus(res.request?.review === "waiting" ? "Saved. A moderator will read it again before it shows." : "Saved.");
      await refresh();
    }
    return res;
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
            <h2 className="mt-1 font-serif text-2xl text-ink-900">The Prayer Wall isn&apos;t connected yet.</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">
              On the Wall, a believer in one city asks for prayer, and another believer somewhere else
              lifts them up. It opens once the site&apos;s database is connected. Please check back soon.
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
          onGone={(id) => setFeed((prev) => prev.filter((x) => x.id !== id))}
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
          onEdit={onEdit}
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
  onGone,
  busyId,
  signedIn,
  onPost,
}: {
  feed: PrayerRequest[];
  prayedIds: Set<string>;
  loading: boolean;
  onPray: (id: string) => void;
  onGone: (id: string) => void;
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
        You could be the first to post.
      </EmptyState>
    );
  }
  return (
    <div className="space-y-3">
      {!signedIn && (
        <div className="rounded-2xl border border-flame-500/40 bg-flame-50 p-4 text-sm leading-relaxed text-ink-800">
          You're reading the Wall. To <strong>record a prayer</strong> or post a request,{" "}
          <Link href="/account" className="link-underline text-flame-700">
            sign in
          </Link>
          . You can pray for anyone here without that.
        </div>
      )}
      {feed.map((r) => (
        <RequestCard
          key={r.id}
          r={r}
          prayed={prayedIds.has(r.id)}
          onPray={() => onPray(r.id)}
          onGone={() => onGone(r.id)}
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
  onGone,
  busy,
  canPray,
}: {
  r: PrayerRequest;
  prayed: boolean;
  onPray: () => void;
  onGone: () => void;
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
            <PostMenu kind="prayer" id={r.id} onGone={onGone} className="-mr-3 -mt-1.5" />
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
        <h2 className="mt-1 font-serif text-2xl text-ink-900">You need an account to post.</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          An account lets you change or delete what you posted, and helps us keep the Wall safe. It needs only a name you
          make up and a passphrase, with no email address, and you can still post <strong>without a name</strong>.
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
            placeholder="My father is very ill. Please pray for peace at the bedside."
            aria-describedby="wall-body-help"
            className={`${WRITING} !min-h-[9rem]`}
          />
          <div id="wall-body-help" className="mt-1.5 flex justify-between gap-3 text-xs text-ink-500">
            <span>5 to 600 characters</span>
            <span className={`tabular ${remaining < 60 ? "font-medium text-flame-700" : ""}`}>{remaining} left</span>
          </div>
        </Field>

        <CareNote text={body} />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Language" htmlFor="wall-language">
            <select
              id="wall-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="input"
            >
              <LanguageOptions />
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
            <strong className="font-medium text-ink-900">Post without a name.</strong> Nobody reading the Wall can see whose it is, and
            neither can the moderators. It stays tied to your account in our database, so that you can find, change or
            delete it under &ldquo;My posts&rdquo;.
          </span>
        </label>

        <p className="text-xs leading-relaxed text-ink-600">
          Anyone can read the Wall, signed in or not. Please leave out surnames, phone numbers, addresses and anything that
          could point to someone, and ask before you share another person&apos;s story. A moderator reads your first three
          requests before they show, and later ones when something in them needs a second look. You can post up to five a day.
        </p>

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
            {submitting ? "Sending…" : "Send my request"}
          </button>
          <p className="text-xs italic text-ink-500">
            "{bible("Galatians 6:2")}" — Gal 6:2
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
  onEdit,
  signedIn,
  onIntercede,
}: {
  posts: MyPrayer[];
  intercessions: { request: PrayerRequest; prayedAt: string }[];
  loading: boolean;
  busyId: string | null;
  onDelete: (id: string) => void;
  onAnswered: (id: string, answered: boolean) => void;
  onEdit: EditPrayer;
  signedIn: boolean;
  onIntercede: () => void;
}) {
  if (!signedIn) {
    return (
      <Card>
        <p className="text-sm leading-relaxed text-ink-700">
          <Link href="/account" className="link-underline text-flame-700">
            Sign in
          </Link>{" "}
          to see your own posts and the requests you&apos;ve prayed for.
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
            Others here will pray for you when you do.
          </EmptyState>
        ) : (
          <ul className="space-y-3">
            {posts.map((r) => (
              <MyPost key={r.id} r={r} busy={busyId === r.id} onDelete={onDelete} onAnswered={onAnswered} onEdit={onEdit} />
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

type EditPrayer = (
  id: string,
  input: { body: string; alias?: string; anonymous: boolean; language: string }
) => Promise<{ ok: boolean; error?: string }>;

const STANDING: Record<MyPrayer["review"], string> = {
  waiting: "Waiting to be read. Only you can see it.",
  shown: "On the Wall",
  hidden: "Taken down by a moderator, or while reports are looked into. Only you can see it.",
};

function MyPost({
  r,
  busy,
  onDelete,
  onAnswered,
  onEdit,
}: {
  r: MyPrayer;
  busy: boolean;
  onDelete: (id: string) => void;
  onAnswered: (id: string, answered: boolean) => void;
  onEdit: EditPrayer;
}) {
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(r.body);
  const [alias, setAlias] = useState(r.alias ?? "");
  const [anonymous, setAnonymous] = useState(r.anonymous);
  const [language, setLanguage] = useState(r.language);
  const [problem, setProblem] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await onEdit(r.id, { body, alias: alias.trim() || undefined, anonymous, language });
    setSaving(false);
    if (res.ok) setEditing(false);
    else setProblem(res.error ?? "We couldn't save that. Please try again.");
  }

  return (
    <li className="card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="text-[10px] font-medium uppercase tracking-[0.16em] text-flame-700">
          {fmtRelative(r.created_at)} · {r.language.toUpperCase()}
          {r.status === "answered" && <span className="ml-2">· Answered ✓</span>}
        </div>
        <span className="text-xs text-ink-500">
          <strong className="tabular font-medium text-ink-900">{r.prayer_count}</strong> have prayed
        </span>
      </div>
      <p className="mt-1 text-xs text-ink-600">
        {STANDING[r.review]} · {r.anonymous || !r.alias ? "No name shown" : `Shown as ${r.alias}`}
      </p>
      {editing ? (
        <form onSubmit={save} className="mt-3 space-y-3">
          <label htmlFor={`edit-${r.id}`} className="sr-only">
            Your request
          </label>
          <textarea
            id={`edit-${r.id}`}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            maxLength={600}
            className={`${WRITING} !min-h-[7rem]`}
          />
          <CareNote text={body} onlyWhenNoticed />
          <label className="flex items-center gap-3 text-sm text-ink-700">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              className="h-5 w-5 shrink-0 accent-[rgb(var(--flame-600))]"
            />
            Show no name
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            {!anonymous && (
              <input value={alias} onChange={(e) => setAlias(e.target.value)} maxLength={40} aria-label="Name to show" placeholder="Name to show" className="input" />
            )}
            <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Language" className="input">
              <LanguageOptions />
            </select>
          </div>
          {problem && (
            <p role="alert" className="text-sm text-flame-700">
              {problem}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={saving} className="btn btn-primary btn-sm min-h-[40px]">
              {saving ? "Saving…" : "Save"}
            </button>
            <button type="button" onClick={() => setEditing(false)} className="btn btn-ghost btn-sm min-h-[40px]">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="mt-2 whitespace-pre-wrap leading-relaxed text-ink-800">{r.body}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {r.review === "shown" && (
              <button
                type="button"
                onClick={() => onAnswered(r.id, r.status !== "answered")}
                disabled={busy}
                className={`btn btn-sm min-h-[40px] ${r.status === "answered" ? "btn-outline" : "btn-primary"}`}
              >
                {r.status === "answered" ? "Still praying for this" : "Mark answered ✓"}
              </button>
            )}
            <button type="button" onClick={() => setEditing(true)} disabled={busy} className="btn btn-outline btn-sm min-h-[40px]">
              Edit
            </button>
            <button type="button" onClick={() => onDelete(r.id)} disabled={busy} className="btn btn-outline btn-sm min-h-[40px]">
              Delete
            </button>
          </div>
        </>
      )}
    </li>
  );
}

function LanguageOptions() {
  return (
    <>
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="pt">Português</option>
              <option value="fr">Français</option>
              <option value="sw">Kiswahili</option>
              <option value="hi">हिन्दी</option>
              <option value="ar">العربية</option>
              <option value="zh">中文</option>
    </>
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
