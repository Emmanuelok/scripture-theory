import Link from "next/link";
import { notFound } from "next/navigation";
import { nations, findNation, daysUntilNation, rotationCycleDay, todaysNation } from "@/data/nations";
import NationOfTheDay from "@/components/NationOfTheDay";
import NationFlag from "@/components/NationFlag";
import { NationStepCard } from "@/components/NationsTriptych";
import { Page } from "@/components/ui/kit";

export function generateStaticParams() {
  return nations.map((n) => ({ iso: n.iso.toLowerCase() }));
}

// "Is this today's nation?" depends on the day-of-year — revalidate hourly.
export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ iso: string }>;
}) {
  const { iso } = await params;
  const nation = findNation(iso);
  if (!nation) return { title: "Nation — Scripture Theory" };
  return {
    title: `Praying for ${nation.name} — Scripture Theory`,
    description: `${nation.context}`,
  };
}

export default async function NationPage({
  params,
}: {
  params: Promise<{ iso: string }>;
}) {
  const { iso } = await params;
  const nation = findNation(iso);
  if (!nation) notFound();

  const today = todaysNation();
  const isToday = nation.iso === today.iso;
  const daysUntil = daysUntilNation(nation.iso);

  // Neighbours in the order of the rotation, wrapping at either end.
  const at = nations.findIndex((n) => n.iso === nation.iso);
  const previous = nations[(at - 1 + nations.length) % nations.length];
  const next = nations[(at + 1) % nations.length];

  return (
    <Page width="prose">
      {!isToday && (
        <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-3xl border border-flame-500/40 bg-flame-50 p-4 text-sm text-ink-800">
          <NationFlag
            iso={nation.iso}
            alt=""
            width={80}
            className="h-7 w-10 shrink-0 rounded border border-ink-200"
          />
          <span className="min-w-0 flex-1 basis-56 leading-relaxed">
            <strong className="font-medium text-ink-900">{nation.name}</strong> isn't today's nation —{" "}
            {daysUntil === 0
              ? "(today)"
              : daysUntil === 1
              ? "the rotation returns to this country tomorrow."
              : `the rotation will return to this country in ${daysUntil} days.`}
            {" "}You can still pray for it now.
          </span>
          <Link href="/pray/nations" className="btn btn-outline btn-sm min-h-[40px] shrink-0">
            Today: {today.name}
          </Link>
        </div>
      )}

      <NationOfTheDay
        nation={nation}
        rotationDay={
          isToday
            ? rotationCycleDay()
            : rotationCycleDay(new Date(Date.now() + daysUntil * 86_400_000))
        }
      />

      <nav aria-label="Other nations" className="mt-8">
        <div className="grid gap-3 sm:grid-cols-2">
          <NationStepCard eyebrow="Before it in the rotation" nation={previous} direction="back" />
          <NationStepCard eyebrow="Next in the rotation" nation={next} direction="forward" />
        </div>
        <div className="mt-5 text-center">
          <Link href="/pray/nations#all" className="btn btn-ghost text-flame-700">
            All {nations.length} nations
          </Link>
        </div>
      </nav>
    </Page>
  );
}
