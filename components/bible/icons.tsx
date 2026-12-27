import type { SVGProps } from "react";

/* ──────────────────────────────────────────────────────────────────
   Reader icons — the small control glyphs the Bible room needs
   (chevrons, copy, share, speaker…). Same 24-grid line style as
   components/ui/Glyph, kept here so the reader's toolbar does not
   depend on the shared glyph set growing.
────────────────────────────────────────────────────────────────── */

export type ReaderIconId =
  | "chevron-left"
  | "chevron-right"
  | "chevron-down"
  | "chevron-up"
  | "close"
  | "check"
  | "copy"
  | "share"
  | "speaker"
  | "note"
  | "highlighter"
  | "image"
  | "link"
  | "columns"
  | "more"
  | "arrow-right"
  | "arrow-left"
  | "keyboard"
  | "swipe"
  | "trash"
  | "filter"
  | "plus"
  | "minus"
  | "expand"
  | "play"
  | "pause"
  | "stop"
  | "reset";

type Props = SVGProps<SVGSVGElement> & { id: ReaderIconId; size?: number };

export function Icon({ id, size = 18, ...rest }: Props) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    ...rest,
  };
  switch (id) {
    case "play":
      return (
        <svg {...common} fill="currentColor">
          <path d="M8 5.5v13l10-6.5L8 5.5Z" />
        </svg>
      );
    case "pause":
      return (
        <svg {...common}>
          <path d="M8.5 6v12M15.5 6v12" strokeWidth={3} />
        </svg>
      );
    case "stop":
      return (
        <svg {...common} fill="currentColor">
          <path d="M7 7h10v10H7z" />
        </svg>
      );
    case "chevron-left":
      return (
        <svg {...common}>
          <path d="M15 5l-7 7 7 7" />
        </svg>
      );
    case "chevron-right":
      return (
        <svg {...common}>
          <path d="M9 5l7 7-7 7" />
        </svg>
      );
    case "chevron-down":
      return (
        <svg {...common}>
          <path d="M5 9l7 7 7-7" />
        </svg>
      );
    case "chevron-up":
      return (
        <svg {...common}>
          <path d="M5 15l7-7 7 7" />
        </svg>
      );
    case "close":
      return (
        <svg {...common}>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      );
    case "copy":
      return (
        <svg {...common}>
          <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
          <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
        </svg>
      );
    case "share":
      return (
        <svg {...common}>
          <path d="M12 15V4M8 7.5L12 3.5l4 4" />
          <path d="M6 11.5v6a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-6" />
        </svg>
      );
    case "speaker":
      return (
        <svg {...common}>
          <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" />
          <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" />
        </svg>
      );
    case "note":
      return (
        <svg {...common}>
          <path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.5 4 20Z" />
          <path d="M14.5 6l3 3" />
        </svg>
      );
    case "highlighter":
      return (
        <svg {...common}>
          <path d="M9 14.5l-2.5 2.5V20h3l2.5-2.5" />
          <path d="M9 14.5l7.5-9a1.9 1.9 0 0 1 2.7-.2l.5.5a1.9 1.9 0 0 1-.2 2.7l-9 7.5-1.5-1.5Z" />
          <path d="M14 20h6" />
        </svg>
      );
    case "image":
      return (
        <svg {...common}>
          <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
          <circle cx="9" cy="10" r="1.6" />
          <path d="M4.5 17l5-4.5 3.5 3 2.5-2 4 3.5" />
        </svg>
      );
    case "link":
      return (
        <svg {...common}>
          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
          <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
        </svg>
      );
    case "columns":
      return (
        <svg {...common}>
          <rect x="3.5" y="4.5" width="7" height="15" rx="1.8" />
          <rect x="13.5" y="4.5" width="7" height="15" rx="1.8" />
        </svg>
      );
    case "more":
      return (
        <svg {...common}>
          <circle cx="5.5" cy="12" r="1.2" fill="currentColor" />
          <circle cx="12" cy="12" r="1.2" fill="currentColor" />
          <circle cx="18.5" cy="12" r="1.2" fill="currentColor" />
        </svg>
      );
    case "arrow-right":
      return (
        <svg {...common}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );
    case "arrow-left":
      return (
        <svg {...common}>
          <path d="M19 12H5M11 6l-6 6 6 6" />
        </svg>
      );
    case "keyboard":
      return (
        <svg {...common}>
          <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
          <path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M7.5 14h9" />
        </svg>
      );
    case "swipe":
      return (
        <svg {...common}>
          <path d="M4 8h10M11 5l3 3-3 3" />
          <path d="M20 16H10M13 13l-3 3 3 3" />
        </svg>
      );
    case "trash":
      return (
        <svg {...common}>
          <path d="M4.5 7h15M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2" />
          <path d="M6.5 7l.8 11a2 2 0 0 0 2 1.9h5.4a2 2 0 0 0 2-1.9L17.5 7" />
        </svg>
      );
    case "filter":
      return (
        <svg {...common}>
          <path d="M4 6h16M7 12h10M10 18h4" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case "minus":
      return (
        <svg {...common}>
          <path d="M5 12h14" />
        </svg>
      );
    case "expand":
      return (
        <svg {...common}>
          <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />
        </svg>
      );
    case "reset":
      return (
        <svg {...common}>
          <path d="M4 12a8 8 0 1 0 2.6-5.9" />
          <path d="M4 4.5v4.5h4.5" />
        </svg>
      );
    default:
      return null;
  }
}
