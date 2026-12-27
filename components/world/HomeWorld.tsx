"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import NationFlag from "@/components/NationFlag";

const Globe = dynamic(() => import("@/components/globe/Globe"), { ssr: false });

/** The globe on the front page. It is fetched only when somebody scrolls near it. */
export default function HomeWorld({ country }: { country: { iso: string; name: string; at: [number, number]; day: number; of: number } }) {
  const box = useRef<HTMLDivElement>(null), [near, setNear] = useState(false), focus = useMemo(() => ({ at: country.at, zoom: 1, key: country.iso }), [country]);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "400px" });
    io.observe(box.current!); return () => io.disconnect();
  }, []);
  return (
    <section data-theme="dark" className="home-world nave text-ink-900" aria-labelledby="world-title">
      <div className="home-world-globe" ref={box}>{near && <Globe day gold={country.iso} focus={focus} from={[country.at[0] - 110, 10]} label={`A globe with ${country.name} in gold.`} className="h-full w-full" />}</div>
      <div className="home-world-words">
        <h2 id="world-title" className="text-4xl leading-[1.02] text-white md:text-6xl">Pray for the world</h2>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-700">Pray for one country each day, and for the situations in today&rsquo;s news.</p>
        <Link href="/pray/nations" className="group mt-7 flex items-center gap-4">
          <NationFlag iso={country.iso} alt="" className="h-14 w-20 shrink-0 border-2 border-[#0d0b0a]" />
          <span className="min-w-0"><span className="block text-[15px] text-ink-700">Today&rsquo;s country, day {country.day} of {country.of}</span><span className="block font-display text-3xl leading-tight text-gold group-hover:underline md:text-4xl">{country.name}</span></span>
        </Link>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/pray/nations" className="btn btn-primary">Pray for {country.name}</Link>
          <Link href="/pray/live" className="btn btn-night">See the news globe</Link>
        </div>
      </div>
    </section>
  );
}
