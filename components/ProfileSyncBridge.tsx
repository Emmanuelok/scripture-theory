"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import {
  PROFILE_CHANGE_EVENT,
  loadProfile,
  saveProfile,
  type Profile,
} from "@/lib/profile";
import { SLOT_CHANGE_EVENT } from "@/lib/slots";
import {
  SYNC_PREFS_EVENT,
  cancelScheduledPush,
  isSyncOn,
  mergeProfiles,
  readCloudProfile,
  schedulePush,
} from "@/lib/cloud-sync";

/**
 * Invisible bridge mounted at the root. It does nothing unless the person
 * is signed in AND has turned sync on at /account (it is off by default).
 * - When sync is on: pulls the cloud profile, merges it with the local one,
 *   saves locally, then pushes local profile changes (debounced).
 * - When sync is off, or nobody is signed in: nothing leaves the device.
 *
 * Local changes are pushed only once this device has merged the cloud copy
 * (or found there isn't one). If the pull fails, the cloud copy is left
 * alone, so a new or emptied device can never overwrite it, and the pull is
 * tried again the next time the session or the switch changes.
 */
export function ProfileSyncBridge() {
  const { user, configured, ready } = useAuth();
  const userId = user?.id ?? null;
  // Re-read the switch when it changes here, in another tab, or when the
  // person on this device changes (slots).
  const [prefsVersion, setPrefsVersion] = useState(0);
  const pulledFor = useRef<string | null>(null);
  const syncedFor = useRef<string | null>(null);

  useEffect(() => {
    const bump = () => setPrefsVersion((v) => v + 1);
    // A different person on this device has a different profile: merge
    // again before pushing anything for them.
    const slotChanged = () => {
      pulledFor.current = null;
      syncedFor.current = null;
      cancelScheduledPush();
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

  // Pull and merge when sync becomes active for this account.
  useEffect(() => {
    if (!on || !userId) {
      pulledFor.current = null;
      syncedFor.current = null;
      cancelScheduledPush();
      return;
    }
    if (pulledFor.current === userId) return;
    pulledFor.current = userId;

    (async () => {
      try {
        const res = await readCloudProfile();
        // Signed out, switched account or turned sync off while in flight.
        if (pulledFor.current !== userId || !isSyncOn(userId)) return;
        if (!res.ok) {
          pulledFor.current = null;
          return;
        }
        syncedFor.current = userId;
        const local = loadProfile();
        if (!res.cloud) {
          // No cloud copy yet: push the current local profile to start one.
          schedulePush(local, 100);
          return;
        }
        // Saving fires PROFILE_CHANGE_EVENT, which pushes the merged profile.
        saveProfile(mergeProfiles(local, res.cloud.profile));
      } catch {
        pulledFor.current = null;
      }
    })();
  }, [on, userId, prefsVersion]);

  // Push local changes while sync is on.
  useEffect(() => {
    if (!on || !userId) return;
    const handler = (e: Event) => {
      if (syncedFor.current !== userId || !isSyncOn(userId)) return;
      const detail = (e as CustomEvent<Profile>).detail;
      if (detail) schedulePush(detail);
    };
    window.addEventListener(PROFILE_CHANGE_EVENT, handler);
    return () => window.removeEventListener(PROFILE_CHANGE_EVENT, handler);
  }, [on, userId]);

  return null;
}
