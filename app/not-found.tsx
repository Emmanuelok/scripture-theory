import { PageHero } from "@/components/ui/Tile";
import Link from "next/link";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Not found — ScriptureID",
  description: "The page you were looking for is not here.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="page mx-auto max-w-3xl px-5">
      <PageHero
        window="journey"
        title={<>This page isn&apos;t here</>}
        intro={
          <>
            The page you were looking for has moved, never existed, or is still being built. But the Lord you came
            looking for hasn&apos;t moved, and the Story is still the same.
          </>
        }
      />

      <blockquote className="mt-10 rounded-3xl border border-flame-300 bg-flame-50 p-6 md:p-8 text-left">
        <p className="font-serif text-lg md:text-xl text-ink-900 italic leading-snug">
          &ldquo;{bible("Hebrews 13:8")}&rdquo;
        </p>
        <p className="mt-2 text-sm text-ink-600">— Hebrews 13:8</p>
      </blockquote>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center bg-ink-900 text-ink-50 px-6 py-3 text-sm font-medium hover:bg-flame-700 transition-colors"
        >
          Home →
        </Link>
        <Link
          href="/bible/john/3"
          className="inline-flex items-center border border-ink-300 bg-card px-6 py-3 text-sm text-ink-900 hover:border-ink-900 transition-colors"
        >
          Read John 3
        </Link>
        <Link
          href="/search"
          className="inline-flex items-center border border-ink-300 bg-card px-6 py-3 text-sm text-ink-900 hover:border-ink-900 transition-colors"
        >
          Search
        </Link>
      </div>

      <p className="mt-12 text-xs text-ink-500">
        If you got here from a broken link on the site, please{" "}
        <Link href="/help" className="underline hover:text-flame-700">
          tell us
        </Link>
        .
      </p>
    </section>
  );
}
