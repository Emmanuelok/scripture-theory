"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { PROFILE_CHANGE_EVENT, isSyncWriting } from "@/lib/profile";
import { SLOT_CHANGE_EVENT } from "@/lib/slots";
import { SYNC_PREFS_EVENT, cancelScheduledSync, isSyncOn, lastSync, scheduleSync, syncNow } from "@/lib/cloud-sync";

/**
 * Invisible bridge mounted at the root. It does nothing unless the person
 * is signed in AND has turned sync on at /account (it is off by default).
 * While sync is on it brings this device and the account together when the
 * app opens, a moment after each change, and when the person comes back to
 * the tab. The merging itself is in lib/cloud-sync.ts.
 */
export function ProfileSyncBridge() {
  const { user, configured, ready } = useAuth();
  const userId = user?.id ?? null;
  // Re-read the switch when it changes here, in another tab, or when the
  // person on this device changes (slots).
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    const slotChanged = () => {
      cancelScheduledSync();
      bump();
    };
    window.addEventListener(SYNC_PREFS_EVENT, bump);
    window.addEventListener(SLOT_CHANGE_EVENT, slotChanged);
    window.addEventListener("storage", bump);
    return () => {
      window.removeEventListener(SYNC_PREFS_EVENT, bump);
      window.removeEventListener(SLOT_CHANGE_EVENT, slotChanged);
      window.removeEventListener("storage", bump);
    };
  }, []);

  const on = configured && ready && isSyncOn(userId);

  useEffect(() => {
    if (!on || !userId) {
      cancelScheduledSync();
      return;
    }
    // Covers opening the app, turning sync on, and changing what is carried.
    scheduleSync(userId, 100);
  }, [on, userId, version]);

  useEffect(() => {
    if (!on || !userId) return;
    const changed = () => {
      if (!isSyncWriting() && isSyncOn(userId)) scheduleSync(userId);
    };
    const back = () => {
      if (document.visibilityState !== "visible" || !isSyncOn(userId)) return;
      const last = lastSync();
      if (!last || !last.ok || Date.now() - Date.parse(last.at) > 30_000) void syncNow(userId);
    };
    window.addEventListener(PROFILE_CHANGE_EVENT, changed);
    window.addEventListener("online", back);
    document.addEventListener("visibilitychange", back);
    return () => {
      window.removeEventListener(PROFILE_CHANGE_EVENT, changed);
      window.removeEventListener("online", back);
      document.removeEventListener("visibilitychange", back);
    };
  }, [on, userId]);

  return null;
}
