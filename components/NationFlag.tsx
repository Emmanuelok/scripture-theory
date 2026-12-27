"use client";

import { useEffect, useRef, useState } from "react";
import { flagUrl } from "@/lib/flags";

type Props = {
  iso: string;
  alt?: string;
  className?: string;
  cover?: boolean; // when true, fills container with object-cover
};

/**
 * A country flag that never shows a broken image: the frame carries the
 * country's letters, and the flag is laid over them only once it has loaded.
 */
export default function NationFlag({ iso, alt, className = "", cover = true }: Props) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const [forIso, setForIso] = useState(iso);
  if (forIso !== iso) {
    setForIso(iso);
    setLoaded(false);
  }

  const valid = !!iso && iso.length === 2;
  const code = valid ? iso.toUpperCase() : "—";
  const altText = alt ?? (valid ? `Flag of ${code}` : "flag");

  // An image can finish before React attaches its handler.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, [iso]);

  const src = valid ? flagUrl(iso) : null;

  // Callers usually position the frame themselves ("absolute inset-0 …").
  const positioned = /(^|\s)(absolute|fixed|relative|sticky)(\s|$)/.test(className);

  return (
    <span
      {...(altText ? { role: "img", "aria-label": altText } : { "aria-hidden": true })}
      className={`${positioned ? "" : "relative inline-block"} overflow-hidden bg-ink-100 ${className}`}
      style={{ containerType: "size" }}
    >
      <span aria-hidden className="absolute inset-0 grid place-items-center">
        <span
          className="font-display leading-none text-ink-400"
          style={{ fontSize: "clamp(0.75rem, 46cqh, 7rem)" }}
        >
          {code}
        </span>
      </span>
      {src && (
        <img
          ref={imgRef}
          key={iso}
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
            cover ? "object-cover" : "object-contain"
          } ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </span>
  );
}
