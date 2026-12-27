"use client";

import Link from "next/link";
import { useState } from "react";
import type { CarryPath } from "@/data/carry";
import { glass } from "@/lib/windows";
import CarryStage from "./CarryStage";
import EncourageStage from "./EncourageStage";

/** "What are you carrying?" Sixteen windows, each opening a whole path. */
export default function CarryWall({ paths }: { paths: CarryPath[] }) {
  const [open, setOpen] = useState<CarryPath | "encourage" | null>(null);
  return (
    <section className="mt-14" aria-labelledby="carry-h">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <h2 id="carry-h" className="font-display text-4xl leading-tight text-ink-900 md:text-6xl">What are you carrying?</h2>
        <button type="button" className="btn btn-primary btn-lg" onClick={() => setOpen("encourage")}>Encourage me</button>
      </div>
      <ul className="carry-wall">
        {paths.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => setOpen(p)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={glass(p.glass)} alt="" width={600} height={800} loading="lazy" />
              <span>{p.label}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-base text-ink-600">
        Each opens a reading, a prayer and one thing to do. Or look through <Link href="/resources/topical-index" className="link-underline text-flame-700">every topic</Link>.
      </p>
      {open === "encourage" && <EncourageStage onClose={() => setOpen(null)} />}
      {open && open !== "encourage" && <CarryStage path={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
