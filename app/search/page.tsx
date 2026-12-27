import { Suspense } from "react";
import SearchView from "@/components/SearchView";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Search — ScriptureID",
  description: "Search every verse of the Bible and the whole library.",
};

export default function SearchPage() {
  return (
    <Page width="prose">
      <div>
        {/* useSearchParams needs a boundary so the page shell can prerender. */}
        <Suspense fallback={<div className="min-h-[30rem]" />}>
          <SearchView />
        </Suspense>
      </div>
    </Page>
  );
}
