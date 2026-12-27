"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { roomFor } from "@/lib/windows";
import { recordRecent } from "@/lib/recents";
import { cleanTitle } from "@/lib/saved";
import { OPEN_SHORTCUTS, TOAST, isApple, lockScroll, openPalette } from "@/lib/shell";

/* ──────────────────────────────────────────────────────────────────
   ShellEffects — the small, global behaviours of the app shell.

     · route-change progress bar
     · scroll-reveal observer (elements with .reveal)
     · "recently opened" tracking
     · go-to keyboard shortcuts (g then t / b / p …) and the ? help sheet
     · toasts
     · back-to-top

   One mounted component, no context, no re-renders of the page tree.
────────────────────────────────────────────────────────────────── */

const GO_TO: Record<string, { href: string; label: string }> = {
  h: { href: "/", label: "Home" },
  t: { href: "/today", label: "Today" },
  b: { href: "/bible", label: "Bible" },
  p: { href: "/pray", label: "Pray" },
  g: { href: "/grow", label: "Grow" },
  l: { href: "/resources", label: "Library" },
  o: { href: "/together", label: "Together" },
  m: { href: "/me", label: "Me" },
  s: { href: "/secret-place", label: "The Secret Place" },
  e: { href: "/explore", label: "Every page" },
};

