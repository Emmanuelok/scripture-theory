"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { editionPath } from "@/lib/bible-catalogue";
import type { BookChoice } from "@/lib/server/bible/world";

export default function EditionControls({
  edition, books, i, j, children, pageView,
}: {
  edition: string;
  books: BookChoice[];
  i: number;
  j: number;
  children: ReactNode;
  pageView?: boolean;
}) {
  const router = useRouter();
  const [size, setSize] = useState(1);
  const book = books[i];
  const chapter = book.chapters[j];
  const previous = j ? [i, j - 1] : i ? [i - 1, books[i - 1].chapters.length - 1] : null;
  const next = j + 1 < book.chapters.length ? [i, j + 1] : i + 1 < books.length ? [i + 1, 0] : null;
  function neighbor(position: number[] | null, label: string) {
    if (!position) return <span />;
    const target = books[position[0]];
    const n = target.chapters[position[1]];
    return (
      <Link href={editionPath(edition, target.id, n)} prefetch={false}
        className="btn btn-outline min-h-12 min-w-0 flex-col gap-1 whitespace-normal py-3 text-center">
        <span className="text-sm">{label}</span>
        <bdi className="text-base [overflow-wrap:anywhere]">{target.name} {n}</bdi>
      </Link>
    );
  }
  return (
    <>
      <div className="mt-6 flex flex-wrap items-end gap-3 border-y border-ink-200 py-4">
        <label className="min-w-0 flex-[3_1_9rem] text-sm text-ink-600">
          Book
          <select dir="auto" value={book.id} className="input mt-1 w-full text-base"
            onChange={event => router.push(editionPath(edition, event.target.value))}>
            {books.map(b => <option key={b.id} value={b.id} dir="auto">{b.name}</option>)}
          </select>
        </label>
        <label className="min-w-0 flex-[1_1_6rem] text-sm text-ink-600">
          Chapter
          <select value={chapter} className="input mt-1 w-full text-base"
            onChange={event => router.push(editionPath(edition, book.id, Number(event.target.value)))}>
            {book.chapters.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        {!pageView && <div className="flex gap-1" role="group" aria-label="Text size">
          <button type="button" aria-label="Smaller text" disabled={size <= 0} className="btn btn-outline h-12 px-3 disabled:opacity-40"
            onClick={() => setSize(Math.max(0, size - 1))}>A−</button>
          <button type="button" aria-label="Larger text" disabled={size >= 4} className="btn btn-outline h-12 px-3 disabled:opacity-40"
            onClick={() => setSize(Math.min(4, size + 1))}>A+</button>
        </div>}
      </div>
      <div style={{ fontSize: `${1.125 + size * 0.1875}rem` }}>{children}</div>
      <nav aria-label="Read another chapter" className="mt-10 grid grid-cols-2 gap-3">
        {neighbor(previous, "← Previous")}
        {neighbor(next, "Next →")}
      </nav>
    </>
  );
}
