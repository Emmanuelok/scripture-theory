import Link from "next/link";
import { notFound } from "next/navigation";
import { nations, findNation, daysUntilNation, rotationCycleDay, todaysNation } from "@/data/nations";
import NationWhen from "@/components/calendar/NationWhen";
import NationOfTheDay from "@/components/NationOfTheDay";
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
  if (!nation) return { title: "Country — ScriptureID" };
  return {
    title: `Pray for ${nation.name} — ScriptureID`,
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
  const days = [-1, 0, 1].map((n) => {
    const at = new Date(Date.now() + n * 86_400_000);
    const { iso, name } = todaysNation(at);
    return { key: at.toISOString().slice(0, 10), iso, name };
  });

  // Neighbours in the order of the rotation, wrapping at either end.
  const at = nations.findIndex((n) => n.iso === nation.iso);
  const previous = nations[(at - 1 + nations.length) % nations.length];
  const next = nations[(at + 1) % nations.length];

  return (
    <Page width="prose">
      <NationWhen iso={nation.iso} name={nation.name} until={daysUntil} days={days} />

      <NationOfTheDay
        nation={nation}
        of={nations.length}
        rotationDay={
          isToday
            ? rotationCycleDay()
            : rotationCycleDay(new Date(Date.now() + daysUntil * 86_400_000))
        }
      />

      <nav aria-label="Other countries" className="mt-8">
        <div className="grid gap-3 sm:grid-cols-2">
          <NationStepCard eyebrow="The day before" nation={previous} direction="back" />
          <NationStepCard eyebrow="The day after" nation={next} direction="forward" />
        </div>
        <div className="mt-5 text-center">
          <Link href="/pray/nations#all" className="btn btn-ghost text-flame-700">
            All {nations.length} countries
          </Link>
        </div>
      </nav>
    </Page>
  );
}
