"use client";

import { usePathname } from "next/navigation";
import { Glyph } from "@/components/ui/Glyph";
import { cleanTitle, useSaved } from "@/lib/saved";
import { toast } from "@/lib/shell";

/**
 * Save — keep the current page (or an explicit target) for later.
 * Everything saved shows up on /saved, in the command palette and on
 * the personal dashboard. Stored in the on-device profile.
 */
export default function SaveButton({
  href,
  title,
  section,
  variant = "icon",
  className = "",
}: {
  /** Defaults to the current path. */
  href?: string;
  /** Defaults to the document title. */
  title?: string;
  section?: string;
  variant?: "icon" | "pill";
  className?: string;
}) {
  const pathname = usePathname() ?? "/";
  const { isSaved, toggle, mounted } = useSaved();
  const target = href ?? pathname;
  const on = mounted && isSaved(target);

  function onClick() {
    const resolvedTitle = title ?? (cleanTitle(document.title) || target);
    const now = toggle({ id: target, href: target, title: resolvedTitle, section });
    toast(now ? "Saved — find it under Me › Saved" : "Removed from Saved");
  }

  const label = on ? "Remove from Saved" : "Save for later";

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={on}
        className={`btn btn-sm ${on ? "chip-flame border" : "btn-outline"} ${className}`}
      >
        <Glyph id="bookmark" size={14} strokeWidth={1.8} fill={on ? "currentColor" : "none"} />
        {on ? "Saved" : "Save"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={label}
      title={label}
      className={[
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors",
        on ? "bg-flame-50 text-flame-700" : "text-ink-500 hover:bg-ink-100 hover:text-ink-900",
        className,
      ].join(" ")}
    >
      <Glyph id="bookmark" size={18} strokeWidth={1.7} fill={on ? "currentColor" : "none"} />
    </button>
  );
}
