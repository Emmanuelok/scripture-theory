import ClaimChurchPanel from "@/components/ClaimChurchPanel";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Claim your church — Scripture Theory",
  description:
    "Pastors and shepherds: claim your local church so disciples in your city can be introduced to you. Real, on-platform routing. We exist under, not over, your work.",
};

const STEPS = [
  {
    n: "01",
    t: "Sign in",
    b: "A passwordless email link from /account. We tie your claim to your account so we know it's really you.",
  },
  {
    n: "02",
    t: "Tell us about your church",
    b: "Three minutes. Name, city, country, tradition. You can edit it any time.",
  },
  {
    n: "03",
    t: "Disciples are introduced",
    b: "When a believer in your city or at your specific church asks for an intro, it lands in your dashboard.",
  },
];

export default function ClaimPage() {
  return (
    <Page width="prose">
      <PageHero
        eyebrow="For pastors, deacons, elders"
        title="Claim your church's"
        titleAccent="listing."
        intro="We exist under your work, not over it. Claim your local body and Scripture Theory will introduce newcomers to you — in your tradition, in your language, on your terms."
        scripture="Shepherd the flock of God that is among you… not domineering… but being examples."
        scriptureRef="1 Peter 5:2–3"
      />

      <ol aria-label="How claiming works" className="mt-12 grid gap-3 sm:grid-cols-3">
        {STEPS.map((s) => (
          <li key={s.n} className="card reveal p-5 md:p-6">
            <div className="tabular font-serif text-3xl leading-none text-flame-600/80">{s.n}</div>
            <h2 className="mt-3 font-serif text-xl leading-snug text-ink-900">{s.t}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">{s.b}</p>
          </li>
        ))}
      </ol>

      <div className="mt-10">
        <ClaimChurchPanel />
      </div>
    </Page>
  );
}
