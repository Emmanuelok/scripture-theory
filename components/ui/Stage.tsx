"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { lockScroll } from "@/lib/shell";
import { useAwake } from "@/lib/useAwake";

/**
 * A stage: the whole screen given to one thing, in the dark hall. The page
 * behind is still and hidden from a screen reader; Escape leaves. It hangs
 * from the body, so nothing on the page can lie over it. Open it only after a
 * press or an effect: there is no body to hang from on the server.
 */
export default function Stage({
  label,
  onClose,
  children,
  className = "",
  awake = true,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  awake?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useAwake(awake);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const unlock = lockScroll();
    box.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      // a dialog opened over the stage takes its own keys
      if (box.current && !box.current.contains(document.activeElement) && document.activeElement !== document.body) return;
      if (e.key === "Escape" && !e.defaultPrevented) close.current();
      if (e.key === "Tab" && box.current) {
        const all = [...box.current.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, [tabindex='0']")].filter((x) => !x.hasAttribute("disabled") && x.offsetParent !== null);
        const first = all[0], last = all[all.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlock();
      before?.focus?.({ preventScroll: true });
    };
  }, []);

  if (typeof document === "undefined") return null;
  return createPortal(
    <div ref={box} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} data-theme="dark" className={`stage nave ${className}`}>
      {children}
    </div>,
    document.body,
  );
}
