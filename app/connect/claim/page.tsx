import ClaimChurchPanel from "@/components/ClaimChurchPanel";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Claim your church — Scripture Theory",
  description:
    "Pastors and shepherds: claim your local church so disciples in your city can be introduced to you through the platform. We're here to support your work, not to oversee it.",
};

const STEPS = [
  {
    n: "01",
    t: "Sign in",
    b: "Sign in at /account with an email link or Google. We tie your claim to your account so we know it's really you.",
  },
  {
    n: "02",
    t: "Tell us about your church",
    b: "It takes three minutes: your church's name, city, country, and tradition. You can edit it any time.",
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
        intro="We're here to support your work, not to oversee it. Claim your local church and Scripture Theory will introduce newcomers to you in your own tradition and language, on your terms."
        scripture={bible("1 Peter 5:2-3 | Be shepherds … among you || not lording it … to the flock")}
        scriptureRef="1 Peter 5:2–3"
      />

      <ol aria-label="How claiming works" className="mt-12 grid gap-3 sm:grid-cols-3">
        {STEPS.map((s) => (
          <li key={s.n} className="card reveal p-5 md:p-6">
            <div className="tabular font-serif text-3xl leading-none text-flame-700">{s.n}</div>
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
