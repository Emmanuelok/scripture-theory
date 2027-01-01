import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { Page } from "@/components/ui/kit";
import EditionControls from "@/components/bible/EditionControls";
import { editionPath, type WorldEdition } from "@/lib/bible-catalogue";
import { worldEdition } from "@/lib/server/bible/editions";
import { packInfo } from "@/lib/server/bible/reader-pack";
import { hasNativeEdition, nativeEditionCredits } from "@/lib/server/bible/native-world";
import { khmerID, khmerInfo } from "@/lib/server/bible/khmer";
import { kikongoID, kikongoInfo } from "@/lib/server/bible/kikongo";
import OriginalPages from "@/components/bible/OriginalPages";
import KhmerPages from "@/components/bible/KhmerPages";
import { readEdition, type Run, type TextChapter } from "@/lib/server/bible/world";

type Props = {
  params: Promise<{ edition: string }>;
  searchParams: Promise<{ book?: string; chapter?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const edition = worldEdition((await params).edition);
  if (!edition) return {};
  return { title: `${edition.name} — ScriptureID`, description: `Read ${edition.name} in ${edition.language} on ScriptureID.` };
}

function runs(content: Run[]) {
  return content.map((piece, index) => {
    if (typeof piece === "string") return <Fragment key={index}>{piece}</Fragment>;
    if ("lineBreak" in piece) return <br key={index} />;
    if ("heading" in piece) return <strong key={index} className="my-3 block">{piece.heading}</strong>;
    if ("noteId" in piece) return (
      <sup key={index} className="mx-0.5 text-sm text-flame-700">
        <a id={`ref-${piece.noteId}`} href={`#note-${piece.noteId}`} aria-label={`Note ${piece.noteId + 1}`}>
          [{piece.noteId + 1}]
        </a>
      </sup>
    );
    return (
      <span key={index} className={piece.wordsOfJesus ? "text-flame-700" : undefined}
        style={piece.poem ? { paddingInlineStart: `${Math.min(4, piece.poem)}em` } : undefined}>
        {piece.text}
      </span>
    );
  });
}

function Chapter({ text }: { text: TextChapter }) {
  return (
    <>
      {text.content.map((block, index) => {
        if (block.type === "line_break") return <div key={index} className="h-2" />;
        if (block.type === "heading") return (
          <h3 key={index} className="mb-3 mt-7 text-[1.15em] font-semibold leading-snug">{runs(block.content)}</h3>
        );
        if (block.type === "hebrew_subtitle") return <p key={index} className="mb-3 italic">{runs(block.content)}</p>;
        if (block.type !== "verse") return null;
        return (
          <p id={`v${block.number}`} key={index} className="scroll-mt-28 whitespace-pre-wrap py-1 target:bg-flame-50">
            <sup className="me-2 select-none font-sans text-[0.64em] font-medium text-flame-700">
              <a href={`#v${block.number}`}>{block.number}{block.through && `–${block.through}`}</a>
            </sup>
            {runs(block.content)}
          </p>
        );
      })}
      {!!text.footnotes?.length && (
        <aside className="mt-8 space-y-2 border-t border-ink-200 pt-5 font-sans text-base leading-relaxed text-ink-600">
          <h3 className="font-semibold">Notes</h3>
          {text.footnotes.map(note => (
            <p key={note.noteId} id={`note-${note.noteId}`} className="scroll-mt-28 target:bg-flame-50">
              <a href={`#ref-${note.noteId}`} className="me-2 text-flame-700">[{note.noteId + 1}] ↑</a>{note.text}
            </p>
          ))}
        </aside>
      )}
    </>
  );
}

function Credits({ edition }: { edition: WorldEdition }) {
  const local = edition.id === khmerID ? khmerInfo : edition.id === kikongoID ? kikongoInfo : packInfo(edition.id);
  const source = hasNativeEdition(edition.id) ? "eBible.org • on-site copy" : ({ ao: "AO Lab", gb: "GetBible", sm: "Scrollmapper", pd: "Public Domain Bibles", nl: "BibleNLP", sc: "Scholion Bible" } as Record<string, string>)[edition.id.split("-")[0]];
  const cc = /^CC ([A-Z-]+) ([0-9./a-z]+)$/.exec(edition.license);
  return (
    <footer className="mt-10 space-y-1 border-t border-ink-200 py-6 text-sm leading-relaxed text-ink-600 [overflow-wrap:anywhere]">
      <p><bdi>{edition.name}</bdi> · <bdi>{edition.publisher}</bdi></p>
      <p>{edition.license} · {local?.source ?? source} · {edition.origin ?? edition.id}</p>
      {local && <>
        <p>{local.credit}</p>
        <p>Source edition · {local.reference}</p>
      </>}
      {nativeEditionCredits[edition.id] && <p>{nativeEditionCredits[edition.id]}</p>}
      {edition.id.startsWith("sc-oeb") && <p>In this edition 3 John 1:15 is included in verse 14, and Revelation 12:18 in 13:1.</p>}
      {cc && (
        <details className="pt-1">
          <summary className="cursor-pointer">Licence details</summary>
          <p className="mt-2">Creative Commons Attribution
            {cc[1].includes("NC") && " · NonCommercial"}
            {cc[1].includes("ND") && " · NoDerivatives"}
            {cc[1].includes("SA") && " · ShareAlike"} {cc[2]}. Text formatted for reading.</p>
          <p>creativecommons.org/licenses/{cc[1].toLowerCase()}/{cc[2]}/</p>
        </details>
      )}
    </footer>
  );
}

export default async function EditionPage({ params, searchParams }: Props) {
  const edition = worldEdition((await params).edition);
  if (!edition) notFound();
  const { book, chapter } = await searchParams;
  if ((book !== undefined && !/^[a-zA-Z0-9-]{1,40}$/.test(book)) ||
      (chapter !== undefined && !/^[1-9]\d{0,2}$/.test(chapter))) notFound();
  const page = await readEdition(edition, book, chapter).catch(() => undefined);
  if (page === null) notFound();
  return (
    <Page width="prose">
      <Link href="/bible/translations#editions" className="inline-flex min-h-11 items-center text-sm font-medium text-flame-700">
        ← All translations
      </Link>
      <header className="mt-4 [overflow-wrap:anywhere]">
        <p className="text-sm font-medium text-flame-700">{edition.language} · {edition.scope} · <bdi>{edition.abbrev}</bdi></p>
        <h1 lang={edition.iso} dir="auto" className="mt-3 font-display text-3xl leading-tight text-ink-900 sm:text-5xl">{edition.name}</h1>
        {edition.nameEn && <p className="mt-2 text-ink-600">{edition.nameEn}</p>}
      </header>
      {page ? (
        <EditionControls edition={edition.id} books={page.books} i={page.i} j={page.j} pageView={!!page.text.pages}>
          <article lang={edition.iso} dir={edition.rtl ? "rtl" : "ltr"}
            className="mt-8 font-serif leading-[1.85] text-ink-900 [overflow-wrap:anywhere]">
            <h2 className="mb-6 text-[1.5em] leading-tight">
              {page.books[page.i].name} {page.text.number}
            </h2>
            {page.text.pages?.parts ? (
              <OriginalPages key={page.i + "-" + page.j} first={page.text.pages.first} last={page.text.pages.last}
                parts={page.text.pages.parts} language="Kikongo" count={1210} />
            ) : page.text.pages ? <KhmerPages {...page.text.pages} /> : <Chapter text={page.text} />}
          </article>
        </EditionControls>
      ) : (
        <div role="alert" className="card mt-8 p-6">
          <p>This chapter is temporarily unavailable. Check your connection and try again.</p>
          <a className="btn btn-outline mt-4" href={editionPath(edition.id, book, chapter ? Number(chapter) : undefined)}>Try again</a>
        </div>
      )}
      <Credits edition={edition} />
    </Page>
  );
}
