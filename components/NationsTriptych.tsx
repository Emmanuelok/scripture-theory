import Link from "next/link";
import { yesterdaysNation, tomorrowsNation, upcomingNations, regions } from "@/data/nations";
import type { Nation } from "@/data/nations";
import NationFlag from "@/components/NationFlag";

export default function NationsTriptych() {
  const yesterday = yesterdaysNation();
  const tomorrow = tomorrowsNation();
  const upcoming = upcomingNations(7).slice(1); // skip today

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <NationStepCard eyebrow="Yesterday" nation={yesterday} direction="back" />
        <NationStepCard eyebrow="Tomorrow" nation={tomorrow} direction="forward" />
      </div>

      <div className="card p-5 md:p-6">
        <div className="eyebrow">On the rotation this week</div>
        <ol className="mt-3">
          {upcoming.map(({ date, nation }) => (
            <li key={date.toISOString()} className="border-t border-ink-100 first:border-t-0">
              <Link
                href={`/pray/nations/${nation.iso.toLowerCase()}`}
                className="group -mx-2 flex min-h-[48px] items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-ink-50"
              >
                <span className="w-[5.5rem] shrink-0 text-xs font-medium text-ink-500">
                  {date.toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    timeZone: "UTC",
                  })}
                </span>
                <NationFlag
                  iso={nation.iso}
                  alt=""
                  width={80}
                  className="h-6 w-9 shrink-0 rounded border border-ink-200"
                />
                <span className="min-w-0 flex-1 truncate text-ink-900 group-hover:text-flame-700">
                  {nation.name}
                </span>
                <span className="hidden shrink-0 text-xs text-ink-500 sm:block">{regions[nation.region]}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** A link to one neighbouring nation — yesterday's, tomorrow's, the next in the rotation. */
export function NationStepCard({
  eyebrow,
  nation,
  direction,
}: {
  eyebrow: string;
  nation: Nation;
  direction: "back" | "forward";
}) {
  const forward = direction === "forward";
  return (
    <Link
      href={`/pray/nations/${nation.iso.toLowerCase()}`}
      className={`card card-hover group flex items-center gap-4 p-4 md:p-5 ${
        forward ? "flex-row-reverse text-right" : ""
      }`}
    >
      <NationFlag
        iso={nation.iso}
        alt=""
        width={160}
        className="h-12 w-[4.25rem] shrink-0 rounded-lg border border-ink-200"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">
          {forward ? `${eyebrow} →` : `← ${eyebrow}`}
        </span>
        <span className="mt-0.5 block truncate font-serif text-xl text-ink-900">{nation.name}</span>
        <span className="block truncate text-xs text-ink-500">{regions[nation.region]}</span>
      </span>
    </Link>
  );
}
