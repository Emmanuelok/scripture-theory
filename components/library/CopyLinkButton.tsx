"use client";

import { useState } from "react";
import { toast } from "@/lib/shell";
import { CheckIcon, CopyIcon, LinkIcon } from "@/components/library/icons";

/** Copy text to the clipboard, with the old execCommand path as a fallback. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the textarea path (insecure context, denied permission).
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/** Absolute URL of this page, optionally pointing at an anchor on it. */
export function pageUrl(hash?: string): string {
  if (typeof window === "undefined") return "";
  const { origin, pathname } = window.location;
  return `${origin}${pathname}${hash ? `#${hash}` : ""}`;
}

/**
 * "Copy link" — to this page, to an anchor on it (`hash`), or to any `url`.
 * `text` copies arbitrary text instead (a verse, a prayer).
 */
export default function CopyLinkButton({
  hash,
  url,
  text,
  label = "Copy link",
  done = "Link copied",
  variant = "pill",
  tone = "light",
  className = "",
}: {
  hash?: string;
  url?: string;
  text?: string;
  label?: string;
  done?: string;
  variant?: "pill" | "icon";
  tone?: "light" | "night";
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function onClick() {
    const value = text ?? url ?? pageUrl(hash);
    const ok = await copyText(value);
    toast(ok ? done : "Couldn’t copy — select and copy it by hand");
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  // A link glyph for addresses, a copy glyph for text.
  const Idle = text ? CopyIcon : LinkIcon;
  const icon = copied ? <CheckIcon size={15} /> : <Idle size={15} />;

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        title={label}
        className={[
          "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors",
          tone === "night"
            ? "text-white/60 hover:bg-white/10 hover:text-white"
            : "text-ink-500 hover:bg-ink-100 hover:text-ink-900",
          className,
        ].join(" ")}
      >
        {icon}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`btn btn-sm ${tone === "night" ? "btn-night" : "btn-outline"} ${className}`}
    >
      {icon}
      {copied ? "Copied" : label}
    </button>
  );
}
