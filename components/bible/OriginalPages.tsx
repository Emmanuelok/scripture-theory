"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";

type Part = { url: string; first: number; last: number };
type Props = { first: number; last: number; language: string; count: number; parts: Part[] };

export default function OriginalPages({ first, last, language, count, parts }: Props) {
  const [page, setPage] = useState(first);
  const [zoom, setZoom] = useState(1);
  const part = parts.find(p => p.first <= page && p.last >= page);
  if (!part) return <p role="alert">This page is unavailable.</p>;
  const localNumber = page - part.first + 1;
  const single = part.first === 1 && part.last === count;
  return (
    <div className="space-y-3 font-sans text-sm" lang="en">
      <p>{single ? "The publisher’s pages preserve the Khmer script." : "Read the original 1905 scan. Only the section you open is downloaded."} Two chapters may share a page.</p>
      <a className="inline-block break-words font-semibold text-flame-700 underline" href={part.url + "#page=" + localNumber}>
        {single ? "Open the full Bible on ScriptureID (PDF, 6 MB)" : "Open pages " + part.first + "–" + part.last + " on ScriptureID (PDF)"}
      </a>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Original pages">
        <button className="btn btn-outline min-h-11 disabled:opacity-40" disabled={page <= first}
          onClick={() => setPage(page - 1)} aria-label="Previous page">←</button>
        <span aria-live="polite">Page {page} of {count}</span>
        <button className="btn btn-outline min-h-11 disabled:opacity-40" disabled={page >= last}
          onClick={() => setPage(page + 1)} aria-label="Next page">→</button>
        <button className="btn btn-outline min-h-11" aria-label="Change page zoom"
          onClick={() => setZoom(zoom >= 3 ? 1 : zoom + 0.5)}>Zoom {zoom * 100}%</button>
      </div>
      <PartViewer key={part.url} part={part} page={page} zoom={zoom} language={language} />
    </div>
  );
}

// The key changes at part boundaries. Never show a canvas from a previous file
// while loading the next one, even if both files contain the same page number.
function PartViewer({ part, page, zoom, language }: { part: Part; page: number; zoom: number; language: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [rendered, setRendered] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    let close: (() => void) | undefined;
    async function load() {
      const pdf = await import("pdfjs-dist");
      if (!active) return;
      pdf.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
      const task = pdf.getDocument({ url: part.url, wasmUrl: "/pdfjs/wasm/", isEvalSupported: false });
      close = () => { void task.destroy(); };
      const result = await task.promise;
      if (result.numPages !== part.last - part.first + 1) throw Error("Wrong page count");
      if (active) setDoc(result);
    }
    load().catch(() => { if (active) setFailed(true); });
    return () => { active = false; close?.(); };
  }, [part.url, part.first, part.last]);
  useEffect(() => {
    if (!doc) return;
    let active = true;
    let task: RenderTask | undefined;
    const draw = async () => {
      const source = await doc.getPage(page - part.first + 1);
      const target = canvas.current;
      if (!active || !target) return;
      const viewport = source.getViewport({ scale: 1800 / source.getViewport({scale: 1}).width });
      target.width = Math.ceil(viewport.width);
      target.height = Math.ceil(viewport.height);
      task = source.render({ canvas: target, viewport });
      await task.promise;
      if (active) setRendered(page);
    };
    draw().catch(() => { if (active) setFailed(true); });
    return () => { active = false; task?.cancel(); };
  }, [doc, page, part.first]);
  return failed ? <p role="alert">Open the PDF above to read the original page.</p> : (
    <div className="overflow-auto rounded-lg border border-ink-200 bg-white">
      {rendered !== page && <p role="status" className="p-4 text-black">Loading the original page…</p>}
      <canvas ref={canvas} role="img" aria-label={language + " Bible, page " + page}
        className="block h-auto max-w-none" style={{ width: zoom * 100 + "%", visibility: rendered === page ? "visible" : "hidden" }} />
    </div>
  );
}
