import Link from "next/link";
import { Page, ScriptureBand } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";
import quotations from "@/data/quotes/app.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Not found — ScriptureID",
  description: "The page you were looking for is not here.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <Page width="wide">
      <PageHero window="journey" title={<>This page isn&apos;t here</>} intro="It may have moved. Try the search or one of the links below." />
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/search" className="btn btn-primary btn-lg">Search</Link>
        <Link href="/bible/john/3" className="btn btn-outline btn-lg">Read John 3</Link>
        <Link href="/" className="btn btn-outline btn-lg">Go home</Link>
      </div>
      <ScriptureBand text={<>&ldquo;{nested(bible("Hebrews 13:8"))}&rdquo;</>} reference="Hebrews 13:8" />
      <p className="mt-10 text-ink-700">
        Did a link on this site bring you here? <Link href="/help" className="link-underline">Tell us</Link>
      </p>
    </Page>
  );
}
