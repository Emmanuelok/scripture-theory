"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import PracticeFocus from "@/components/practice/PracticeFocus";
import { usePracticeBegin } from "@/components/practice/PracticeBegin";
import { DEFAULT_TRANSLATION, translations, type TranslationId } from "@/data/bible/translations";
import { offices, whichOfficeNow, officeIntro, type Office, type OfficeId } from "@/data/hours";
import { chosenTranslation } from "@/lib/bible-reading";
import { richChapter } from "@/lib/bible-study";
import { hoursCalendar, OFFICE_LENGTHS, OFFICE_ROOM, prayerOfTheWeek, psalmsFor, readingFor, songFor, type OfficeMinutes, type Span } from "@/lib/office";
import { referenceHref } from "@/lib/reference";
import { slotKey } from "@/lib/slots";
import { useToday } from "@/lib/useToday";
import { fit, nameOf, piecesOf, type Piece } from "@/lib/walk";
import { glass } from "@/lib/windows";

const noSubscription = () => () => {};
const all = Object.keys(translations) as TranslationId[];
const GLASS: Record<OfficeId, string> = { morning: "sun-wings", midday: "day-sky", evening: "lamp-stand", night: "stars" };
const TIMES: Record<OfficeId, string> = { morning: "06:30", midday: "12:00", evening: "18:00", night: "21:30" };
const CHOICE = "scripture-theory-hours";
type Choice = { minutes: OfficeMinutes; together: boolean };
type Read = { pieces: Piece[]; name: string; rest: Piece | null };
type Loaded = { key: string; psalms: Read[]; reading: Read | null; song: { name: string; read: Read } | null };

const part = (o: Office, kind: string) => o.parts.find((p) => p.kind === kind)!;

