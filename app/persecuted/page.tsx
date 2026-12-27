import Link from "next/link";
import { PERSECUTED } from "@/lib/facts";
import NationFlag from "@/components/NationFlag";
import PracticeShell from "@/components/practice/PracticeShell";
import { ScriptureQuote } from "@/components/practice/parts";
import {
  persecutedNations,
  persecutedOfTheMonth,
  persecutedTheology,
  monthlyPrayerLiturgy,
} from "@/data/persecuted";

import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "The Persecuted Church — Scripture Theory",
  description:
    `${PERSECUTED.million} million Christians face high levels of persecution for following Jesus (${PERSECUTED.source}), and each month we pray for one of twelve nations where faith is costly, with specific prayer points grounded in Scripture. Remember the prisoners as if chained with them (Hebrews 13:3).`,
};

export default function PersecutedHub() {
  const today = persecutedOfTheMonth();
  const liturgy = monthlyPrayerLiturgy.map((l) => l.replace("{nation}", today.name));

  return (
    <PracticeShell
      width="wide"
      eyebrow="The Persecuted Church"
      title="Remember those who"
      titleAccent="suffer for their faith."
      intro={`About ${PERSECUTED.million} million believers face high levels of persecution for following Jesus (${PERSECUTED.source}). They are our family: when one part suffers, every part suffers (1 Corinthians 12:26). Each month we pray for one of twelve nations, with specific prayer points and Scripture.`}
      scripture={bible("Hebrews 13:3")}
      scriptureRef="Hebrews 13:3"
      facts={{
        shape: "Twelve nations, one a month",
        time: "A few minutes a day",
        restsOn: "Hebrews 13:3",
      }}
      begin={`Pray for ${today.name}`}
      closing={{
        text: (
          <>
            "{bible("Revelation 7:14 | These are … the Lamb")}"
          </>
        ),
        reference: "Revelation 7:14",
        children: (
          <Link href="/pray/nations" className="btn btn-primary">
            Continue praying for the nations →
          </Link>
        ),
      }}
    >
      <section className="card overflow-hidden">
        <div className="relative aspect-[16/9] overflow-hidden sm:aspect-[16/7]">
          <NationFlag
            iso={today.iso}
            alt={`Flag of ${today.name}`}
            width={1280}
            className="absolute inset-0 h-full w-full"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/85"
          />
          <div className="absolute left-5 top-4 text-[10px] font-medium uppercase tracking-[0.2em] text-white/90 md:left-8 md:top-6">
            This month · pray daily
          </div>
          <div className="absolute bottom-5 left-5 right-5 md:bottom-7 md:left-8">
            <h2 className="font-serif text-4xl leading-none text-white md:text-5xl">{today.name}</h2>
            <div className="mt-2 text-xs text-white/75">{today.region}</div>
          </div>
        </div>

        <div className="p-6 md:p-9">
          <p className="max-w-3xl text-[1.05rem] leading-relaxed text-ink-800">{today.context}</p>

          <div className="mt-7 grid gap-7 md:grid-cols-2">
            <div>
              <h3 className="eyebrow">The reality</h3>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-700">
                {today.realities.map((r, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-400" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="eyebrow">Pray specifically</h3>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-700">
                {today.prayerPoints.map((p, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-flame-600" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ScriptureQuote
            className="mt-8 border-l-2 border-flame-500/60 pl-5"
            text={today.scripture.text}
            reference={today.scripture.ref}
          />

          <div className="surface-night relative mt-8 overflow-hidden rounded-3xl border p-6 md:p-8">
            <span aria-hidden className="night-wash" />
            <div className="relative">
              <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[rgb(var(--gold-bright))]">
                Pray this
              </h3>
              <ol className="mt-3 space-y-3 font-serif text-lg leading-relaxed text-white/90">
                {liturgy.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="reveal mt-16">
        <h2 className="font-serif text-3xl text-ink-900 md:text-4xl">The twelve nations, month by month</h2>
        <p className="mt-2 text-sm text-ink-600">Each month has its own country to pray for by name.</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {persecutedNations.map((n, i) => {
            const current = n.iso === today.iso;
            return (
              <li
                key={n.iso}
                aria-current={current ? "true" : undefined}
                className={`rounded-3xl border p-5 ${
                  current ? "border-flame-500 bg-flame-50 shadow-soft" : "border-ink-200 bg-card"
                }`}
              >
                <div className="flex items-center gap-3">
                  <NationFlag
                    iso={n.iso}
                    alt=""
                    width={160}
                    className="h-10 w-14 shrink-0 rounded-lg border border-ink-200"
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">
                      Month {i + 1}
                      {current && " · now"}
                    </div>
                    <h3 className="font-serif text-xl leading-tight text-ink-900">{n.name}</h3>
                    <div className="text-xs text-ink-500">{n.region}</div>
                  </div>
                </div>
                <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-ink-700">
                  {n.prayerPoints.slice(0, 2).map((p, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span aria-hidden className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-flame-600" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="reveal mt-16">
        <h2 className="font-serif text-3xl text-ink-900 md:text-4xl">Why we pray</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {persecutedTheology.map((t) => (
            <div key={t.title} className="card p-5 md:p-6">
              <h3 className="font-serif text-lg leading-snug text-ink-900">{t.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">{t.body}</p>
            </div>
          ))}
        </div>
      </section>
    </PracticeShell>
  );
}
