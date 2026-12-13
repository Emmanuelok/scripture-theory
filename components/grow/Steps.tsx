"use client";

/**
 * StepRail — the labelled progress indicator shared by the Grow room's
 * step-by-step flows. It shows where the reader is and lets them go back
 * (or forward, as far as `maxReachable` allows) without losing anything.
 */
export function StepRail({
  steps,
  current,
  onGo,
  maxReachable,
  label = "Steps",
  className = "",
}: {
  steps: { id: string; label: string }[];
  current: number;
  onGo?: (index: number) => void;
  /** Highest step index the reader may jump to. Defaults to every step. */
  maxReachable?: number;
  label?: string;
  className?: string;
}) {
  const reach = maxReachable ?? steps.length - 1;
  return (
    <nav aria-label={label} className={`no-print ${className}`}>
      <ol className="flex items-stretch gap-1.5 md:gap-2">
        {steps.map((s, i) => {
          const isCurrent = i === current;
          const isPast = i < current;
          const canGo = !!onGo && i <= reach && !isCurrent;
          const inner = (
            <>
              <span
                aria-hidden
                className={[
                  "block h-1 rounded-full transition-colors duration-300",
                  isCurrent || isPast ? "bg-flame-500" : "bg-ink-200",
                ].join(" ")}
              />
              <span className="mt-2 flex items-baseline gap-1.5">
                <span
                  className={[
                    "tabular font-serif text-sm",
                    isCurrent ? "text-flame-700" : isPast ? "text-ink-600" : "text-ink-500",
                  ].join(" ")}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={[
                    "truncate text-xs",
                    isCurrent ? "font-medium text-ink-900" : "hidden text-ink-500 sm:inline",
                  ].join(" ")}
                >
                  {s.label}
                </span>
              </span>
            </>
          );
          return (
            <li key={s.id} className={`min-w-0 ${isCurrent ? "flex-[2] sm:flex-1" : "flex-1"}`}>
              {canGo ? (
                <button
                  type="button"
                  onClick={() => onGo?.(i)}
                  aria-label={`Step ${i + 1} of ${steps.length}: ${s.label}`}
                  className="block min-h-[2.75rem] w-full rounded-lg text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/20"
                >
                  {inner}
                </button>
              ) : (
                <div
                  aria-current={isCurrent ? "step" : undefined}
                  aria-label={`Step ${i + 1} of ${steps.length}: ${s.label}`}
                  className="min-h-[2.75rem]"
                >
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** A small tick. The glyph set has no check mark, and several steppers need one. */
export function Tick({ size = 14, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3.5 8.5l3 3 6-7" />
    </svg>
  );
}
