"use client";

/* ──────────────────────────────────────────────────────────────────
   Shell events — a tiny bus so any component can open the command
   palette, the mobile menu sheet or the shortcuts dialog without
   prop-drilling through the layout.
────────────────────────────────────────────────────────────────── */

export const OPEN_PALETTE = "scripture-theory:open-palette";
export const OPEN_MENU = "scripture-theory:open-menu";
export const CLOSE_MENU = "scripture-theory:close-menu";
export const MENU_CLOSED = "scripture-theory:menu-closed";
export const OPEN_SHORTCUTS = "scripture-theory:open-shortcuts";
export const TOAST = "scripture-theory:toast";

export function openPalette(query?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_PALETTE, { detail: { query } }));
}

export function openMenu(section?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_MENU, { detail: { section } }));
}

export function closeMenu() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CLOSE_MENU));
}

export function openShortcuts() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_SHORTCUTS));
}

/** A brief confirmation at the foot of the screen ("Saved", "Link copied"). */
export function toast(message: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(TOAST, { detail: { message } }));
}

/* Theme — shared by the header toggle, the palette and the footer control. */

export type ThemeChoice = "light" | "dark" | "system";
export const THEME_STORAGE = "scripture-theory-theme";
export const THEME_EVENT = "scripture-theory:theme-change";

export function readTheme(): ThemeChoice {
  if (typeof window === "undefined") return "system";
  try {
    return (window.localStorage.getItem(THEME_STORAGE) as ThemeChoice | null) ?? "system";
  } catch {
    return "system";
  }
}

export function resolveTheme(choice: ThemeChoice): "light" | "dark" {
  if (choice !== "system") return choice;
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function setTheme(choice: ThemeChoice) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_STORAGE, choice);
  } catch {}
  document.documentElement.setAttribute("data-theme", resolveTheme(choice));
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { choice } }));
}

/** True when the platform's modifier key is ⌘ (Apple) rather than Ctrl. */
export function isApple(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");
}

/** Lock page scroll while an overlay is open. Returns the unlock function. */
export function lockScroll(): () => void {
  if (typeof document === "undefined") return () => {};
  const body = document.body;
  const prev = body.style.overflow;
  const prevPad = body.style.paddingRight;
  const gap = window.innerWidth - document.documentElement.clientWidth;
  body.style.overflow = "hidden";
  if (gap > 0) body.style.paddingRight = `${gap}px`;
  return () => {
    body.style.overflow = prev;
    body.style.paddingRight = prevPad;
  };
}
