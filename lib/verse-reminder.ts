"use client";

import { notifyState, requestNotify, showNotice, type NotifyState } from "@/lib/daily-reminder";

/* ──────────────────────────────────────────────────────────────────
   The verse of the day, sent as a notification — opt-in, off by default.

   Two ways it arrives, best first:
     • Installed app on Chrome, Edge or Android: the service worker asks
       the browser to wake it about once a day (Periodic Background
       Sync), fetches /api/verse-of-the-day and shows it, even when
       Scripture Theory is closed. The browser chooses the hour.
     • Everywhere else: it shows the first time you open the site on a
       new day.

   Either way it is shown once per verse. The "already shown" date lives
   in Cache Storage so the page and the service worker share it (the
   worker cannot read localStorage). The opt-in itself stays on this
   device; nothing is sent to a server.
────────────────────────────────────────────────────────────────── */

const PREF_KEY = "scripture-theory-verse-notify";
const META_CACHE = "st-meta";
const LAST_SHOWN_URL = "/__st/verse-last-shown";
export const VERSE_SYNC_TAG = "st-verse-of-the-day";
const DAY_MS = 24 * 60 * 60 * 1000;

export type VerseOfTheDayPayload = {
  date: string;
  id: string;
  ref: string;
  text: string;
  translation: string;
  url: string;
};

export type VerseNotifyStatus = {
  on: boolean;
  permission: NotifyState;
  /** True when the browser will wake the app for it while closed. */
  background: boolean;
};

type PeriodicSyncManager = {
  register(tag: string, options?: { minInterval: number }): Promise<void>;
  unregister(tag: string): Promise<void>;
  getTags(): Promise<string[]>;
};

function prefOn(): boolean {
  try {
    return window.localStorage.getItem(PREF_KEY) === "1";
  } catch {
    return false;
  }
}

function setPref(on: boolean) {
  try {
    if (on) window.localStorage.setItem(PREF_KEY, "1");
    else window.localStorage.removeItem(PREF_KEY);
  } catch {}
}

async function registration(): Promise<ServiceWorkerRegistration | undefined> {
  if (!("serviceWorker" in navigator)) return undefined;
  try {
    return await navigator.serviceWorker.getRegistration();
  } catch {
    return undefined;
  }
}

function periodicSync(reg: ServiceWorkerRegistration | undefined): PeriodicSyncManager | undefined {
  return (reg as (ServiceWorkerRegistration & { periodicSync?: PeriodicSyncManager }) | undefined)?.periodicSync;
}

async function backgroundRegistered(): Promise<boolean> {
  const ps = periodicSync(await registration());
  if (!ps) return false;
  try {
    return (await ps.getTags()).includes(VERSE_SYNC_TAG);
  } catch {
    return false;
  }
}

/** Ask the browser to wake the worker about once a day. Only installed apps on Chromium are allowed. */
async function registerBackground(): Promise<boolean> {
  const ps = periodicSync(await registration());
  if (!ps) return false;
  try {
    const status = await navigator.permissions.query({ name: "periodic-background-sync" as PermissionName });
    if (status.state !== "granted") return false;
    await ps.register(VERSE_SYNC_TAG, { minInterval: DAY_MS / 2 });
    return true;
  } catch {
    return false;
  }
}

async function unregisterBackground() {
  const ps = periodicSync(await registration());
  try {
    await ps?.unregister(VERSE_SYNC_TAG);
  } catch {}
}

export async function verseNotifyStatus(): Promise<VerseNotifyStatus> {
  if (typeof window === "undefined") return { on: false, permission: "unsupported", background: false };
  const permission = notifyState();
  const on = prefOn() && permission === "granted";
  return { on, permission, background: on && (await backgroundRegistered()) };
}

export async function enableVerseNotify(): Promise<VerseNotifyStatus> {
  const permission = await requestNotify();
  if (permission !== "granted") return { on: false, permission, background: false };
  setPref(true);
  const background = await registerBackground();
  // Today's verse straight away, so it is plain what will arrive.
  await maybeShowVerseNotification({ force: true });
  return { on: true, permission, background };
}

export async function disableVerseNotify(): Promise<VerseNotifyStatus> {
  setPref(false);
  await unregisterBackground();
  return { on: false, permission: notifyState(), background: false };
}

async function lastShown(): Promise<string | null> {
  try {
    const hit = await (await caches.open(META_CACHE)).match(LAST_SHOWN_URL);
    return hit ? await hit.text() : null;
  } catch {
    return null;
  }
}

async function markShown(date: string) {
  try {
    await (await caches.open(META_CACHE)).put(LAST_SHOWN_URL, new Response(date));
  } catch {}
}

/**
 * Show today's verse if the reader asked for it and it hasn't been shown
 * yet. Safe to call on every page load.
 */
export async function maybeShowVerseNotification({ force = false } = {}): Promise<boolean> {
  if (typeof window === "undefined" || !prefOn() || notifyState() !== "granted") return false;
  // The verse turns over at midnight UTC: skip the request when today's is already out.
  if (!force && (await lastShown()) === new Date().toISOString().slice(0, 10)) return false;
  let v: VerseOfTheDayPayload;
  try {
    const res = await fetch("/api/verse-of-the-day", { cache: "no-store" });
    if (!res.ok) return false;
    v = await res.json();
  } catch {
    return false; // offline — try again on the next visit
  }
  if (!force && (await lastShown()) === v.date) return false;
  const shown = await showNotice(`Verse of the day · ${v.ref}`, {
    body: v.text,
    tag: VERSE_SYNC_TAG,
    url: v.url,
  });
  if (shown) await markShown(v.date);
  return shown;
}