export default function HoursView() {
  // The hour is the reader's, not the server's — it is only known in the browser.
  const now = useSyncExternalStore<OfficeId | null>(noSubscription, whichOfficeNow, () => null);
  const today = useToday();
  const [picked, setPicked] = useState<OfficeId | null>(null);
  const [choice, setChoice] = useState<Choice>({ minutes: 8, together: false });
  const [bible, setBible] = useState<TranslationId>(DEFAULT_TRANSLATION);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  useEffect(() => {
    setBible(chosenTranslation(all));
    try {
      const c = JSON.parse(localStorage.getItem(slotKey(CHOICE)) ?? "null") as Choice | null;
      if (c && (OFFICE_LENGTHS as readonly number[]).includes(c.minutes)) setChoice({ minutes: c.minutes, together: Boolean(c.together) });
    } catch {}
  }, []);
  const choose = (c: Choice) => { setChoice(c); setAt(0); try { localStorage.setItem(slotKey(CHOICE), JSON.stringify(c)); } catch {} };

  const id = picked ?? now ?? offices[0].id;
  const office = offices.find((o) => o.id === id) ?? offices[0];
  const { minutes, together } = choice;
  const t = translations[bible];
  const loaded = useOffice(now ? { id, date: today, minutes, bible } : null);
  const week = useMemo(() => prayerOfTheWeek(today), [today]);
  const screens = useMemo(() => screensOf(office, loaded, { minutes, together, lang: t.iso, dir: t.dir, bible: t.nameEn, week }), [office, loaded, minutes, together, t, week]);

  const pray = (o: OfficeId) => { if (o !== id) setAt(0); setPicked(o); setOpen(true); };
  // "Begin" in the page header prays the office for this hour.
  usePracticeBegin(() => pray(whichOfficeNow()));
  const i = Math.min(at, screens.length - 1);

  return (
    <div>
      <section className="hours-hall nave" data-theme="dark" aria-label="The four prayers">
        <ul className="hours-row">
          {offices.map((o) => (
            <li key={o.id}>
              <button type="button" aria-pressed={id === o.id} onClick={() => { setPicked(o.id); setAt(0); }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={glass(GLASS[o.id])} alt="" width={600} height={800} />
                <span className="font-display">{o.name.replace(" Prayer", "")}</span>
                {o.id === now && <span className="hours-now">Now</span>}
              </button>
            </li>
          ))}
        </ul>
        <div className="hours-card">
          <h2 className="font-display text-4xl leading-tight text-white md:text-6xl">{office.name}</h2>
          <p className="mt-2 text-lg text-white/80">{office.altName}. {office.description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-2.5" role="group" aria-label="How long">
            {OFFICE_LENGTHS.map((m) => <button key={m} type="button" className={`chip ${minutes === m ? "chip-active" : ""}`} aria-pressed={minutes === m} onClick={() => choose({ ...choice, minutes: m })}>{m} minutes</button>)}
            <button type="button" className={`chip ${together ? "chip-active" : ""}`} aria-pressed={together} onClick={() => choose({ ...choice, together: !together })}>With others</button>
          </div>
          <dl className="hours-today">
            {loaded ? (
              <>
                <Row label={loaded.psalms.length > 1 ? "Psalms" : "Psalm"}>{loaded.psalms.map((p) => p.name.replace(/^Psalms? /, "")).join(", ")}</Row>
                {loaded.reading && <Row label="Reading">{loaded.reading.name}</Row>}
                {loaded.song && <Row label="Song">{loaded.song.name}</Row>}
                {OFFICE_ROOM[minutes].collect && <Row label="Prayer of the week">{week.name}</Row>}
              </>
            ) : <Row label="Today">Opening the psalms</Row>}
          </dl>
          <button type="button" className="btn btn-primary btn-lg mt-7" disabled={!loaded} onClick={() => pray(id)}>{at > 0 ? "Go on praying" : "Begin"}</button>
        </div>
      </section>

      <details className="hours-more">
        <summary>Read it on one page</summary>
        <div className="space-y-12 pb-10 pt-4">{screens.map((s, n) => <div key={n}>{s.body}</div>)}</div>
      </details>
      <Reminders />
      <details className="hours-more">
        <summary>Where these prayers come from</summary>
        <div className="max-w-prose space-y-4 pb-8 pt-2 text-lg leading-relaxed text-ink-800">
          {officeIntro.body.map((p, n) => <p key={n}>{p}</p>)}
          <p>All 150 psalms are prayed in thirty days, in the round that prayer books have used since 1549. In the morning the Old Testament is read through in two years, without 49 chapters that are mostly lists, measurements or hard to meet with a child beside you. In the evening the New Testament is read every year. The prayer of the week is from The Book of Common Prayer (1979), which its church gave to the public domain.</p>
        </div>
      </details>

      <PracticeFocus
        open={open}
        practice={office.name}
        glass={GLASS[id]}
        bible={t.iso}
        steps={screens.map((s) => s.label)}
        index={i}
        onIndex={setAt}
        onLeave={() => setOpen(false)}
        onFinish={() => { setOpen(false); setAt(0); }}
        nextLabel={screens[i].amen ? "Amen" : "Next"}
        finishLabel="Amen"
      >
        {screens[i].body}
      </PracticeFocus>
    </div>
  );
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => <div><dt>{label}</dt><dd>{children}</dd></div>;

/** Fetches the passages of one hour and cuts them to the minutes. */
function useOffice(want: { id: OfficeId; date: Date; minutes: OfficeMinutes; bible: TranslationId } | null): Loaded | null {
  const [got, setGot] = useState<Loaded | null>(null);
  const key = want ? [want.id, want.date.toDateString(), want.minutes, want.bible].join("|") : "";
  useEffect(() => {
    if (!want) return;
    const ctl = new AbortController();
    const { id, date, minutes, bible } = want, room = OFFICE_ROOM[minutes];
    const get = async (s: Span): Promise<Piece[]> => { const r = await richChapter(bible, s.book, s.chapter, ctl.signal); return r ? piecesOf(s.book, s.chapter, r.blocks, s.from, s.to) : []; };
    void (async () => {
      const psalms: Read[] = [];
      let left = room.psalm;
      for (const s of psalmsFor(id, date)) {
        if (left <= 0 && psalms.length) break;
        const pieces = await get(s);
        if (!pieces.length) continue;
        const f = fit(pieces, Math.max(left, 1));
        psalms.push({ pieces: f.pieces, name: nameOf(f.pieces), rest: f.rest });
        left -= f.pieces.reduce((n, p) => n + p.words, 0);
        if (f.rest) break;
      }
      const spans = room.reading ? readingFor(id, date) : [];
      const pieces = (await Promise.all(spans.map(get))).flat();
      const f = pieces.length ? fit(pieces, room.reading) : null;
      const song = room.song || (id === "night" && minutes > 3) ? songFor(id, date) : null;
      const sung = song ? await get(song.span) : [];
      if (ctl.signal.aborted) return;
      setGot({ key, psalms, reading: f && { pieces: f.pieces, name: nameOf(f.pieces), rest: f.rest }, song: song && sung.length ? { name: song.name, read: { pieces: sung, name: nameOf(sung), rest: null } } : null });
    })();
    return () => ctl.abort();
    // everything it depends on is in the key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return got?.key === key ? got : null;
}

type Screen = { label: string; body: ReactNode; amen?: boolean };
function screensOf(o: Office, got: Loaded | null, w: { minutes: OfficeMinutes; together: boolean; lang: string; dir: string; bible: string; week: { name: string; text: string } }): Screen[] {
  const room = OFFICE_ROOM[w.minutes], out: Screen[] = [];
  const said = (label: string, text: string, ref?: string, amen = false) => out.push({ label, amen, body: <Said title={label} text={text} reference={ref} together={w.together} answer={amen} /> });
  const passage = (label: string, r: Read, title: string, by: "verse" | "one") =>
    r.pieces.forEach((p, n) => out.push({ label, body: <Passage piece={p} title={n ? null : title} foot={n === r.pieces.length - 1 ? { bible: w.bible, rest: r.rest } : null} lang={w.lang} dir={w.dir} answer={w.together && by === "verse"} hint={!out.some((x) => x.label.startsWith("Psalm"))} /> }));
  const opening = part(o, "opening");
  said(opening.label, opening.text, opening.ref);
  if (o.id === "night" && w.minutes > 3) { const c = o.parts.find((p) => p.label === "Confession"); if (c) said(c.label, c.text, undefined, true); }
  if (got) for (const p of got.psalms) passage(p.name, p, p.name, "verse");
  else { const p = part(o, "psalm"); said(p.label, p.text, p.ref); }
  const short = part(o, "scripture");
  if (got?.reading) passage("Reading", got.reading, got.reading.name, "one"); else said("A word to keep", short.text, short.ref);
  if (room.quiet) out.push({ label: "Quiet", body: <Quiet secs={room.quiet} key={`${o.id}${w.minutes}`} /> });
  if (got?.song) passage(got.song.name, got.song.read, got.song.name, "verse");
  out.push({ label: "Your own prayers", amen: true, body: <Own together={w.together} /> });
  if (room.collect) said(`Prayer of the week: ${w.week.name}`, w.week.text, undefined, true);
  const prayers = o.parts.filter((p) => p.kind === "prayer" && p.label !== "Confession");
  for (const p of prayers) said(p.label, p.text, p.ref, true);
  const lord = part(o, "lords-prayer");
  out.push({ label: lord.label, amen: true, body: <Said title={lord.label} text={lord.text} reference={lord.ref} together={w.together} all /> });
  const end = part(o, "blessing");
  said(end.label, end.text, end.ref);
  return out;
}

function Said({ title, text, reference, together, answer = false, all = false }: { title: string; text: string; reference?: string; together: boolean; answer?: boolean; all?: boolean }) {
  const href = reference ? referenceHref(reference) : null;
  const split = together && answer && / Amen\.$/.test(text);
  return (
    <div>
      <h3 className="office-title">{title}</h3>
      {together && <p className="office-who">{all ? "Everyone" : "One voice"}</p>}
      <p className="office-words">{split ? text.replace(/ Amen\.$/, "") : text}</p>
      {split && <><p className="office-who mt-5">Everyone</p><p className="office-words office-all">Amen.</p></>}
      {reference && <p className="mt-5 text-base text-ink-600" data-quiet>{href ? <Link href={href} className="link-underline">{reference}</Link> : reference}</p>}
    </div>
  );
}

/** A psalm with others is prayed verse by verse, one voice and then everyone. */
function Passage({ piece, title, foot, lang, dir, answer, hint }: { hint: boolean; piece: Piece; title: string | null; foot: { bible: string; rest: Piece | null } | null; lang: string; dir: string; answer: boolean }) {
  const verses: { v: number; lines: string[]; poetry: boolean }[] = [];
  for (const l of piece.lines) { const last = verses[verses.length - 1]; if (last?.v === l.v) last.lines.push(l.t); else verses.push({ v: l.v, lines: [l.t], poetry: l.poetry }); }
  const joined = !verses.some((x) => x.poetry) && !answer;
  const gap = /^(zh|ja)/.test(lang) ? "" : " ";
  return (
    <div>
      {title && <h3 className="office-title">{title}</h3>}
      {answer && hint && <p className="office-who" data-quiet>One voice reads the white verses, everyone the gold.</p>}
      <div lang={lang} dir={dir} className="office-words">
        {joined ? (
          <p>{verses.map((x) => <span key={x.v}><sup>{x.v}</sup>{x.lines.join(gap)}{gap}</span>)}</p>
        ) : verses.map((x) => (
          <p key={x.v} className={answer && x.v % 2 === 0 ? "office-all" : undefined}>
            <sup>{x.v}</sup>{x.lines.map((l, n) => <span key={n} className="block-line">{l}{gap}</span>)}
          </p>
        ))}
      </div>
      {foot && (
        <p className="mt-5 text-base text-ink-600" data-quiet>
          {foot.bible}.{foot.rest && <> <Link className="link-underline" href={`/bible/${foot.rest.book}/${foot.rest.chapter}#v${foot.rest.from}`}>Read the rest</Link></>}
        </p>
      )}
    </div>
  );
}

function Quiet({ secs }: { secs: number }) {
  const [left, setLeft] = useState(secs);
  useEffect(() => { const t = window.setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000); return () => window.clearInterval(t); }, []);
  return (
    <div>
      <h3 className="office-title">Quiet</h3>
      <p className="office-words">Say nothing for a while. What stayed with you?</p>
      <p className="mt-6 h-1.5 w-full bg-ink-200" data-quiet aria-hidden><span className="block h-full bg-[rgb(var(--gold))]" style={{ width: `${((secs - left) / secs) * 100}%` }} /></p>
    </div>
  );
}

function Own({ together }: { together: boolean }) {
  return (
    <div>
      <h3 className="office-title">Your own prayers</h3>
      <ul className="office-words space-y-3">
        <li>For the people you love.</li>
        <li>For anyone who is ill, afraid or alone.</li>
        <li>For your town, and those who lead it.</li>
        <li>For the Church in every land.</li>
      </ul>
      {together && <p className="mt-5 text-lg text-ink-600">Leave room for each person to say a name.</p>}
    </div>
  );
}

/** The hours, put into the reader's own calendar as a file. Nothing is sent to us. */
function Reminders() {
  const [on, setOn] = useState<Record<OfficeId, boolean>>({ morning: true, midday: false, evening: true, night: false });
  const [times, setTimes] = useState(TIMES);
  const chosen = offices.filter((o) => on[o.id]);
  const make = () => {
    const text = hoursCalendar(chosen.map((o) => ({ id: o.id, name: o.name, time: times[o.id] })), new Date(), `${location.origin}/hours`);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/calendar" }));
    a.download = "daily-prayer.ics";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  return (
    <details className="hours-more">
      <summary>Put the hours in your calendar</summary>
      <div className="pb-8 pt-2">
        <ul className="grid gap-3 sm:grid-cols-2">
          {offices.map((o) => (
            <li key={o.id} className="flex items-center gap-3">
              <button type="button" aria-pressed={on[o.id]} className={`chip min-w-[7.5rem] ${on[o.id] ? "chip-active" : ""}`} onClick={() => setOn({ ...on, [o.id]: !on[o.id] })}>{o.name.replace(" Prayer", "")}</button>
              <input type="time" className="input w-36" aria-label={`Time for ${o.name}`} value={times[o.id]} onChange={(e) => setTimes({ ...times, [o.id]: e.target.value || TIMES[o.id] })} />
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-primary mt-5" disabled={!chosen.length} onClick={make}>Save the calendar file</button>
        <p className="mt-3 text-base text-ink-600">Open the file, and your own calendar reminds you every day. We aren&rsquo;t told.</p>
      </div>
    </details>
  );
}
