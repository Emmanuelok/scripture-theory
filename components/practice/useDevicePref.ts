"use client";

import { useCallback, useSyncExternalStore } from "react";

/* A small choice remembered on this device only — the last filter used,
   a preferred tab. Plain localStorage, never synced. Reads as `fallback`
   on the server and wherever storage is unavailable. */

const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function useDevicePref<T extends string>(
  key: string,
  fallback: T,
  allowed?: readonly T[],
): [T, (value: T) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  const value = raw !== null && (!allowed || allowed.includes(raw as T)) ? (raw as T) : fallback;

  const set = useCallback(
    (next: T) => {
      try {
        window.localStorage.setItem(key, next);
      } catch {
        /* private mode, storage full — the choice just won't be remembered */
      }
      listeners.forEach((l) => l());
    },
    [key],
  );

  return [value, set];
}

/** The reader's current hour (0–23), or null until it is known in the browser. */
export function useLocalHour(): number | null {
  return useSyncExternalStore(
    subscribeMinute,
    () => new Date().getHours(),
    () => null,
  );
}

function subscribeMinute(onChange: () => void) {
  const id = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(id);
}
