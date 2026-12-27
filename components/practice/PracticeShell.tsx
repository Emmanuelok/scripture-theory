import { nested } from "@/lib/quote";
import Link from "next/link";
import type { ReactNode } from "react";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import SaveButton from "@/components/ui/SaveButton";
import PracticeBegin, { PRACTICE_ANCHOR } from "@/components/practice/PracticeBegin";
import { referenceHref } from "@/lib/reference";

/* ──────────────────────────────────────────────────────────────────
   PracticeShell — one frame for every practice page.

   The practices (hours, examen, lament, fasting, sabbath…) were built
   one at a time and each opened and closed differently. The shell
   gives them a family resemblance:

     · the same opening — what it is, how long it takes, the Scripture
       it rests on, and whether anything is kept;
     · one clear "Begin" action (see PracticeBegin);
     · the practice itself, anchored so Begin can find it;
     · the same closing — a ScriptureBand.

   No hooks here, so pages stay server components. The guided,
   step-by-step part lives in PracticeFocus.
────────────────────────────────────────────────────────────────── */

export type PracticeFacts = {
  /** The shape of it — "Four questions", "Five movements". */
  shape: string;
  /** How long it takes — "Five minutes", "Unhurried". */
  time: string;
  /** The passage the practice rests on; links to the reader when it parses. */
  restsOn: string;
  /** What happens to anything you write — "Stays on this device". */
  keeps?: string;
};

export default function PracticeShell({
  eyebrow,
  title,
  titleAccent,
  intro,
  scripture,
  scriptureRef,
  facts,
  begin,
  actions,
  aside,
  width = "prose",
  children,
  closing,
}: {
  eyebrow: string;
  title: ReactNode;
  titleAccent?: ReactNode;
  intro?: ReactNode;
  scripture?: string;
  scriptureRef?: string;
  facts: PracticeFacts;
  /** Label for the Begin button. Omit on pages with nothing to begin. */
  begin?: string;
  /** Extra hero actions, shown after Begin and Save. */
  actions?: ReactNode;
  aside?: ReactNode;
  width?: "narrow" | "prose" | "wide";
  children: ReactNode;
  closing: {
    /** A plain string is set in quotation marks; pass a node to control them yourself. */
    text: ReactNode;
    reference: string;
    eyebrow?: ReactNode;
    children?: ReactNode;
  };
}) {
  return (
    <Page width={width}>
      <PageHero
        eyebrow={eyebrow}
        title={title}
        titleAccent={titleAccent}
        intro={intro}
        scripture={scripture}
        scriptureRef={scriptureRef}
        aside={aside}
        actions={
          <>
            {begin && <PracticeBegin label={begin} />}
            <SaveButton variant="pill" className="!px-4 !py-2.5 !text-sm" />
            {actions}
          </>
        }
      >
        <FactStrip facts={facts} />
      </PageHero>

      <div id={PRACTICE_ANCHOR} tabIndex={-1} className="mt-12 scroll-mt-24 outline-none md:mt-16">
        {children}
      </div>

      <ScriptureBand
        text={typeof closing.text === "string" ? <>&ldquo;{nested(closing.text)}&rdquo;</> : closing.text}
        reference={closing.reference}
        eyebrow={closing.eyebrow}
      >
        {closing.children}
      </ScriptureBand>
    </Page>
  );
}

function FactStrip({ facts }: { facts: PracticeFacts }) {
  const href = referenceHref(facts.restsOn);
  const items: { glyph: GlyphId; label: string; value: ReactNode }[] = [
    { glyph: "figure", label: "The shape", value: facts.shape },
    { glyph: "clock", label: "It takes", value: facts.time },
    {
      glyph: "open-book",
      label: "It rests on",
      value: href ? (
        <Link href={href} className="link-underline hover:text-flame-700">
          {facts.restsOn}
        </Link>
      ) : (
        facts.restsOn
      ),
    },
  ];
  if (facts.keeps) items.push({ glyph: "key", label: "Your data", value: facts.keeps });

  return (
    <dl
      className={`rise grid max-w-3xl grid-cols-2 gap-x-6 gap-y-5 rounded-3xl border border-ink-200 bg-card p-5 ${
        items.length === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3"
      }`}
      style={{ animationDelay: "260ms" }}
    >
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="flex items-center gap-1.5 text-[13px] font-medium text-ink-500">
            <Glyph id={item.glyph} size={14} strokeWidth={1.6} className="shrink-0 text-flame-700" />
            {item.label}
          </dt>
          <dd className="mt-1.5 font-serif text-[1.05rem] leading-snug text-ink-900">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
