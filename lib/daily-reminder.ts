"use client";

/* ──────────────────────────────────────────────────────────────────
   Daily rhythm — gentle reminders.

   What this delivers today:
     • An in-app reminder card on /today and the home page, fresh
       per UTC day, dismissible (dismissal scoped to the day).
     • Browser Notification opt-in: once the user grants permission,
       we fire one gentle notification per day the *first time* the
       user opens the site that day. No "wake you up at 7am" — that
       requires a push server (see comment below).

   What this does NOT deliver yet:
     • Cross-device push when the app is closed. That needs a push
       service (FCM / OneSignal / Web Push + a server endpoint). The
       SW is wired with notification capability so adding push later
       is a small change.

   localStorage keys (per-device, never synced):
     scripture-theory-reminder-last-fired  → YYYY-MM-DD of last fire
     scripture-theory-reminder-dismissed-* → per-day dismiss flag
     scripture-theory-reminder-prefs       → { browser: bool, sundayOnly: bool }
────────────────────────────────────────────────────────────────── */

import { localDayKey } from "@/lib/date-helpers";
import quotations from "@/data/quotes/lib-daily-reminder.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

const LAST_FIRED_KEY = "scripture-theory-reminder-last-fired";
const PREFS_KEY = "scripture-theory-reminder-prefs";
const DISMISS_PREFIX = "scripture-theory-reminder-dismissed-";

export type ReminderPrefs = {
  /** Did the user grant browser Notification permission via our opt-in? */
  browser: boolean;
  /** Only fire on Sundays (fellowship), not weekdays. */
  sundayOnly: boolean;
};

const DEFAULT_PREFS: ReminderPrefs = { browser: false, sundayOnly: false };

export function getPrefs(): ReminderPrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    return {
      browser: Boolean(parsed?.browser),
      sundayOnly: Boolean(parsed?.sundayOnly),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function setPrefs(patch: Partial<ReminderPrefs>): ReminderPrefs {
  const next = { ...getPrefs(), ...patch };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    } catch {}
  }
  return next;
}

// This module is wall-clock-local throughout: Sunday detection and the
// liturgical hour band both read local time, so the day key must be local
// too — otherwise a dismissal set near UTC midnight is keyed to a different
// day than the band that produced it, and the card reappears or sticks.
export function todayKey(d: Date = new Date()): string {
  return localDayKey(d);
}

export function isSunday(d: Date = new Date()): boolean {
  return d.getDay() === 0;
}

/* ──────────────────────────────────────────────────────────────────
   Time of day — adapts the reminder to where you are in the day.

   Bands (user's LOCAL time):
     05:00–10:59  morning  → Morning Office, "begin the day"
     11:00–16:59  midday   → Midday Office, pause + persistence
     17:00–20:59  evening  → Evening Office, family altar / sermon notes
     21:00–04:59  night    → Night Office (Compline), Examen, rest

   We deliberately use the user's local time (not UTC) because liturgical
   hours are tied to wall-clock daylight, not a server clock.
────────────────────────────────────────────────────────────────── */

export type LiturgicalHour = "morning" | "midday" | "evening" | "night";

export function currentLiturgicalHour(d: Date = new Date()): LiturgicalHour {
  const h = d.getHours(); // local time on the user's device
  if (h >= 5 && h < 11) return "morning";
  if (h >= 11 && h < 17) return "midday";
  if (h >= 17 && h < 21) return "evening";
  return "night";
}

/** Dismissals are scoped to the (day, hour-band) pair so dismissing the
 *  morning card still lets the midday card appear when the band changes. */
function dismissKey(d: Date): string {
  return `${todayKey(d)}-${currentLiturgicalHour(d)}`;
}

export function wasDismissedToday(d: Date = new Date()): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(DISMISS_PREFIX + dismissKey(d)) === "1";
  } catch {
    return false;
  }
}

export function dismissToday(d: Date = new Date()): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DISMISS_PREFIX + dismissKey(d), "1");
    cleanupOldDismissals();
  } catch {}
}

