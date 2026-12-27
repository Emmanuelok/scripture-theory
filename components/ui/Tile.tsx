"use client";

import { nested } from "@/lib/quote";
import Link from "next/link";
import { forwardRef, type ReactNode } from "react";
import { referenceHref } from "@/lib/reference";
import { PageWindow, Pane } from "@/components/ui/Glass";
import { pictureFor } from "@/lib/pictures";

/* Tile — a pane of the house: the window that belongs to its address on
   top, the words below. Used by every hub and directory. */

export type TileTone = "light" | "dark" | "flame";
export type TileSize = "default" | "wide" | "tall" | "hero";

type Props = {
  href?: string;
  onClick?: () => void;
  eyebrow?: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  tag?: ReactNode;
  /** Inline content rendered below the title/sub (live data, chips, etc.) */
  children?: ReactNode;
  /** Decorative SVG glyph rendered in the corner. */
  glyph?: ReactNode;
  tone?: TileTone;
  size?: TileSize;
  className?: string;
  /** Name a window for the top. Without it, one is found from the address or the title. */
  glass?: string;
  /** Optional inline image / illustration to render at the top */
  visual?: ReactNode;
  /** Disable the spotlight effect (e.g. on static cards) */
  noSpotlight?: boolean;
  /** External link */
  external?: boolean;
};

export const Tile = forwardRef<HTMLAnchorElement | HTMLButtonElement | HTMLDivElement, Props>(
  function Tile(
    {
      href,
      onClick,
      eyebrow,
      title,
      sub,
      tag,
      children,
      glyph,
      tone = "light",
      size = "default",
      className = "",
      visual,
      glass,
      external,
    }: Props,
    ref,
  ) {
    const setRef = (el: HTMLElement | null) => {
      if (typeof ref === "function") ref(el as never);
      else if (ref) (ref as { current: HTMLElement | null }).current = el;
    };

    const layout =
      size === "hero"
        ? "md:[.bento_&]:col-span-6 md:[.bento_&]:row-span-2"
        : size === "tall"
          ? "md:[.bento_&]:col-span-3 md:[.bento_&]:row-span-2"
          : size === "wide"
            ? "md:[.bento_&]:col-span-6"
            : "md:[.bento_&]:col-span-4";
    const dark = tone !== "light";

    const baseClasses = [
      size === "wide" ? "tile group relative flex h-full flex-col overflow-hidden md:flex-row" : "tile group relative flex h-full flex-col overflow-hidden",
      dark ? "surface-night" : "bg-card text-ink-900",
      href || onClick ? "tile-live" : "",
      layout,
      className,
    ].join(" ");

    // A wide tile stands its window beside the words; the others carry it on top.
    const picture = size === "wide" ? "tile-glass md:aspect-auto md:min-h-[20rem] md:w-[36%] md:shrink-0" : "tile-glass";

    const content = (
      <>
        {visual ? (
          <div className="relative">{visual}</div>
        ) : glass ? (
          <Pane name={glass} className={picture} />
        ) : href && !external ? (
          <Pane href={href} className={picture} />
        ) : glyph ? (
          <Pane
            name={pictureFor({ title: typeof title === "string" ? title : "", about: typeof sub === "string" ? sub : undefined })}
            className={picture}
          />
        ) : null}
        <div className={`relative flex flex-1 flex-col p-5 md:p-6 ${size === "wide" ? "justify-center md:p-10" : ""}`}>
          {eyebrow && (
            <div className={dark ? "text-[15px] text-[rgb(var(--gold-bright))]" : "eyebrow"}>
              {eyebrow}
            </div>
          )}
          <h3
            className={[
              "font-display text-balance leading-[1.08]",
              size === "hero" || size === "wide" ? "text-3xl md:text-[2.6rem]" : "text-[1.65rem]",
              dark ? "text-white" : "text-ink-900",
            ].join(" ")}
          >
            {title}
          </h3>
          {tag && (
            <div className={`mt-1 text-[13px] ${dark ? "text-ink-300" : "text-ink-500"}`}>
              {tag}
            </div>
          )}
          {sub && (
            <p
              className={`mt-2 text-[15px] leading-relaxed ${dark ? "text-ink-200" : "text-ink-600"}`}
            >
              {sub}
            </p>
          )}
          {children && <div className="relative mt-3">{children}</div>}
        </div>
      </>
    );

    if (href) {
      return (
        <Link
          ref={(el) => setRef(el as never)}
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          className={baseClasses}
        >
          {content}
        </Link>
      );
    }
    if (onClick) {
      return (
        <button
          type="button"
          ref={(el) => setRef(el as never)}
          onClick={onClick}
          className={`text-left ${baseClasses}`}
        >
          {content}
        </button>
      );
    }
    return (
      <div ref={(el) => setRef(el as never)} className={baseClasses}>
        {content}
      </div>
    );
  },
);

