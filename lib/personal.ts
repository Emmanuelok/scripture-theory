"use client";

/* ──────────────────────────────────────────────────────────────────
   The personal context engine.

   Synthesizes everything the believer has kept on this device into
   one quiet, human summary — name, days walking, the people they
   carry, the nations they've prayed for, today's milestone if today
   IS one, and a verse chosen for where they are.

   Covenant constraints honoured:
     • Pure functions over the on-device Profile. Nothing fetched,
       nothing sent, nothing inferred beyond what the believer
       chose to record. No AI — the "verse for you" is a curated
       editorial table keyed by stage/need, rotated by day.
────────────────────────────────────────────────────────────────── */

import type { Profile, DiscipleStage, DailyNeed } from "@/lib/profile";
import { dayOfYearUTC, localDayKey } from "@/lib/date-helpers";
import quotations from "@/data/quotes/lib-personal.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export type Milestone = {
  id: string;
  title: string;
  sub: string;
};

export type PersonalVerse = { ref: string; text: string };

export type PersonalContext = {
  firstName: string | null;
  /** Whole days since profile.startedAt; null when unknown. */
  daysWalking: number | null;
  /** People currently carried in active prayer. */
  carryingCount: number;
  /** People moved to "rejoicing in" — the Lord met them. */
  rejoicingCount: number;
  /** Distinct days a nation was prayed for. */
  nationDays: number;
  /** True if the believer prayed for a nation today. */
  prayedNationToday: boolean;
  /** A milestone if (and only if) today is one. */
  milestone: Milestone | null;
  /** One human line that tells their story back to them. */
  storyLine: string | null;
  verse: PersonalVerse;
};

/* Curated verses per stage/need, from the BSB. */
const STAGE_VERSES: Record<DiscipleStage, PersonalVerse[]> = {
  seeker: [
    { ref: "Jeremiah 29:13", text: bible("Jeremiah 29:13") },
    { ref: "John 6:37", text: bible("John 6:37 | ^the one … drive away") },
    { ref: "Acts 17:27", text: bible("Acts 17:27 | ^though He … one of us") },
  ],
  new: [
    { ref: "2 Corinthians 5:17", text: bible("2 Corinthians 5:17") },
    { ref: "1 Peter 2:2", text: bible("1 Peter 2:2") },
    { ref: "Philippians 1:6", text: bible("Philippians 1:6 | ^He who … Christ Jesus") },
  ],
  growing: [
    { ref: "Colossians 2:6-7", text: bible("Colossians 2:6-7 | Therefore, just … were taught") },
    { ref: "Psalm 1:3", text: bible("Psalm 1:3 | He is like … in season") },
    { ref: "Hosea 6:3", text: bible("Hosea 6:3 | ^let us press … know the LORD") },
  ],
  leader: [
    { ref: "2 Timothy 2:2", text: bible("2 Timothy 2:2 | And the … many witnesses || entrust these … as well") },
    { ref: "1 Peter 5:2-3", text: bible("1 Peter 5:2-3 | Be shepherds … among you || not lording … the flock") },
    { ref: "Galatians 6:9", text: bible("Galatians 6:9") },
  ],
  pastor: [
    { ref: "Isaiah 40:11", text: bible("Isaiah 40:11 | He tends … His heart") },
    { ref: "Acts 20:28", text: bible("Acts 20:28 | Keep watch … you overseers") },
    { ref: "John 21:17", text: bible("John 21:17 | Feed My sheep") },
  ],
};

const NEED_VERSES: Partial<Record<DailyNeed, PersonalVerse[]>> = {
  meet: [
    { ref: "Revelation 3:20", text: bible("Revelation 3:20 | Behold, I … with him") },
  ],
  pray: [
    { ref: "Psalm 65:2", text: bible("Psalm 65:2") },
  ],
  belong: [
    { ref: "Psalm 68:6", text: bible("Psalm 68:6 | God settles … in families") },
  ],
};

const FALLBACK_VERSES: PersonalVerse[] = [
  { ref: "Lamentations 3:22-23", text: bible("Lamentations 3:22-23 | ^His mercies … Your faithfulness") },
  { ref: "Psalm 23:1", text: bible("Psalm 23:1") },
  { ref: "John 15:9", text: bible("John 15:9") },
];

