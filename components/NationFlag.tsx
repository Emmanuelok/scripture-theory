"use client";

import { useEffect, useRef, useState } from "react";
import {
  flagSvgUrl,
  flagSvgFallbackUrl,
  flagPngFallbackUrl,
  type FlagWidth,
} from "@/lib/flags";

type Props = {
  iso: string;
  alt?: string;
  width?: FlagWidth;
  className?: string;
  cover?: boolean; // when true, fills container with object-cover
};

type Stage = "primary" | "secondary" | "tertiary" | "none";

/**
 * A country flag that never shows a broken image.
 *
 * The flag files come from other hosts, which a network may block. So the
 * frame always carries a tidy stand-in — the country code in a roundel —
 * and the picture is laid over it only once it has really loaded. The
 * sources are tried in turn: flagcdn SVG → jsDelivr SVG → flagcdn PNG.
 */
export default function NationFlag({ iso, alt, width = 640, className = "", cover = true }: Props) {
  const [stage, setStage] = useState<Stage>("primary");
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // A different country starts again from the first source.
  const [forIso, setForIso] = useState(iso);
  if (forIso !== iso) {
    setForIso(iso);
    setStage("primary");
    setLoaded(false);
  }

  const valid = !!iso && iso.length === 2;
  const code = valid ? iso.toUpperCase() : "—";
  const altText = alt ?? (valid ? `Flag of ${code}` : "flag");

  function advance() {
    setLoaded(false);
    setStage((s) => (s === "primary" ? "secondary" : s === "secondary" ? "tertiary" : "none"));
  }

  // An image can finish (or fail) before React attaches its handlers.
  useEffect(() => {
    const img = imgRef.current;
    if (!img || !img.complete) return;
    if (img.naturalWidth > 0) setLoaded(true);
    else advance();
  }, [stage]);

  const src =
    !valid || stage === "none"
      ? null
      : stage === "primary"
        ? flagSvgUrl(iso, width)
        : stage === "secondary"
          ? flagSvgFallbackUrl(iso)
          : flagPngFallbackUrl(iso, width);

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
          className="grid aspect-square place-items-center rounded-full border border-ink-300 bg-card font-serif tracking-[0.08em] text-ink-600 shadow-soft"
          style={{
            height: "clamp(1.5rem, 52cqh, 6.5rem)",
            fontSize: "clamp(0.6rem, 18cqh, 2rem)",
          }}
        >
          {code}
        </span>
      </span>
      {src && (
        <img
          ref={imgRef}
          key={`${iso}-${stage}`}
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={advance}
          className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
            cover ? "object-cover" : "object-contain"
          } ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </span>
  );
}
