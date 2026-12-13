import Link from "next/link";
import NationFlag from "@/components/NationFlag";
import { flagEmoji } from "@/lib/flags";
import type { TodayData } from "@/lib/today-data";

/* ──────────────────────────────────────────────────────────────────
   HomeToday — what today holds, in three quiet cards: the nation the
   whole Body is praying for, the verse of the day, and this week's
   memory verse.

   Server component. Today's data arrives as a prop so the heavy
   editorial modules (nations, bible seed, memory) stay on the server;
   the home page revalidates hourly, so this rolls over with the day.
────────────────────────────────────────────────────────────────── */

const CARD =
  "group flex flex-col overflow-hidden rounded-3xl border border-ink-200 bg-card shadow-soft transition-[border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-0.5 hover:border-flame-500/70 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame-500";
const LABEL = "text-[10px] font-medium uppercase tracking-widest text-flame-700";
const MORE = "mt-3 inline-flex items-center gap-1 text-xs font-medium text-flame-700";

function Arrow() {
  return (
    <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">
      →
    </span>
  );
}

export default function HomeToday({ today }: { today: TodayData }) {
  const { nation, nationDay, nationRegionLabel, verse, memory } = today;

  return (
    <section aria-label="Today" className="relative z-10 mx-auto mt-8 max-w-6xl px-5">
      <div className="grid gap-4 md:grid-cols-3">
        {/* Today's nation — flag-led */}
        <Link href="/pray/nations" className={`reveal ${CARD}`}>
          <div className="relative aspect-[5/3] overflow-hidden bg-ink-200">
            <NationFlag
              iso={nation.iso}
              alt={`Flag of ${nation.name}`}
              width={640}
              className="absolute inset-0 h-full w-full transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
            <div className="absolute left-4 top-3">
              <span className="text-[10px] font-medium uppercase tracking-widest text-white/85">
                Day {nationDay} · Today&apos;s nation
              </span>
            </div>
            <div className="absolute bottom-3 left-4 right-4 flex items-end gap-3">
              <span className="text-3xl leading-none" aria-hidden>
                {flagEmoji(nation.iso)}
              </span>
              <div>
                <div className="font-serif text-2xl leading-none text-white">{nation.name}</div>
                <div className="mt-1 text-[11px] text-white/75">{nationRegionLabel}</div>
              </div>
            </div>
          </div>
          <div className="flex grow flex-col p-5">
            <p className="line-clamp-3 grow text-sm leading-relaxed text-ink-700">{nation.context}</p>
            <div className={MORE}>
              Pray with the Body of Christ <Arrow />
            </div>
          </div>
        </Link>

        {/* Today's verse */}
        <Link
          href={`/verse/${verse.book}/${verse.chapter}/${verse.v}`}
          className={`reveal p-6 ${CARD}`}
          style={{ ["--reveal-delay" as string]: "70ms" }}
        >
          <span className={LABEL}>Today&apos;s verse · WEB</span>
          <p className="prose-scripture mt-3 grow font-serif text-lg leading-snug text-ink-900">
            &ldquo;{verse.t}&rdquo;
          </p>
          <div className="mt-4 text-sm italic text-ink-500">
            — {verse.bookName} {verse.chapter}:{verse.v}
          </div>
          <div className={MORE}>
            Sit with this verse <Arrow />
          </div>
        </Link>

        {/* This week's memory verse */}
        <Link
          href="/memory"
          className={`reveal p-6 ${CARD}`}
          style={{ ["--reveal-delay" as string]: "140ms" }}
        >
          <span className={LABEL}>This week&apos;s memory verse</span>
          <h2 className="mt-3 font-serif text-2xl text-ink-900">{memory.ref}</h2>
          <p className="mt-2 line-clamp-4 grow text-sm leading-relaxed text-ink-700">{memory.text}</p>
          <div className={MORE}>
            Hide it in your heart <Arrow />
          </div>
        </Link>
      </div>
    </section>
  );
}
