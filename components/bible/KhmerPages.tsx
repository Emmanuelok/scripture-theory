"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";

const url = "/scripture/khmer-ulb.pdf";
type PageRange = { first: number; last: number };

export default function KhmerPages({ first, last }: PageRange) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let close: (() => void) | undefined;
    async function load() {
      const pdf = await import("pdfjs-dist");
      if (!active) return;
      pdf.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
      const task = pdf.getDocument({ url, isEvalSupported: false });
      close = () => { void task.destroy(); };
      const result = await task.promise;
      if (active) setDoc(result);
    }
    load().catch(() => { if (active) setFailed(true); });
    return () => { active = false; close?.(); };
  }, []);

  return (
    <div className="space-y-3 font-sans text-sm" lang="en">
      <p>The publisher’s pages preserve the Khmer script. Two chapters may share a page.</p>
      <a className="inline-block break-words font-semibold text-flame-700 underline" href={url + "#page=" + first}>
        Open the full Bible on ScriptureID (PDF, 6 MB)
      </a>
      {failed ? <p role="alert">The page viewer could not start. Open the PDF above to read this chapter.</p> :
        doc ? <PrintedPage key={first + "-" + last} doc={doc} first={first} last={last} /> :
        <p role="status">Loading the original pages…</p>}
    </div>
  );
}

function PrintedPage({ doc, first, last }: PageRange & { doc: PDFDocumentProxy }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [page, setPage] = useState(first);
  const [zoom, setZoom] = useState(1);
  const [rendered, setRendered] = useState(0);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    let task: RenderTask | undefined;
    const draw = async () => {
      const source = await doc.getPage(page);
      const target = canvas.current;
      if (!active || !target) return;
      const viewport = source.getViewport({ scale: 1800 / source.getViewport({scale: 1}).width });
      target.width = Math.ceil(viewport.width);
      target.height = Math.ceil(viewport.height);
      task = source.render({ canvas: target, viewport });
      await task.promise;
      if (active) setRendered(page);
    };
    draw().catch(() => { if (active) setError(true); });
    return () => { active = false; task?.cancel(); };
  }, [doc, page]);
  return (
    <>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Original pages">
        <button className="btn btn-outline min-h-11 disabled:opacity-40" disabled={page <= first}
          onClick={() => setPage(page - 1)} aria-label="Previous page">←</button>
        <span aria-live="polite">Page {page} of {doc.numPages}</span>
        <button className="btn btn-outline min-h-11 disabled:opacity-40" disabled={page >= last}
          onClick={() => setPage(page + 1)} aria-label="Next page">→</button>
        <button className="btn btn-outline min-h-11" aria-label="Change page zoom"
          onClick={() => setZoom(zoom >= 3 ? 1 : zoom + 0.5)}>Zoom {zoom * 100}%</button>
      </div>
      {error ? <p role="alert">Open the PDF above to read the original page.</p> :
        <div className="overflow-auto rounded-lg border border-ink-200 bg-white">
          {rendered !== page && <p role="status" className="p-4 text-black">Loading page {page}…</p>}
          <canvas ref={canvas} role="img" aria-label={"Khmer Bible, page " + page}
            className="block h-auto max-w-none" style={{ width: zoom * 100 + "%", visibility: rendered === page ? "visible" : "hidden" }} />
        </div>}
    </>
  );
}
