"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth";
import {
  PROFILE_CHANGE_EVENT,
  loadProfile,
  saveProfile,
  type Profile,
} from "@/lib/profile";
import { mergeProfiles, readCloudProfile, schedulePush } from "@/lib/cloud-sync";

/**
 * Invisible bridge mounted at the root.
 * - On sign-in: pulls the user's cloud profile, merges with local, saves locally.
 * - On any local profile change while signed in: debounced push to cloud.
 * - When signed out / not configured: does nothing.
 *
 * Local changes are pushed only once this device has merged the cloud copy
 * (or found there isn't one). If the pull fails, the cloud copy is left
 * alone, so a new or emptied device can never overwrite it, and the pull is
 * tried again the next time the session refreshes.
 */
export function ProfileSyncBridge() {
  const { user, configured, ready } = useAuth();
  const lastUserId = useRef<string | null>(null);
  const syncedFor = useRef<string | null>(null);

  // Pull on sign-in
  useEffect(() => {
    if (!configured || !ready) return;
    if (!user) {
      lastUserId.current = null;
      syncedFor.current = null;
      return;
    }
    if (lastUserId.current === user.id) return;
    const userId = user.id;
    lastUserId.current = userId;

    (async () => {
      try {
        const res = await readCloudProfile();
        // Signed out or switched account while the pull was in flight.
        if (lastUserId.current !== userId) return;
        if (!res.ok) {
          lastUserId.current = null;
          return;
        }
        syncedFor.current = userId;
        const local = loadProfile();
        if (!res.cloud) {
          // No cloud row yet: push the current local profile to seed it.
          schedulePush(local, 100);
          return;
        }
        // Saving fires PROFILE_CHANGE_EVENT, which pushes the merged profile.
        saveProfile(mergeProfiles(local, res.cloud.profile));
      } catch {
        // ignore; the /account page shows sync status
      }
    })();
  }, [configured, ready, user]);

  // Push on local changes
  useEffect(() => {
    if (!configured || !user) return;
    const userId = user.id;
    const handler = (e: Event) => {
      if (syncedFor.current !== userId) return;
      const detail = (e as CustomEvent<Profile>).detail;
      if (detail) schedulePush(detail);
    };
    window.addEventListener(PROFILE_CHANGE_EVENT, handler);
    return () => window.removeEventListener(PROFILE_CHANGE_EVENT, handler);
  }, [configured, user]);

  return null;
}
