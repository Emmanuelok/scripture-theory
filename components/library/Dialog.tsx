"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { lockScroll } from "@/lib/shell";
import { CloseIcon } from "@/components/library/icons";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Dialog — the one modal used across the Library and Together rooms.
 *
 * It is mounted in a portal on <body> (so no transformed ancestor can trap its
 * fixed positioning), locks page scroll, keeps Tab inside the panel, closes on
 * Esc or a click on the backdrop, and hands focus back to whatever opened it.
 * On a phone it rises from the bottom edge like a sheet; from `sm` up it sits
 * in the middle of the screen.
 */
export default function Dialog({
  onClose,
  label,
  labelledBy,
  size = "md",
  children,
  className = "",
  closeLabel = "Close",
}: {
  onClose: () => void;
  /** Accessible name. Use `labelledBy` instead when the dialog has a visible heading. */
  label?: string;
  labelledBy?: string;
  size?: "sm" | "md" | "lg" | "xl";
  children: ReactNode;
  className?: string;
  closeLabel?: string;
}) {
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  // Kept in a ref so a parent re-render doesn't tear down the focus trap.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    const panel = panelRef.current;
    const opener = document.activeElement as HTMLElement | null;
    const unlock = lockScroll();

    // Land on the element the dialog marks, else on the panel itself, so a
    // screen reader starts at the heading rather than at the close button.
    const first = panel?.querySelector<HTMLElement>("[data-autofocus]") ?? panel;
    first?.focus({ preventScroll: true });

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (items.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      const cur = document.activeElement;
      if (e.shiftKey && (cur === firstEl || cur === panel)) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && cur === lastEl) {
        e.preventDefault();
        firstEl.focus();
      } else if (!panel.contains(cur)) {
        e.preventDefault();
        firstEl.focus();
      }
    }

    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      unlock();
      if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    };
  }, [mounted]);

  if (!mounted) return null;

  const width = { sm: "sm:max-w-md", md: "sm:max-w-lg", lg: "sm:max-w-2xl", xl: "sm:max-w-4xl" }[size];

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      <div
        aria-hidden
        className="absolute inset-0 animate-fade-in bg-black/60 backdrop-blur-sm"
        onClick={() => onCloseRef.current()}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={labelledBy ? undefined : label}
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={`relative flex max-h-[92dvh] w-full animate-sheet-up flex-col overflow-hidden rounded-t-[1.75rem] border border-ink-200 bg-card shadow-2xl outline-none motion-reduce:animate-none sm:rounded-[1.75rem] ${width} ${className}`}
      >
        <button
          type="button"
          onClick={() => onCloseRef.current()}
          aria-label={closeLabel}
          className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-card/80 text-ink-500 backdrop-blur transition-colors hover:bg-ink-100 hover:text-ink-900"
        >
          <CloseIcon size={18} />
        </button>
        <div className="overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