export default function ShellEffects() {
  const pathname = usePathname() ?? "/";
  const router = useRouter();

  const [progress, setProgress] = useState<"idle" | "loading" | "done">("idle");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [shortcuts, setShortcuts] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [apple, setApple] = useState(false);
  const firstPath = useRef(true);

  /* ── The room's colour follows you ───────────────────────────── */
  useEffect(() => {
    const room = roomFor(pathname);
    if (room) document.documentElement.setAttribute("data-room", room);
    else document.documentElement.removeAttribute("data-room");
  }, [pathname]);

  /* ── Route progress ─────────────────────────────────────────── */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || !href.startsWith("/") || href.startsWith("//")) return;
      if (a.target && a.target !== "_self") return;
      if (a.hasAttribute("download")) return;
      const dest = href.split("#")[0].split("?")[0];
      if (dest === window.location.pathname) return;
      setProgress("loading");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    setProgress("done");
    const t = setTimeout(() => setProgress("idle"), 420);
    return () => clearTimeout(t);
  }, [pathname]);

  // Never leave the bar hanging if a navigation is cancelled.
  useEffect(() => {
    if (progress !== "loading") return;
    const t = setTimeout(() => setProgress("idle"), 12_000);
    return () => clearTimeout(t);
  }, [progress]);

  /* ── Recents ────────────────────────────────────────────────── */
  useEffect(() => {
    // The document title settles a beat after the path changes.
    const t = setTimeout(() => {
      const title = cleanTitle(document.title);
      if (title && !/^(404|not found)/i.test(title)) recordRecent(pathname, title);
    }, 900);
    return () => clearTimeout(t);
  }, [pathname]);

  /* ── Scroll reveal ──────────────────────────────────────────── */
  useEffect(() => {
    const root = document.documentElement;
    if (!("IntersectionObserver" in window)) {
      root.classList.remove("js-reveal");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-in");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    // observe() is a no-op for an element already being watched, and a
    // re-render that rewrites className (dropping .reveal-in) is picked up
    // again by the class-attribute watcher below.
    const scan = () => {
      document.querySelectorAll(".reveal:not(.reveal-in)").forEach((el) => io.observe(el));
    };
    scan();
    let raf = 0;
    const mo = new MutationObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        scan();
      });
    });
    mo.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => {
      io.disconnect();
      mo.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* ── Keyboard: g-then-letter, ?, t for top ──────────────────── */
  useEffect(() => {
    setApple(isApple());
    let armed = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const disarm = () => {
      armed = false;
      if (timer) clearTimeout(timer);
      timer = null;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)))
        return;
      // Don't fight an open dialog (palette, modals).
      if (document.querySelector('[aria-modal="true"]')) return;
      const k = e.key.toLowerCase();
      if (armed) {
        const dest = GO_TO[k];
        disarm();
        if (dest) {
          e.preventDefault();
          router.push(dest.href);
        }
        return;
      }
      if (e.key === "?") {
        e.preventDefault();
        setShortcuts(true);
        return;
      }
      if (k === "g") {
        armed = true;
        timer = setTimeout(disarm, 1200);
      }
    };
    const onOpen = () => setShortcuts(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SHORTCUTS, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SHORTCUTS, onOpen);
      disarm();
    };
  }, [router]);

  useEffect(() => {
    if (!shortcuts) return;
    const unlock = lockScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShortcuts(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
    };
  }, [shortcuts]);

  /* ── Toasts ─────────────────────────────────────────────────── */
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | null = null;
    const onToast = (e: Event) => {
      const msg = (e as CustomEvent<{ message?: string }>).detail?.message;
      if (!msg) return;
      setToastMsg(msg);
      if (t) clearTimeout(t);
      t = setTimeout(() => setToastMsg(null), 2600);
    };
    window.addEventListener(TOAST, onToast);
    return () => {
      window.removeEventListener(TOAST, onToast);
      if (t) clearTimeout(t);
    };
  }, []);

  /* ── Back to top ────────────────────────────────────────────── */
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setShowTop(window.scrollY > window.innerHeight * 1.5);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);

  return (
    <>
      {/* Route progress */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[2.5px]"
        style={{ opacity: progress === "idle" ? 0 : 1, transition: "opacity 300ms ease" }}
      >
        <div
          className="h-full origin-left bg-gold"
          style={{
            transform: `scaleX(${progress === "loading" ? 0.82 : progress === "done" ? 1 : 0})`,
            transition:
              progress === "loading"
                ? "transform 8s cubic-bezier(0.1, 0.7, 0.1, 1)"
                : progress === "done"
                  ? "transform 220ms ease-out"
                  : "none",
          }}
        />
      </div>

      {/* Back to top */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
        title="Back to top"
        tabIndex={showTop ? 0 : -1}
        className={[
          "no-print fixed right-4 z-30 grid h-11 w-11 place-items-center border-2 border-ink-900 bg-card text-ink-900",
          "transition-all duration-300 ease-out hover:border-flame-500 hover:text-flame-700 md:right-6",
          showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
        ].join(" ")}
        style={{ bottom: "calc(var(--bottom-nav) + 1rem)" }}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
      </button>

      {/* Toast */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 z-[90] flex justify-center px-4"
        style={{ bottom: "calc(var(--bottom-nav) + 1.25rem)" }}
      >
        {toastMsg && (
          <div className="surface-night animate-scale-in border px-4 py-2.5 text-sm">
            {toastMsg}
          </div>
        )}
      </div>

      {/* Keyboard shortcuts */}
      {shortcuts && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center p-4">
          <div
            aria-hidden
            className="absolute inset-0 animate-fade-in bg-night/80"
            onClick={() => setShortcuts(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Keyboard shortcuts"
            className="card relative w-full max-w-lg animate-scale-in p-6 md:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="mt-1 font-serif text-2xl text-ink-900">Use the keyboard to move around.</h2>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setShortcuts(false)}
                className="btn btn-ghost btn-sm"
                aria-label="Close"
              >
                <span className="kbd">Esc</span>
              </button>
            </div>
            <dl className="mt-5 grid gap-x-8 gap-y-2.5 text-sm sm:grid-cols-2">
              <Shortcut keys={[apple ? "⌘" : "Ctrl", "K"]} label="Search & jump anywhere" />
              <Shortcut keys={["/"]} label="Search" />
              {Object.entries(GO_TO).map(([k, v]) => (
                <Shortcut key={k} keys={["G", k.toUpperCase()]} label={v.label} />
              ))}
              <Shortcut keys={["←", "→"]} label="Previous / next chapter (in the reader)" />
              <Shortcut keys={["?"]} label="This sheet" />
            </dl>
            <button
              type="button"
              onClick={() => {
                setShortcuts(false);
                openPalette();
              }}
              className="btn btn-dark btn-sm mt-6"
            >
              Open search
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function Shortcut({ keys, label }: { keys: string[]; label: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-ink-700">{label}</dt>
      <dd className="flex shrink-0 items-center gap-1">
        {keys.map((k) => (
          <span key={k} className="kbd">
            {k}
          </span>
        ))}
      </dd>
    </div>
  );
}
