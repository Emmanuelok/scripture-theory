import { Suspense } from "react";
import SearchView from "@/components/SearchView";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Search — Scripture Theory",
  description:
    "Search every verse of the Bible along with the glossary, topical index, creeds, catechism, apologetics, hymns, reading plans and prayers, all from one box.",
};

export default function SearchPage() {
  return (
    <Page width="prose">
      <header>
        <div className="eyebrow rise flex items-center gap-2.5">
          <span aria-hidden className="h-px w-7 bg-flame-500/70" />
          Search
        </div>
        <h1 className="rise mt-3 font-serif text-4xl leading-tight tracking-tight text-ink-900 md:text-5xl" style={{ animationDelay: "60ms" }}>
          Search the Bible <span className="gradient-text">and the whole library</span>
        </h1>
      </header>
      <div className="mt-4">
        {/* useSearchParams needs a boundary so the page shell can prerender. */}
        <Suspense fallback={<div className="skeleton mt-3 h-16 rounded-full" />}>
          <SearchView />
        </Suspense>
      </div>
    </Page>
  );
}