/* ──────────────────────────────────────────────────────────────────
   Bento — the asymmetric grid layout used by tile collections.
────────────────────────────────────────────────────────────────── */

export function Bento({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`bento grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 auto-rows-[minmax(120px,auto)] ${className}`}
    >
      {children}
    </div>
  );
}

/** At this size a straight apostrophe looks like a mistake. */
const curly = (s: string) => s.replace(/(\w)'(\w)/g, "$1’$2");

/* ──────────────────────────────────────────────────────────────────
   PageHero — the opening of every page. A dark hall, the page's own
   window, and its light on the floor. The words stand to the left: a
   title, a lede, a Scripture that links to the passage, and actions.
────────────────────────────────────────────────────────────────── */

export function PageHero({
  eyebrow,
  title,
  titleAccent,
  intro,
  scripture,
  scriptureRef,
  actions,
  aside,
  children,
  window: windowName,
  back,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  titleAccent?: ReactNode;
  intro?: ReactNode;
  scripture?: string;
  scriptureRef?: string;
  /** Buttons / links shown under the intro. */
  actions?: ReactNode;
  /** A panel shown across the hall floor, under the words. */
  aside?: ReactNode;
  children?: ReactNode;
  /** Name a picture from /public/glass to use instead of the page's own. */
  window?: string;
  /** The page this one belongs under. */
  back?: { href: string; label: string };
}) {
  const refHref = scriptureRef ? referenceHref(scriptureRef) : null;
  return (
    <header className="hall" data-theme="dark">
      <div className="hall-in">
        <div className="hall-words">
          {back && (
            <Link href={back.href} className="mb-3 inline-flex min-h-[2.75rem] items-center gap-2 text-base text-white/80 hover:text-white">
              <span aria-hidden>←</span> {back.label}
            </Link>
          )}
          {eyebrow && <div className="hall-eyebrow rise">{eyebrow}</div>}
          <h1 className="display rise text-balance" style={{ animationDelay: "60ms" }}>
            {typeof title === "string" ? curly(title) : title}
            {titleAccent && <> {typeof titleAccent === "string" ? curly(titleAccent) : titleAccent}</>}
          </h1>
          {intro && (
            <p className="lede rise mt-5" style={{ animationDelay: "120ms" }}>
              {intro}
            </p>
          )}
          {scripture && (
            <figure className="rise mt-6 max-w-2xl" style={{ animationDelay: "180ms" }}>
              <blockquote className="font-serif text-[1.2rem] leading-relaxed text-white">
                &ldquo;{nested(scripture)}&rdquo;
              </blockquote>
              {scriptureRef && (
                <figcaption className="mt-1 text-sm text-flame-700">
                  {refHref ? (
                    <Link href={refHref} className="link-underline">
                      {scriptureRef}
                    </Link>
                  ) : (
                    scriptureRef
                  )}
                </figcaption>
              )}
            </figure>
          )}
          {actions && (
            <div
              className="rise mt-7 flex flex-wrap items-center gap-3"
              style={{ animationDelay: "220ms" }}
            >
              {actions}
            </div>
          )}
          {children && <div className="mt-7">{children}</div>}
        </div>
        <PageWindow name={windowName} />
        {aside && (
          <div className="hall-aside rise" style={{ animationDelay: "260ms" }}>
            {aside}
          </div>
        )}
      </div>
    </header>
  );
}
