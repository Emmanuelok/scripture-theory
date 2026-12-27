"use client";

import Link from "next/link";
import NationFlag from "@/components/NationFlag";
import { useReaderDay } from "@/lib/useToday";

/** On a nation's own page: when its day comes round, by the reader's own clock. */
export default function NationWhen({ iso, name, until, days }: { iso: string; name: string; until: number; days: { key: string; iso: string; name: string }[] }) {
  const key = useReaderDay(days[1].key).toISOString().slice(0, 10);
  const at = Math.max(0, days.findIndex((d) => d.key === key));
  if (days[at].iso === iso) return null;
  const left = until - (at - 1);
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3 border border-flame-500/40 bg-flame-50 p-4 text-base text-ink-800">
      <NationFlag iso={iso} alt="" className="h-7 w-10 shrink-0 border border-ink-200" />
      <span className="min-w-0 flex-1 basis-56 leading-relaxed">
        {left === 1 ? `${name} has its day tomorrow.` : left > 1 ? `${name} has its day in ${left} days.` : `${name} had its day just now.`} You can pray for it now.
      </span>
      <Link href="/pray/nations" className="btn btn-outline btn-sm min-h-[40px] shrink-0">Today: {days[at].name}</Link>
    </div>
  );
}