/** Remove dismissal flags older than 14 days so localStorage doesn't grow. */
function cleanupOldDismissals(): void {
  if (typeof window === "undefined") return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k?.startsWith(DISMISS_PREFIX)) keys.push(k);
    }
    if (keys.length <= 56) return; // 14 days × 4 bands
    const cutoff = new Date();
    cutoff.setUTCDate(cutoff.getUTCDate() - 14);
    const cutoffKey = todayKey(cutoff);
    for (const k of keys) {
      const dayPart = k.slice(DISMISS_PREFIX.length, DISMISS_PREFIX.length + 10);
      if (dayPart && dayPart < cutoffKey) window.localStorage.removeItem(k);
    }
  } catch {}
}

export function getLastFired(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(LAST_FIRED_KEY);
  } catch {
    return null;
  }
}

function setLastFired(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAST_FIRED_KEY, key);
  } catch {}
}

/* ──────────────────────────────────────────────────────────────────
   Pastoral copy — the heart of this module.
────────────────────────────────────────────────────────────────── */

export type ReminderKind =
  | "sunday-morning"
  | "sunday-midday"
  | "sunday-evening"
  | "sunday-night"
  | "weekday-morning"
  | "weekday-midday"
  | "weekday-evening"
  | "weekday-night";

export type ReminderContent = {
  kind: ReminderKind;
  /** Coarser tag for styling — Sunday cards get warmer treatment. */
  shape: "sunday" | "weekday";
  hour: LiturgicalHour;
  eyebrow: string;
  title: string;
  body: string;
  scripture: { ref: string; text: string };
  ctas: { href: string; label: string }[];
};

export function todaysReminder(d: Date = new Date()): ReminderContent {
  const sun = isSunday(d);
  const hour = currentLiturgicalHour(d);
  const shape = sun ? "sunday" : "weekday";
  const kind = `${shape}-${hour}` as ReminderKind;

  // Sunday — fellowship-shaped through the day
  if (sun && hour === "morning") {
    return {
      kind, shape, hour,
      eyebrow: "The Lord's Day · morning",
      title: "Go to church today",
      body:
        "Worship with other believers today. If you cannot go, join a service online or pray with a friend.",
      scripture: {
        ref: "Hebrews 10:24-25",
        text: bible("Hebrews 10:24-25 | And let … meeting together"),
      },
      ctas: [
        { href: "/connect", label: "Find a church near you" },
        { href: "/hours", label: "Morning prayer" },
        { href: "/sabbath", label: "Plan a Sabbath" },
      ],
    };
  }
  if (sun && hour === "midday") {
    return {
      kind, shape, hour,
      eyebrow: "The Lord's Day · midday",
      title: "Pray at midday",
      body:
        "Take a few minutes to think about what you heard this morning.",
      scripture: {
        ref: "Psalm 90:14",
        text: bible("Psalm 90:14"),
      },
      ctas: [
        { href: "/hours", label: "Midday prayer (3 minutes)" },
        { href: "/sermons", label: "Notes from today's sermon" },
      ],
    };
  }
  if (sun && hour === "evening") {
    return {
      kind, shape, hour,
      eyebrow: "The Lord's Day · evening",
      title: "Worship at home tonight",
      body:
        "Read a passage aloud, sing or pray with the people you live with.",
      scripture: {
        ref: "Deuteronomy 6:6-7",
        text: bible("Deuteronomy 6:6-7 | These words … your hearts || And you … the road"),
      },
      ctas: [
        { href: "/family", label: "Family devotions" },
        { href: "/hours", label: "Evening prayer" },
      ],
    };
  }
  if (sun && hour === "night") {
    return {
      kind, shape, hour,
      eyebrow: "The Lord's Day · night",
      title: "Pray before you sleep",
      body:
        "End the day with a short prayer. Tomorrow a new week begins.",
      scripture: {
        ref: "Psalm 4:8",
        text: bible("Psalm 4:8"),
      },
      ctas: [
        { href: "/hours", label: "Night prayer" },
        { href: "/examen", label: "Examen (5 minutes)" },
      ],
    };
  }

  // Weekday — four-practices rhythm through the day
  if (hour === "morning") {
    return {
      kind, shape, hour,
      eyebrow: "This morning",
      title: "Start the day with God",
      body:
        "Read a chapter, think about one verse, write one line in your journal and pray for one person.",
      scripture: {
        ref: "Lamentations 3:22-23",
        text: bible("Lamentations 3:23"),
      },
      ctas: [
        { href: "/hours", label: "Morning prayer (5 minutes)" },
        { href: "/today", label: "Today's chapter" },
        { href: "/secret-place", label: "Open the Secret Place" },
        { href: "/me#names", label: "Pray for your people" },
      ],
    };
  }
  if (hour === "midday") {
    return {
      kind, shape, hour,
      eyebrow: "This afternoon",
      title: "Pray at midday",
      body:
        "Take three minutes for midday prayer, and pray for today's country.",
      scripture: {
        ref: "Psalm 55:17",
        text: bible("Psalm 55:17"),
      },
      ctas: [
        { href: "/hours", label: "Midday prayer (3 minutes)" },
        { href: "/pray/nations", label: "Today's country" },
      ],
    };
  }
  if (hour === "evening") {
    return {
      kind, shape, hour,
      eyebrow: "This evening",
      title: "Pray with your family tonight",
      body:
        "Read a chapter and pray with the people you live with. It takes ten minutes.",
      scripture: {
        ref: "Psalm 141:2",
        text: bible("Psalm 141:2"),
      },
      ctas: [
        { href: "/family", label: "Family devotions" },
        { href: "/hours", label: "Evening prayer" },
        { href: "/me#names", label: "Pray for one person" },
      ],
    };
  }

  // Night
  return {
    kind, shape, hour,
    eyebrow: "Tonight",
    title: "Pray before you sleep",
    body:
      "Take five minutes to thank God for today and ask for His help tomorrow.",
    scripture: {
      ref: "Psalm 4:8",
      text: bible("Psalm 4:8"),
    },
    ctas: [
      { href: "/examen", label: "Examen (5 min) →" },
      { href: "/hours", label: "Night prayer" },
    ],
  };
}

