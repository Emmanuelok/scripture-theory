"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/bible/icons";
import Stage from "@/components/ui/Stage";
import { prayerFor } from "@/data/pray-for-them";
import { calendarDay, dayOfYearUTC, localDayKey } from "@/lib/date-helpers";
import { useProfile, type PrayingForRecord } from "@/lib/profile";
import { useToday } from "@/lib/useToday";
import { glass } from "@/lib/windows";

const MOST = 12;

/** The people someone carries, by name, with a prayer from Scripture to pray over each. */
export default function PrayingForList() {
  const { profile, update, mounted } = useProfile();
  const now = useToday();
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [at, setAt] = useState<number | null>(null);

  const all = profile.prayingFor ?? [];
  // Names being rejoiced in live on Me, where the fuller view is.
  const list = all.filter((p) => p.status !== "rejoicing-in");
  const today = localDayKey(now);
  const doy = dayOfYearUTC(calendarDay(now));
  const change = (id: string, f: (p: PrayingForRecord) => PrayingForRecord) => update({ prayingFor: all.map((p) => (p.id === id ? f(p) : p)) });
  const prayed = (id: string) => change(id, (p) => (p.prayedAt.at(-1) === today ? p : { ...p, prayedAt: [...p.prayedAt, today] }));

  function add() {
    const trimmed = name.trim();
    if (!trimmed || list.length >= MOST) return;
    update({ prayingFor: [...all, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: trimmed, note: note.trim() || undefined, addedAt: new Date().toISOString(), prayedAt: [], status: "walking-with" }] });
    setName("");
    setNote("");
  }

  if (!mounted) return null;
  return (
    <section className="names nave" data-theme="dark" aria-labelledby="names-h">
      <div className="names-top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={glass("name-book")} alt="" width={600} height={800} loading="lazy" />
        <div>
          <h2 id="names-h" className="font-display text-4xl leading-tight text-white md:text-5xl">Pray for them by name</h2>
          <p className="mt-3 max-w-xl text-lg text-white/80">{list.length ? "Each name has a prayer from Scripture for today." : "Three to five people is a good number to begin with. A first name is enough."}</p>
          {list.length > 0 && <button type="button" className="btn btn-primary btn-lg mt-6" onClick={() => setAt(0)}>Pray through them</button>}
        </div>
      </div>
      {list.length > 0 && (
        <ul className="names-list">
          {list.map((p, i) => {
            const done = p.prayedAt.at(-1) === today;
            return (
              <li key={p.id} data-done={done || undefined}>
                <div className="min-w-0 flex-1">
                  <button type="button" className="names-name" onClick={() => setAt(i)}>{p.name}</button>
                  <p className="text-base text-white/75">
                    {p.note ?? `Pray ${prayerFor(doy, i).ask}.`}
                    {p.sharedAt && <span className="text-[rgb(var(--gold))]"> You have shared the gospel with them.</span>}
                  </p>
                </div>
                <button type="button" className={`btn ${done ? "btn-primary" : "btn-night"}`} aria-pressed={done} onClick={() => prayed(p.id)}>{done ? "Prayed today" : "I prayed"}</button>
                <details className="names-more">
                  <summary aria-label={`More for ${p.name}`}>More</summary>
                  <div className="flex flex-wrap gap-2.5 pt-3">
                    {!p.sharedAt && <button type="button" className="btn btn-night btn-sm" onClick={() => change(p.id, (x) => ({ ...x, sharedAt: new Date().toISOString() }))}>I shared the gospel with them</button>}
                    <button type="button" className="btn btn-night btn-sm" onClick={() => change(p.id, (x) => ({ ...x, status: "rejoicing-in", metJesusAt: new Date().toISOString() }))}>They met Jesus</button>
                    <button type="button" className="btn btn-night btn-sm" onClick={() => { if (window.confirm(`Take ${p.name} off your list?`)) update({ prayingFor: all.filter((x) => x.id !== p.id) }); }}>Take off the list</button>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
      {list.length < MOST && (
        <form className="names-add" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <label>Name<input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="A first name is enough" autoComplete="off" /></label>
          <label>What to pray for, if you like<input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Her exams in June" autoComplete="off" /></label>
          <button type="submit" className={`btn ${list.length ? "btn-night" : "btn-primary"}`} disabled={!name.trim()}>Add them</button>
        </form>
      )}
      <p className="mt-5 text-base text-white/70">These names stay on this device unless you turn on sync, and then they are locked before they leave it. <Link href="/me" className="link-underline text-[rgb(var(--gold))]">See everyone</Link></p>
      {at !== null && list[at] && <PrayOver list={list} start={at} doy={doy} onPrayed={prayed} onClose={() => setAt(null)} />}
    </section>
  );
}

/** One name fills the screen, with a prayer to say over it. */
function PrayOver({ list, start, doy, onPrayed, onClose }: { list: PrayingForRecord[]; start: number; doy: number; onPrayed: (id: string) => void; onClose: () => void }) {
  const [i, setI] = useState(start);
  const p = list[i], prayer = prayerFor(doy, i), last = i === list.length - 1;
  const amen = () => { onPrayed(p.id); if (last) onClose(); else setI(i + 1); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowLeft") setI((n) => Math.max(0, n - 1)); if (e.key === "ArrowRight") setI((n) => Math.min(list.length - 1, n + 1)); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [list.length]);
  return (
    <Stage label={`Pray for ${p.name}`} onClose={onClose} className="walk">
      <header className="walk-top">
        <button type="button" className="stage-btn" onClick={onClose}><Icon id="close" size={20} /><span className="sr-only">Leave</span></button>
        <p className="flex-1 font-display text-lg text-white">{i + 1} of {list.length}</p>
      </header>
      <div className="walk-body">
        <div className="walk-words flex flex-col justify-center" key={p.id} tabIndex={0} aria-live="polite">
          <p className="walk-small">Pray for</p>
          <p className="walk-name">{p.name}</p>
          {p.note && <p className="walk-ask">{p.note}</p>}
          <p className="walk-big mt-8" style={{ fontSize: "clamp(1.35rem, 5vw, 2.1rem)" }}>{prayer.text}</p>
          <p className="walk-small mt-3">{prayer.ref}</p>
        </div>
      </div>
      <footer className="walk-foot">
        <button type="button" className="walk-back" disabled={i === 0} onClick={() => setI(i - 1)}><Icon id="arrow-left" size={22} /><span className="sr-only">Back</span></button>
        <p className="self-center text-center text-[15px] text-white/75">Pray it in your own words too.</p>
        <button type="button" className="walk-next" onClick={amen}>Amen <Icon id="arrow-right" size={20} /></button>
      </footer>
    </Stage>
  );
}
