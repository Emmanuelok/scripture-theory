import { PageHero } from "@/components/ui/Tile";
import { Suspense } from "react";
import SearchView from "@/components/SearchView";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Search — ScriptureID",
  description:
    "Search every verse of the Bible along with the glossary, topical index, creeds, catechism, apologetics, hymns, reading plans and prayers, all from one box.",
};

export default function SearchPage() {
  return (
    <Page width="prose">
      <PageHero title="Search the Bible and the whole library" />
      <div>
        {/* useSearchParams needs a boundary so the page shell can prerender. */}
        <Suspense fallback={<div className="skeleton mt-3 h-16" />}>
          <SearchView />
        </Suspense>
      </div>
    </Page>
  );
}