/* ──────────────────────────────────────────────────────────────────
   Browser notifications — best-effort, fires once per day on first visit
────────────────────────────────────────────────────────────────── */

export type NotifyState =
  | "unsupported"
  | "denied"
  | "default" // not yet asked
  | "granted";

export function notifyState(): NotifyState {
  if (typeof window === "undefined") return "unsupported";
  if (!("Notification" in window)) return "unsupported";
  return Notification.permission;
}

export async function requestNotify(): Promise<NotifyState> {
  if (notifyState() === "unsupported") return "unsupported";
  if (Notification.permission === "granted") return "granted";
  try {
    const res = await Notification.requestPermission();
    return res as NotifyState;
  } catch {
    return "denied";
  }
}

/**
 * Fire today's gentle reminder via the Notification API if all of:
 *   • the user has granted permission and our opt-in is true
 *   • we haven't already fired today
 *   • the reminder respects sundayOnly preference
 *
 * Safe to call on every page mount — it's idempotent for the day.
 */
export function maybeFireDailyNotification(d: Date = new Date()): boolean {
  if (typeof window === "undefined") return false;
  const prefs = getPrefs();
  if (!prefs.browser) return false;
  if (notifyState() !== "granted") return false;
  if (prefs.sundayOnly && !isSunday(d)) return false;

  const key = todayKey(d);
  if (getLastFired() === key) return false;

  const reminder = todaysReminder(d);
  setLastFired(key);
  void showNotice(reminder.title, {
    body: reminder.body,
    tag: `scripture-theory-${reminder.kind}-${key}`,
    url: reminder.ctas[0]?.href ?? "/today",
  });
  return true;
}

/**
 * Show a notification. Goes through the service worker when there is one —
 * Android's Chrome refuses `new Notification()` outright — and the worker's
 * notificationclick handler opens `url`. Without a worker (development,
 * or a browser that blocked it) it falls back to the page-level API.
 */
export async function showNotice(
  title: string,
  { body, tag, url }: { body: string; tag: string; url: string },
): Promise<boolean> {
  if (notifyState() !== "granted") return false;
  try {
    const reg = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
    if (reg?.active) {
      await reg.showNotification(title, {
        body,
        tag,
        icon: "/icons/icon-192.png",
        data: { url },
      });
      return true;
    }
  } catch {
    /* fall through to the page-level API */
  }
  try {
    const n = new Notification(title, { body, tag, icon: "/icons/icon-192.png" });
    n.onclick = () => {
      window.focus();
      window.location.href = url;
      n.close();
    };
    return true;
  } catch {
    return false;
  }
}
