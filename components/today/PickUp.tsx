"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { localDayKey } from "@/lib/date-helpers";
import { chosen, nextSteps, type LastRead, type PutAway } from "@/lib/next-steps";
import { useProfile } from "@/lib/profile";
import { loadRecents } from "@/lib/recents";
import { SLOT_CHANGE_EVENT, slotKey } from "@/lib/slots";
import { useToday } from "@/lib/useToday";
import { glass } from "@/lib/windows";

const AWAY = "scripture-theory-not-now";
const parse = <T,>(key: string, none: T): T => { try { return (JSON.parse(localStorage.getItem(slotKey(key)) ?? "null") as T | null) ?? none; } catch { return none; } };
type Held = { progress: Record<string, number[]>; lastRead: LastRead | null; opened: string[]; newsSeen: string | null; away: PutAway };

function look(): Held {
  let newsSeen: string | null = null;
  try { newsSeen = localStorage.getItem("scripture-theory-changelog-seen"); } catch {}
  const last = parse<LastRead | null>("scripture-theory-last-read", null);
  return { progress: parse("scripture-theory-progress", {}), lastRead: last?.bookId && last.chapter ? last : null, opened: loadRecents().map((r) => r.href.replace(/[?#].*/, "")), newsSeen, away: parse(AWAY, {}) };
}

/** "Where to next": one step large, the others beside it, each with its reason and a way to say not now. */
export default function PickUp() {
  const now = useToday();
  const { profile, mounted } = useProfile();
  const [held, setHeld] = useState<Held | null>(null);
  const [undo, setUndo] = useState<string | null>(null);
  useEffect(() => {
    const again = () => setHeld(look());
    again();
    window.addEventListener("focus", again);
    window.addEventListener(SLOT_CHANGE_EVENT, again);
    return () => { window.removeEventListener("focus", again); window.removeEventListener(SLOT_CHANGE_EVENT, again); };
  }, []);

  const day = localDayKey(now);
  const steps = useMemo(() => (held && mounted ? nextSteps({ profile, now, ...held }) : []), [held, mounted, profile, now]);
  const list = useMemo(() => (held ? chosen(steps, held.away, day) : []), [steps, held, day]);
  const keep = useCallback((away: PutAway) => {
    // days that have passed are let go, so the note never grows
    const next = Object.fromEntries(Object.entries(away).filter(([, d]) => d > day));
    try { localStorage.setItem(slotKey(AWAY), JSON.stringify(next)); } catch {}
    setHeld((h) => h && { ...h, away: next });
  }, [day]);
  const notNow = (id: string, rest: number) => {
    const back = new Date(now);
    back.setDate(back.getDate() + rest);
    keep({ ...held?.away, [id]: localDayKey(back) });
    setUndo(id);
  };

  if (!list.length) return null;
  const [lead, ...others] = list;
  return (
    <section aria-labelledby="next-h">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="next-h" className="font-display text-4xl leading-tight text-ink-900 md:text-6xl">Where to next</h2>
        <p role="status" className="min-h-[1.6rem] text-base text-ink-600">
          {undo && <>Put away for now. <button type="button" className="link-underline text-flame-700" onClick={() => { const rest = { ...held?.away }; delete rest[undo]; keep(rest); setUndo(null); }}>Bring it back</button></>}
        </p>
      </div>
      <article className="next-lead nave" data-theme="dark" key={lead.id}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={glass(lead.glass)} alt="" width={600} height={800} />
        <div className="next-words">
          <h3 className="text-balance font-display text-[2rem] leading-[1.08] text-white md:text-5xl">{lead.title}</h3>
          <p className="mt-3 max-w-xl text-lg text-white/85">{lead.why}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href={lead.href} className="btn btn-primary btn-lg">{lead.cta}</Link>
            <button type="button" className="btn btn-night btn-lg" onClick={() => notNow(lead.id, lead.rest)}>Not now</button>
          </div>
        </div>
      </article>
      {others.length > 0 && (
        <ul className="next-row">
          {others.map((s) => (
            <li key={s.id}>
              <Link href={s.href} className="next-tile">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={glass(s.glass)} alt="" width={600} height={800} loading="lazy" />
                <span className="next-title">{s.title}</span>
                <span className="next-why">{s.why}</span>
              </Link>
              <button type="button" className="next-away" onClick={() => notNow(s.id, s.rest)}>Not now<span className="sr-only">: {s.title}</span></button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