/** Deterministic per-day pick from the believer's stage/need pools. */
export function verseFor(profile: Profile, now: Date): PersonalVerse {
  const pool: PersonalVerse[] = [
    ...(profile.stage ? STAGE_VERSES[profile.stage] : []),
    ...((profile.need && NEED_VERSES[profile.need]) || []),
  ];
  const list = pool.length > 0 ? pool : FALLBACK_VERSES;
  return list[dayOfYearUTC(now) % list.length];
}

/** Days walking — milestone table. Only fires on the exact day. */
const DAY_MILESTONES: Record<number, { title: string; sub: string }> = {
  7: { title: "One week walking with us.", sub: "That's seven days, and a habit is taking shape. Keep it small and keep it daily." },
  30: { title: "Thirty days walking with us.", sub: "You've kept coming back for a month, and the Lord honours unseen faithfulness (Matthew 6:6)." },
  40: { title: "Forty days walking with us.", sub: "Forty days is a biblical season, the number of the wilderness, and you've walked through one." },
  100: { title: "A hundred days walking with us.", sub: "Most resolutions die in February, but grace doesn't, and you're still here." },
  365: { title: "One year walking with us.", sub: "You've been through every season, and He was faithful in all of them (Lamentations 3:23)." },
  1000: { title: "A thousand days walking with us.", sub: "Better is one day in His courts than a thousand elsewhere, and you have brought Him a thousand (Psalm 84:10)." },
};

function wholeDaysSince(iso: string | undefined, now: Date): number | null {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return null;
  return Math.max(0, Math.floor((now.getTime() - t) / 86_400_000));
}

export function getPersonalContext(profile: Profile, now: Date): PersonalContext {
  const firstName = profile.name?.trim().split(/\s+/)[0] || null;
  const daysWalking = wholeDaysSince(profile.startedAt, now);

  const praying = profile.prayingFor ?? [];
  const carryingCount = praying.filter((p) => p.status !== "rejoicing-in").length;
  const rejoicingCount = praying.filter((p) => p.status === "rejoicing-in").length;

  const nationRecords = profile.nationsPrayed ?? [];
  const nationDays = new Set(nationRecords.map((r) => r.date)).size;
  const today = localDayKey(now);
  const prayedNationToday = nationRecords.some((r) => r.date === today);

  // Milestone — exact-day only, never nagging about missed ones
  let milestone: Milestone | null = null;
  if (daysWalking !== null && DAY_MILESTONES[daysWalking]) {
    const m = DAY_MILESTONES[daysWalking];
    milestone = { id: `days-${daysWalking}`, ...m };
  } else if (rejoicingCount > 0) {
    // A "met the Lord" marked today outranks day-count milestones
    const metToday = praying.find(
      (p) => p.status === "rejoicing-in" && p.metJesusAt?.slice(0, 10) === now.toISOString().slice(0, 10),
    );
    if (metToday) {
      milestone = {
        id: `met-${metToday.id}`,
        title: `${metToday.name} met the Lord.`,
        sub: "There is joy in the presence of the angels of God over one sinner who repents (Luke 15:10).",
      };
    }
  }

  // One human line — pick the 2–3 strongest facts, never a wall of stats
  const facts: string[] = [];
  if (daysWalking !== null && daysWalking > 0) facts.push(`day ${daysWalking + 1} of your walk here`);
  if (carryingCount > 0)
    facts.push(carryingCount === 1 ? "one name on your heart" : `${carryingCount} names on your heart`);
  if (rejoicingCount > 0)
    facts.push(rejoicingCount === 1 ? "one answered with joy" : `${rejoicingCount} answered with joy`);
  if (nationDays > 2) facts.push(`${nationDays} days praying for the nations`);
  const storyLine = facts.length > 0 ? facts.slice(0, 3).join(" · ") : null;

  return {
    firstName,
    daysWalking,
    carryingCount,
    rejoicingCount,
    nationDays,
    prayedNationToday,
    milestone,
    storyLine,
    verse: verseFor(profile, now),
  };
}

export function greetingFor(now: Date, firstName: string | null): string {
  const h = now.getHours();
  const base = h < 5 ? "Peace to you" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  return firstName ? `${base}, ${firstName}.` : `${base}.`;
}
