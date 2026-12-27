"use client";

import { PageHero } from "@/components/ui/Tile";
import Link from "next/link";
import { useEffect } from "react";
import quotations from "@/data/quotes/app-error.json";
import { nested, quotesFrom } from "@/lib/quote";
import { reloadIfOutdated } from "@/lib/stale-page";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

/**
 * Route-level error boundary. Catches render/data errors (including a
 * transient upstream Bible fetch failure) and offers a retry. Because the
 * errored render is never cached, the next attempt re-fetches — a blip no
 * longer sticks a broken page in the ISR cache.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (reloadIfOutdated(error)) return;
    // Server-side error tracking seam (no PII, no third party wired yet).
    console.error("[error-boundary]", error.message, error.digest ?? "");
  }, [error]);

  return (
    <section className="page mx-auto max-w-3xl px-5">
      <PageHero
        window="help"
        title={<>This page didn&apos;t load</>}
        intro={
          <>
            Often it is a passing hiccup in reaching a live source. Please try again; the Word
            hasn&apos;t moved.
          </>
        }
      />

      <blockquote className="mt-10 rounded-3xl border border-flame-300 bg-flame-50 p-6 md:p-8 text-left">
        <p className="font-serif text-lg md:text-xl text-ink-900 italic leading-snug">
          &ldquo;{nested(bible("Isaiah 40:8"))}&rdquo;
        </p>
        <p className="mt-2 text-sm text-ink-600">— Isaiah 40:8</p>
      </blockquote>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <button
          onClick={reset}
          className="inline-flex items-center bg-ink-900 text-ink-50 px-6 py-3 text-sm font-medium hover:bg-flame-700 transition-colors"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex items-center border border-ink-300 bg-card px-6 py-3 text-sm text-ink-900 hover:border-ink-900 transition-colors"
        >
          Home →
        </Link>
      </div>
    </section>
  );
}
