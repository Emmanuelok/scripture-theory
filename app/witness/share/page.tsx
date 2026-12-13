import TestimonyForm from "@/components/TestimonyForm";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";

export const metadata = {
  title: "Share your testimony — Scripture Theory",
  description:
    "Tell us how Jesus met you. Three short sections — before, the encounter, now — and a verse that holds your story.",
};

export default function ShareTestimonyPage() {
  return (
    <Page width="narrow">
      <PageHero
        eyebrow="Share your testimony"
        title="Tell us how"
        titleAccent="Jesus met you."
        intro="Your story is not for our analytics. It is for someone, somewhere, in their lowest hour, who needs to know that Jesus is real and that He still meets people. Three short sections — before, the moment, now — is all we need."
      />

      <ol className="mt-10 grid gap-3 sm:grid-cols-3">
        <Step n="01" t="You write it" b="Three short sections. No tracking. Nothing leaves your device until you send it." />
        <Step n="02" t="Our editor reads it" b="A real person, prayerfully, every time. We respect your words and your privacy." />
        <Step n="03" t="You approve, then we share" b="Nothing is published without your final yes." />
      </ol>

      <div className="mt-8">
        <TestimonyForm />
      </div>

      <ScriptureBand
        text={
          <>
            &quot;And they have conquered him by the blood of the Lamb and by the word of their
            testimony...&quot;
          </>
        }
        reference="Revelation 12:11"
      />
    </Page>
  );
}

function Step({ n, t, b }: { n: string; t: string; b: string }) {
  return (
    <li className="card flex gap-4 p-5 sm:block">
      <div className="font-serif text-2xl leading-none text-flame-700">{n}</div>
      <div className="min-w-0">
        <div className="font-serif text-lg leading-snug text-ink-900 sm:mt-3">{t}</div>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{b}</p>
      </div>
    </li>
  );
}
