import Link from "next/link";
import { DISCIPLINES } from "@/data/resources/disciplines";
import { referenceHref } from "@/lib/reference";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import SaveButton from "@/components/ui/SaveButton";
import DisciplinesWheel from "@/components/DisciplinesWheel";
import OnThisPage from "@/components/library/OnThisPage";
import CopyLinkButton from "@/components/library/CopyLinkButton";
import { PrintButton } from "@/components/library/ReadingTools";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Spiritual disciplines — Scripture Theory",
  description:
    "How the saints have actually grown: Scripture, prayer, fasting, Sabbath, solitude, confession, generosity, and service, with a few ways to begin each one.",
};

const SLUG_GLYPHS: Record<string, GlyphId> = {
  scripture: "open-book",
  prayer: "hands",
  fasting: "fast",
  sabbath: "sabbath",
  "solitude-silence": "door",
  solitude: "door",
  silence: "door",
  confession: "forgive",
  generosity: "key",
  service: "hands",
  worship: "harp",
  community: "people",
};

function glyphFor(slug: string): GlyphId {
  return SLUG_GLYPHS[slug] ?? "flame";
}

export default function DisciplinesPage() {
  const toc = [
    { id: "wheel", label: "The wheel" },
    ...DISCIPLINES.map((d, i) => ({
      id: d.slug,
      label: d.name,
      hint: String(i + 1).padStart(2, "0"),
    })),
  ];

  return (
    <Page width="wide">
      <PageHero
        eyebrow={`${DISCIPLINES.length} spiritual disciplines`}
        title="How the saints"
        titleAccent="have actually grown"
        intro="None of these earn anything, but all of them prepare the soil. Pick one for this season and walk with it rather than trying to start them all at once."
        scripture={bible("1 Timothy 4:7-8 | ^train yourself … every way")}
        scriptureRef="1 Timothy 4:7–8"
        actions={
          <>
            <a href="#wheel" className="btn btn-primary">
              See the wheel
            </a>
            <PrintButton label="Print the disciplines" className="btn btn-outline" />
          </>
        }
      />

      <div className="mt-12 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
        <OnThisPage items={toc} title="The disciplines">
          <PrintButton />
        </OnThisPage>

        <div className="min-w-0">
          <section
            id="wheel"
            aria-label="The wheel of disciplines"
            className="scroll-mt-16 lg:scroll-mt-2 print:hidden"
          >
            <DisciplinesWheel />
          </section>

          <ol className="mt-12 space-y-14 md:space-y-16">
            {DISCIPLINES.map((d, i) => (
              <li key={d.slug}>
                <article
                  id={d.slug}
                  className="scroll-mt-16 rounded-[1.75rem] transition-shadow duration-500 target:ring-2 target:ring-flame-500/50 target:ring-offset-[14px] target:ring-offset-ink-50 lg:scroll-mt-2 print:break-inside-avoid"
                >
                  <header className="flex items-start gap-4">
                    <span
                      aria-hidden
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-flame-50 text-flame-700"
                    >
                      <Glyph id={glyphFor(d.slug)} size={28} />
                    </span>
                    <div className="min-w-0">
                      <p className="eyebrow">
                        <span className="tabular">{String(i + 1).padStart(2, "0")}</span>
                        <span className="mx-2 text-ink-300">/</span>
                        <span className="tabular text-ink-400">
                          {String(DISCIPLINES.length).padStart(2, "0")}
                        </span>
                      </p>
                      <h2 className="mt-1 font-serif text-3xl leading-tight text-ink-900 md:text-4xl">
                        {d.name}
                      </h2>
                      <p className="mt-1.5 font-serif text-lg italic text-ink-600">{d.oneLine}</p>
                    </div>
                  </header>

                  <p className="mt-6 max-w-[44rem] text-[1.0625rem] leading-[1.8] text-ink-800">
                    {d.why}
                  </p>

                  <div className="mt-7 grid gap-4 md:grid-cols-2">
                    <section className="card p-5 md:p-6">
                      <h3 className="eyebrow">A way to start</h3>
                      <ol className="mt-4 space-y-3.5">
                        {d.start.map((s, idx) => (
                          <li key={idx} className="flex gap-3.5 leading-relaxed text-ink-800">
                            <span
                              aria-hidden
                              className="tabular mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-flame-50 text-xs font-semibold text-flame-700"
                            >
                              {idx + 1}
                            </span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ol>
                    </section>

                    <section className="card-subtle p-5 md:p-6">
                      <h3 className="eyebrow">Anchored in</h3>
                      <ul className="mt-4 space-y-4">
                        {d.scriptures.map((s) => {
                          const href = referenceHref(s.ref);
                          return (
                            <li key={s.ref} className="border-l-2 border-flame-500/50 pl-4">
                              <p className="font-serif text-[1.05rem] italic leading-relaxed text-ink-800">
                                "{s.text}"
                              </p>
                              <p className="mt-1.5 text-sm">
                                {href ? (
                                  <Link
                                    href={href}
                                    className="font-medium text-flame-700 underline-offset-4 hover:underline"
                                  >
                                    {s.ref}
                                  </Link>
                                ) : (
                                  <span className="text-ink-500">{s.ref}</span>
                                )}
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  </div>

                  <div className="no-print mt-5 flex flex-wrap items-center gap-2">
                    <CopyLinkButton hash={d.slug} />
                    <SaveButton
                      variant="pill"
                      href={`/resources/disciplines#${d.slug}`}
                      title={d.name}
                      section="Spiritual disciplines"
                    />
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <ScriptureBand
        text={bible("John 3:30")}
        reference="John 3:30 — John the Baptist"
      />
    </Page>
  );
}
