"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import CareNote from "@/components/CareNote";
import PostMenu from "@/components/PostMenu";
import {
  daysSince,
  editMyYes,
  formatYesCount,
  getLocalPrayedSet,
  getMyYes,
  getTotalSouls,
  getYesCount,
  isCloudConfigured,
  listCloud,
  percentOfMillion,
  prayForYes,
  removeMyYes,
  sayYes,
  updateMySouls,
  validateYes,
  type MyYes,
  type SendingYes,
} from "@/lib/sending-cloud";

import quotations from "@/data/quotes/components-CloudOfWitnesses.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

/**
 * The Cloud of Witnesses (Hebrews 12:1) — visible "yes" wall for Project 1M.
 *
 * NOT a leaderboard. No rank. No competition. The aggregate count is the
 * encouragement; the recent yeses are the cloud. First-name + region only.
 *
 * A yes for the wall needs an account and is read by a moderator first. A yes
 * that isn't for the wall adds one to the count and nothing else: no name,
 * country, prayer, account or note on this device.
 *
 * Falls back to a quiet "coming soon" state when the database isn't connected,
 * so deploys without a backend still ship cleanly.
 */
export default function CloudOfWitnesses() {
  const [configured] = useState(() => isCloudConfigured());
  const [count, setCount] = useState<number | null>(null);
  const [souls, setSouls] = useState<number | null>(null);
  const [cloud, setCloud] = useState<SendingYes[]>([]);
  const { user } = useAuth();
  const [me, setMe] = useState<MyYes | null>(null);
  // Said without a name, just now. Kept only in this tab's memory.
  const [counted, setCounted] = useState(false);
  const [editingYes, setEditingYes] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form state
  const [firstName, setFirstName] = useState("");
  const [region, setRegion] = useState("");
  const [prayer, setPrayer] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Souls-walking editor
  const [editingSouls, setEditingSouls] = useState(false);
  const [soulsDraft, setSoulsDraft] = useState<string>("");
  const [savingSouls, setSavingSouls] = useState(false);

  // Wall · prayed-for set + pending state per yes id
  const [prayedSet, setPrayedSet] = useState<Set<string>>(new Set());
  const [prayingId, setPrayingId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!configured) {
      setLoading(false);
      return;
    }
    async function refresh() {
      const [c, s, list, mine] = await Promise.all([
        getYesCount(),
        getTotalSouls(),
        listCloud(120),
        getMyYes(),
      ]);
      if (cancelled) return;
      setCount(c);
      setSouls(s);
      setCloud(list);
      setMe(mine);
      setPrayedSet(getLocalPrayedSet());
      setLoading(false);
    }
    refresh();

    // Re-fetch when the tab regains focus so the wall stays fresh.
    function onVisibility() {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    }
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", refresh);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", refresh);
    };
  }, [configured, user?.id]);

  async function liftUp(y: SendingYes) {
    if (prayedSet.has(y.id) || prayingId) return;
    setPrayingId(y.id);
    try {
      const res = await prayForYes(y.id);
      if (res.ok) {
        setPrayedSet((s) => {
          const next = new Set(s);
          next.add(y.id);
          return next;
        });
        // Reflect the new count in the wall
        setCloud((list) =>
          list.map((x) =>
            x.id === y.id ? { ...x, prayed_for_count: res.count ?? x.prayed_for_count + 1 } : x
          )
        );
      }
    } finally {
      setPrayingId(null);
    }
  }

  async function saveSouls() {
    if (!me) return;
    const n = Math.max(0, Math.min(10000, parseInt(soulsDraft, 10) || 0));
    setSavingSouls(true);
    try {
      const updated = await updateMySouls(me.id, n);
      if (updated) {
        const diff = updated.souls_walking_with - me.souls_walking_with;
        setMe({ ...me, ...updated });
        setSouls((s) => (s ?? 0) + diff);
        setEditingSouls(false);
      }
    } finally {
      setSavingSouls(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (isPublic || editingYes) {
      const v = validateYes({ firstName, region, prayer });
      if (!v.ok) {
        setError(v.error ?? "Please check the fields above.");
        return;
      }
    }
    setSubmitting(true);
    try {
      if (editingYes) {
        const res = await editMyYes({ firstName, region, prayer });
        if (!res.ok || !res.yes) {
          setError(res.error ?? "We couldn't save that. Please try again.");
          return;
        }
        setMe(res.yes);
        setEditingYes(false);
      } else {
        const res = await sayYes({ firstName, region, prayer, isPublic });
        if (!res.ok) {
          setError(res.error);
          return;
        }
        if (res.private) setCounted(true);
        else setMe(res.yes);
        setCount((c) => (c ?? 0) + 1);
      }
      setFirstName("");
      setRegion("");
      setPrayer("");
    } finally {
      setSubmitting(false);
    }
  }

  async function takeDown(keepCount: boolean) {
    if (!me) return;
    const sure = keepCount
      ? "Take your name, country and prayer off the wall and out of our records? Your yes will still be counted, but it can't be tied to you again."
      : "Delete your yes completely? It won't be counted any more.";
    if (!window.confirm(sure)) return;
    const res = await removeMyYes(keepCount);
    if (!res.ok) {
      setError(res.error ?? "We couldn't do that. Please try again.");
      return;
    }
    setCloud((list) => list.filter((x) => x.id !== me.id));
    setMe(null);
    setCounted(keepCount);
    if (!keepCount) setCount((c) => Math.max(0, (c ?? 1) - 1));
  }

  // ── Not-yet-configured fallback ────────────────────────────────
  if (!configured) {
    return (
      <section className="rounded-3xl border border-ink-200 bg-card-subtle p-6 md:p-8">
        <div className="text-xs uppercase tracking-widest text-flame-700">
          The cloud of witnesses · Hebrews 12:1
        </div>
        <h2 className="font-serif text-2xl md:text-3xl text-ink-900 mt-1">
          The Wall of Yeses will appear here once the cloud is online.
        </h2>
        <p className="mt-3 text-sm text-ink-700 leading-relaxed max-w-3xl">
          Once the platform&apos;s database is configured, this section will hold a
          live registry of believers who have prayed the Acts 1:8 yes. It will show first
          names and countries only, for those who choose to be shown, and anyone else can
          be counted with nothing about them kept. The headline number is the total, and
          the wall is there to encourage. For now, pray your yes, and the cloud will
          gather them.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-flame-300 bg-gradient-to-br from-flame-50 to-card p-6 md:p-8">
      <div>
        <div className="text-xs uppercase tracking-widest text-flame-700">
          The cloud of witnesses · Hebrews 12:1
        </div>
        <h2 className="font-serif text-2xl md:text-3xl text-ink-900 mt-1">
          Believers who have said yes
        </h2>
        <p className="mt-3 text-sm text-ink-700 leading-relaxed max-w-2xl">
          This isn&apos;t a leaderboard or a number to boast about. It is a &ldquo;{bible("Hebrews 12:1 | great cloud of witnesses")}&rdquo; (Hebrews 12:1), shown only so that the next believer
          sees the cloud and is emboldened to add their amen. We show first names and
          countries only, for people who chose to be shown, and nobody is ranked or compared.
        </p>
      </div>

      {/* Two-count headline — evangelists + souls being walked with */}
      <div className="mt-6 grid sm:grid-cols-2 gap-3">
        <div className="rounded-2xl border border-flame-300 bg-ink-900 text-ink-50 px-5 py-4 text-center">
          <div className="text-[10px] uppercase tracking-widest text-flame-300">
            Said yes so far
          </div>
          <div className="font-serif text-flame-100 text-4xl md:text-5xl mt-1 leading-none tabular-nums">
            {loading ? "…" : formatYesCount(count ?? 0)}
          </div>
          <div className="mt-1 text-[10px] uppercase tracking-widest text-flame-300/80">
            evangelists · toward 1,000,000
          </div>
        </div>
        <div className="rounded-2xl border border-flame-300 bg-ink-900 text-ink-50 px-5 py-4 text-center">
          <div className="text-[10px] uppercase tracking-widest text-flame-300">
            Souls being walked with
          </div>
          <div className="font-serif text-flame-100 text-4xl md:text-5xl mt-1 leading-none tabular-nums">
            {loading ? "…" : formatYesCount(souls ?? 0)}
          </div>
          <div className="mt-1 text-[10px] uppercase tracking-widest text-flame-300/80">
            self-reported · the Lord saves
          </div>
        </div>
      </div>

      <p className="mt-3 text-[11px] text-ink-600 italic leading-relaxed">
        Our prayer is for one million evangelists, each walking with at least one soul toward
        Jesus. That is the harvest of Project 1M. The Lord of the harvest brings the
        increase, and our part is to walk.
      </p>

      {/* Progress bar — capped, no false growth */}
      <div className="mt-5 mb-6">
        <div className="h-2 rounded-full bg-ink-200/70 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-flame-300 via-flame-500 to-flame-300 transition-all duration-700"
            style={{ width: `${percentOfMillion(count ?? 0)}%` }}
          />
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] uppercase tracking-widest text-ink-500">
          <span>{loading ? "…" : `${percentOfMillion(count ?? 0).toFixed(4)}% of 1M evangelists`}</span>
          <span>1,000,000</span>
        </div>
      </div>

      {/* Already-said state, or the form */}
      {me && !editingYes ? (
        <div className="rounded-2xl border border-flame-300 bg-card p-5 md:p-6">
          <div className="text-xs uppercase tracking-widest text-flame-700">You said yes</div>
          <p className="mt-2 font-serif text-lg text-ink-900">
            <span className="text-flame-700">{me.first_name}</span> · {me.region}
          </p>
          {me.prayer && (
            <p className="mt-2 italic text-ink-700 leading-relaxed border-l-2 border-flame-300 pl-3">
              &ldquo;{me.prayer}&rdquo;
            </p>
          )}
          <p className="mt-3 text-[11px] text-ink-500 italic">
            Recorded on {new Date(me.said_yes_at).toLocaleDateString()}. Welcome to the cloud.
          </p>
          <p className="mt-2 text-xs text-ink-700 leading-relaxed">
            {me.review === "shown"
              ? "It's on the wall for anyone to see."
              : me.review === "waiting"
                ? "It's counted. A moderator will read it before it goes on the wall, and until then only you and the moderators can see it."
                : "It's counted, but it isn't on the wall. A moderator took it down, or it is being looked at."}
          </p>
          {user && (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setFirstName(me.first_name);
                  setRegion(me.region);
                  setPrayer(me.prayer ?? "");
                  setEditingYes(true);
                }}
              >
                Change it
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => void takeDown(true)}>
                Take it down, keep the count
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => void takeDown(false)}>
                Delete it
              </button>
            </div>
          )}
          {error && <p role="alert" className="mt-3 text-xs text-amber-700 italic">{error}</p>}

          <div className="mt-4">
            <Link
              href="/sending/begin"
              className="inline-flex items-center rounded-full bg-flame-600 text-ink-50 px-4 py-2 text-xs hover:bg-flame-700"
            >
              Walk your first week →
            </Link>
          </div>

          {/* Souls editor */}
          <div className="mt-5 pt-4 border-t border-ink-100">
            <div className="text-xs uppercase tracking-widest text-flame-700">
              Souls you are walking with
            </div>
            {!editingSouls ? (
              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <span className="font-serif text-3xl text-ink-900 tabular-nums">
                    {me.souls_walking_with}
                  </span>
                  <span className="ml-2 text-sm text-ink-600">
                    {me.souls_walking_with === 1 ? "soul" : "souls"} you are praying for, studying with, or witnessing to.
                  </span>
                </div>
                <button
                  onClick={() => {
                    setSoulsDraft(String(me.souls_walking_with));
                    setEditingSouls(true);
                  }}
                  className="rounded-full border border-ink-300 bg-card px-3 py-1 text-xs text-ink-700 hover:border-flame-500 hover:text-flame-700"
                >
                  Update
                </button>
              </div>
            ) : (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={soulsDraft}
                    onChange={(e) => setSoulsDraft(e.target.value)}
                    className="w-24 rounded-xl border border-ink-200 bg-card-subtle px-3 py-2 text-sm text-ink-900 focus:outline-none focus:border-flame-500"
                  />
                  <span className="text-sm text-ink-600">souls walking with you</span>
                </label>
                <button
                  onClick={saveSouls}
                  disabled={savingSouls}
                  className="rounded-full bg-flame-600 text-ink-50 px-3 py-1.5 text-xs hover:bg-flame-700 disabled:opacity-60"
                >
                  {savingSouls ? "Saving…" : "Save"}
                </button>
                <button
                  onClick={() => setEditingSouls(false)}
                  className="rounded-full border border-ink-300 bg-card px-3 py-1.5 text-xs text-ink-600 hover:border-ink-900"
                >
                  Cancel
                </button>
              </div>
            )}
            <p className="mt-2 text-[11px] text-ink-500 italic leading-relaxed">
              These are people you are praying for or walking with toward Jesus, not people you have
              &ldquo;won&rdquo; or &ldquo;converted.&rdquo; It is the Lord who saves; our part is to walk with them. Update the number
              as the Spirit grows the harvest in front of you.
            </p>
          </div>
        </div>
      ) : counted ? (
        <div className="rounded-2xl border border-flame-300 bg-card p-5 md:p-6" role="status">
          <div className="text-xs uppercase tracking-widest text-flame-700">You said yes</div>
          <p className="mt-2 font-serif text-lg text-ink-900">Your yes is counted, and nothing about you was kept.</p>
          <p className="mt-2 text-sm text-ink-700 leading-relaxed">
            There is no name, country or prayer to find, here or on this device. When you leave this page it won&apos;t
            remember that you said yes, so there&apos;s no need to say it again.
          </p>
          <div className="mt-4">
            <Link href="/sending/begin" className="btn btn-primary btn-sm">
              Walk your first week →
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="rounded-2xl border border-ink-200 bg-card p-5 md:p-6">
          <div className="text-xs uppercase tracking-widest text-flame-700">
            {editingYes ? "Change your yes" : "Say yes and add your amen to the cloud"}
          </div>
          <p className="mt-2 text-sm text-ink-700 leading-relaxed">
            This is a covenant rather than a sign-up. You are saying: <em>I am willing to be sent.</em>
          </p>
          {!editingYes && (
            <label className="mt-4 flex items-start gap-3 text-sm text-ink-700 leading-relaxed">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => {
                  setIsPublic(e.target.checked);
                  if (!e.target.checked) {
                    setFirstName("");
                    setRegion("");
                    setPrayer("");
                  }
                }}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--flame-600))]"
              />
              <span>
                Show my first name and country on the public wall. Untick this if you live somewhere it is dangerous to
                follow Jesus: your yes still counts, and we keep only the count.
              </span>
            </label>
          )}
          {(isPublic || editingYes) && (
          <>
          <div className="mt-4 grid sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] uppercase tracking-widest text-ink-500">First name</span>
              <input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                maxLength={32}
                placeholder="Mary"
                required
                className="mt-1 w-full rounded-xl border border-ink-200 bg-card-subtle px-3 py-2 text-sm text-ink-900 focus:outline-none focus:border-flame-500"
              />
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-widest text-ink-500">Country / region</span>
              <input
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                maxLength={64}
                placeholder="Kenya"
                required
                className="mt-1 w-full rounded-xl border border-ink-200 bg-card-subtle px-3 py-2 text-sm text-ink-900 focus:outline-none focus:border-flame-500"
              />
            </label>
          </div>
          <label className="block mt-3">
            <span className="text-[11px] uppercase tracking-widest text-ink-500">
              Your prayer or sentence{" "}
              <span className="lowercase tracking-normal text-ink-400">(optional, up to 280 characters)</span>
            </span>
            <textarea
              value={prayer}
              onChange={(e) => setPrayer(e.target.value)}
              maxLength={280}
              rows={2}
              placeholder="Lord, send me. Make me brave with Your name."
              className="mt-1 w-full rounded-xl border border-ink-200 bg-card-subtle px-3 py-2 text-sm text-ink-900 leading-relaxed focus:outline-none focus:border-flame-500"
            />
            <div className="mt-1 text-[10px] text-ink-400 text-right">{prayer.length}/280</div>
          </label>
          <CareNote text={prayer} onlyWhenNoticed className="mt-3" />
          <p className="mt-3 text-xs text-ink-600 leading-relaxed">
            Anyone in the world can read the wall. Please don&apos;t add a surname, a town or a church. A moderator reads each
            entry before it shows, and you can change it or take it down later.
          </p>
          </>
          )}
          {error && (
            <p role="alert" className="mt-3 text-xs text-amber-700 italic">{error}</p>
          )}
          {isPublic && !user ? (
            <p className="mt-4 text-sm text-ink-700 leading-relaxed">
              To be shown on the wall, please{" "}
              <Link href="/account" className="link-underline text-flame-700">
                sign in or make an account
              </Link>{" "}
              first, so that only you can change your entry or take it down. It takes a made-up name and a passphrase, with no
              email address. To be counted without one, untick the box above.
            </p>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center rounded-full bg-flame-600 text-ink-50 px-5 py-2.5 text-sm hover:bg-flame-700 disabled:opacity-60"
              >
                {submitting ? "Recording…" : editingYes ? "Save" : "Say my yes →"}
              </button>
              {editingYes && (
                <button type="button" onClick={() => setEditingYes(false)} className="btn btn-ghost btn-sm">
                  Cancel
                </button>
              )}
            </div>
          )}
          <p className="mt-3 text-xs text-ink-500 leading-relaxed">
            {isPublic || editingYes
              ? "We don't ask for your last name or email."
              : "Only the number goes up. We don't keep a name, a country, a prayer, a time or an account, and nothing is saved on this device."}
          </p>
        </form>
      )}

      {/* The Wall of Yeses — every yes shown as a card, with prayer lift */}
      {(() => {
        if (cloud.length === 0) {
          return (
            <div className="mt-8">
              <div className="text-xs uppercase tracking-widest text-flame-700">
                The Wall of Yeses
              </div>
              <p className="mt-3 text-sm text-ink-600 italic">
                The cloud is just beginning to gather, so you could be among the first to say yes.
              </p>
            </div>
          );
        }
        const newWeek = cloud.filter((y) => daysSince(y.said_yes_at) <= 7);
        const older = cloud.filter((y) => daysSince(y.said_yes_at) > 7);
        const olderShown = showAll ? older : older.slice(0, Math.max(0, 24 - newWeek.length));
        return (
          <>
            {newWeek.length > 0 && (
              <div className="mt-8">
                <div className="flex items-baseline justify-between gap-3 mb-3">
                  <div>
                    <div className="text-xs uppercase tracking-widest text-flame-700">
                      Just said yes this week · lift them up
                    </div>
                    <p className="mt-1 text-sm text-ink-700 italic max-w-2xl">
                      These are the new evangelists, some who have only just stepped out and some still finding their feet.
                      Pray for one of them now, even if you do not know their face.
                    </p>
                  </div>
                  <span className="text-[10px] uppercase tracking-widest text-flame-700">
                    {newWeek.length} this week
                  </span>
                </div>
                <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {newWeek.map((y) => (
                    <YesCard
                      key={y.id}
                      y={y}
                      prayed={prayedSet.has(y.id)}
                      pending={prayingId === y.id}
                      onPray={() => liftUp(y)}
                      onGone={() => setCloud((list) => list.filter((x) => x.id !== y.id))}
                      isFresh
                    />
                  ))}
                </ul>
              </div>
            )}

            {older.length > 0 && (
              <div className="mt-8">
                <div className="flex items-baseline justify-between gap-3 mb-3">
                  <div className="text-xs uppercase tracking-widest text-flame-700">
                    The Wall of Yeses · the cloud
                  </div>
                  <span className="text-[10px] uppercase tracking-widest text-ink-500">
                    {older.length} {older.length === 1 ? "voice" : "voices"}
                  </span>
                </div>
                <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {olderShown.map((y) => (
                    <YesCard
                      key={y.id}
                      y={y}
                      prayed={prayedSet.has(y.id)}
                      pending={prayingId === y.id}
                      onPray={() => liftUp(y)}
                      onGone={() => setCloud((list) => list.filter((x) => x.id !== y.id))}
                    />
                  ))}
                </ul>
                {!showAll && older.length > olderShown.length && (
                  <div className="mt-4 text-center">
                    <button
                      onClick={() => setShowAll(true)}
                      className="rounded-full border border-ink-300 bg-card px-4 py-2 text-sm text-ink-700 hover:border-flame-500 hover:text-flame-700"
                    >
                      Show all {older.length} →
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        );
      })()}

      <p className="mt-8 text-[11px] text-ink-500 italic leading-relaxed">
        Privacy: the wall shows a first name, a country and a prayer, for people who chose to be shown. The
        &ldquo;lifted up in prayer&rdquo; count is only a number, and we don&apos;t record who prayed. It is there to
        encourage the believer, not to tally votes.
      </p>
    </section>
  );
}

/* ───────────── One yes — the wall card ───────────── */

function YesCard({
  y,
  prayed,
  pending,
  onPray,
  onGone,
  isFresh,
}: {
  y: SendingYes;
  prayed: boolean;
  pending: boolean;
  onPray: () => void;
  onGone: () => void;
  isFresh?: boolean;
}) {
  const days = daysSince(y.said_yes_at);
  const ago =
    days === 0 ? "today"
    : days === 1 ? "yesterday"
    : days < 7 ? `${days} days ago`
    : days < 30 ? `${Math.floor(days / 7)} weeks ago`
    : days < 365 ? `${Math.floor(days / 30)} months ago`
    : `${Math.floor(days / 365)} years ago`;
  return (
    <li
      className={`rounded-2xl border bg-card p-4 flex flex-col transition-all ${
        isFresh
          ? "border-flame-400/70 bg-gradient-to-br from-flame-50/70 to-card"
          : "border-ink-200 hover:border-flame-400/50"
      }`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <div className="min-w-0">
          <div className="font-serif text-lg text-ink-900 truncate">{y.first_name}</div>
          <div className="text-xs text-ink-500 truncate">{y.region}</div>
        </div>
        {isFresh && (
          <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-flame-600 text-ink-50 px-2 py-0.5 text-[9px] uppercase tracking-widest">
            <span className="h-1 w-1 rounded-full bg-ink-50 animate-pulse" />
            New
          </span>
        )}
      </div>
      {y.prayer && (
        <p className="mt-2 text-sm text-ink-700 italic leading-relaxed border-l-2 border-flame-300 pl-3 line-clamp-3">
          &ldquo;{y.prayer}&rdquo;
        </p>
      )}
      <div className="mt-2 -ml-2">
        <PostMenu kind="yes" id={y.id} onGone={onGone} />
      </div>
      <div className="mt-1 pt-3 border-t border-ink-100 flex items-center justify-between gap-2">
        <div className="text-[10px] uppercase tracking-widest text-ink-500">
          said yes {ago}
          {y.prayed_for_count > 0 && (
            <> · lifted up {y.prayed_for_count}{y.prayed_for_count === 1 ? "" : "×"}</>
          )}
        </div>
        {prayed ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-1 text-[10px] uppercase tracking-widest">
            ✓ prayed
          </span>
        ) : (
          <button
            onClick={onPray}
            disabled={pending}
            className="inline-flex items-center gap-1 rounded-full bg-flame-600 hover:bg-flame-700 text-ink-50 px-3 py-1 text-[11px] disabled:opacity-60"
            aria-label={`Lift up ${y.first_name} in prayer`}
          >
            {pending ? "…" : "Lift up in prayer"}
          </button>
        )}
      </div>
    </li>
  );
}
