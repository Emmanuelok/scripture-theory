"use client";

import { useMemo, useState } from "react";
import { sermonLibrary } from "@/data/sermon-library";
import { EmptyState } from "@/components/ui/kit";
import SaveButton from "@/components/ui/SaveButton";
import OnThisPage from "@/components/library/OnThisPage";
import SearchField from "@/components/library/SearchField";
import CopyLinkButton from "@/components/library/CopyLinkButton";
import { Highlight, matchesQuery } from "@/components/library/Highlight";
import { ExternalIcon } from "@/components/library/icons";

type Preacher = (typeof sermonLibrary)[number];
type Sermon = Preacher["sermons"][number];

function sermonText(s: Sermon) {
  return `${s.title} ${s.blurb} ${s.preachedOn ?? ""} ${s.year ?? ""}`;
}

const TOTAL_SERMONS = sermonLibrary.reduce((n, p) => n + p.sermons.length, 0);

/** The preachers and their sermons, with an instant filter and a sticky list of names. */
export default function SermonLibraryView() {
  const [q, setQ] = useState("");

  // A preacher stays when his own details match (all his sermons shown), or when
  // some of his sermons match (only those shown).
  const shown = useMemo(() => {
    if (!q.trim()) return sermonLibrary.map((p) => ({ p, sermons: p.sermons }));
    const out: { p: Preacher; sermons: Sermon[] }[] = [];
    for (const p of sermonLibrary) {
      if (matchesQuery(`${p.name} ${p.era} ${p.tradition} ${p.bio}`, q)) {
        out.push({ p, sermons: p.sermons });
        continue;
      }
      const sermons = p.sermons.filter((s) => matchesQuery(sermonText(s), q));
      if (sermons.length) out.push({ p, sermons });
    }
    return out;
  }, [q]);

  const toc = useMemo(
    () =>
      shown.map(({ p }) => ({
        id: p.id,
        label: p.name.replace(/^St\. /, ""),
        hint: p.era.match(/\d{3,4}/)?.[0],
      })),
    [shown],
  );
  const sermonCount = shown.reduce((n, x) => n + x.sermons.length, 0);

  return (
    <div>
      <SearchField
        id="sermon-search"
        label="Filter preachers and sermons"
        placeholder="Spurgeon, grace, Reformation, Romans…"
        value={q}
        onChange={setQ}
        size="lg"
        count={
          q.trim()
            ? `${sermonCount} of ${TOTAL_SERMONS} sermons`
            : `${sermonLibrary.length} preachers · ${TOTAL_SERMONS} sermons`
        }
        className="max-w-2xl"
      />

      {shown.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            glyph="megaphone"
            title="No preacher or sermon matches that."
            action={
              <button type="button" className="btn btn-outline" onClick={() => setQ("")}>
                Show all {sermonLibrary.length} preachers
              </button>
            }
          >
            Try a name, a century, a tradition or a theme.
          </EmptyState>
        </div>
      ) : (
        <div className="mt-10 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
          <OnThisPage items={toc} title="Preachers" />

          <div className="mt-8 min-w-0 space-y-14 lg:mt-0">
            {shown.map(({ p, sermons }) => (
              <article key={p.id} id={p.id} className="scroll-mt-16 lg:scroll-mt-2">
                <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                  <div className="min-w-0">
                    <p className="eyebrow">
                      <Highlight text={p.tradition} query={q} />
                    </p>
                    <h2 className="mt-2 font-serif text-3xl leading-tight text-ink-900 md:text-4xl">
                      <Highlight text={p.name} query={q} />
                    </h2>
                    <p className="mt-1.5 text-sm text-ink-500">
                      <Highlight text={p.era} query={q} />
                    </p>
                  </div>
                  <a
                    href={p.archive.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm shrink-0"
                    aria-label={`${p.archive.label} (opens in a new tab)`}
                  >
                    {p.archive.label}
                    <ExternalIcon size={13} />
                  </a>
                </header>

                <p className="mt-4 max-w-[44rem] text-[1.0625rem] leading-[1.8] text-ink-800">
                  <Highlight text={p.bio} query={q} />
                </p>

                <ul className="mt-6 grid gap-3 md:grid-cols-2">
                  {sermons.map((s) => (
                    <li key={s.title}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="card card-hover group flex h-full flex-col p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame-500"
                        aria-label={`${s.title} — read at the archive (opens in a new tab)`}
                      >
                        {(s.preachedOn || s.year) && (
                          <span className="eyebrow">
                            {s.preachedOn && <span>{s.preachedOn}</span>}
                            {s.preachedOn && s.year && <span> · </span>}
                            {s.year && <span>{s.year}</span>}
                          </span>
                        )}
                        <span className="mt-1.5 flex items-start justify-between gap-3">
                          <span className="font-serif text-xl leading-snug text-ink-900 transition-colors group-hover:text-flame-700">
                            <Highlight text={s.title} query={q} />
                          </span>
                          <ExternalIcon size={15} className="mt-1.5 shrink-0 text-ink-400" />
                        </span>
                        <span className="mt-2 block text-sm leading-relaxed text-ink-700">
                          <Highlight text={s.blurb} query={q} />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
                {sermons.length < p.sermons.length && (
                  <p className="mt-3 text-xs text-ink-500">
                    Showing {sermons.length} of {p.sermons.length} sermons that match.
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <CopyLinkButton hash={p.id} done={`Link to ${p.name} copied`} />
                  <SaveButton
                    variant="pill"
                    href={`/sermon-library#${p.id}`}
                    title={p.name}
                    section="Sermon library"
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
