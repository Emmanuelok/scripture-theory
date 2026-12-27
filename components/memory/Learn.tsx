"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import BibleSelect from "@/components/memory/BibleSelect";
import { bibleOf, fetchPassages, fresh, langOf, useMemory } from "@/components/memory/store";
import { Cover, Letters, Listen, Order, Say, Type, WAYS, type Way } from "@/components/memory/ways";
import VerseNotifyToggle from "@/components/memory/VerseNotifyToggle";
import { Arch } from "@/components/ui/Glass";
import { translations, type TranslationId } from "@/data/bible/translations";
import { courseMemoryVerses } from "@/data/courseMemory";
import { memoryVerses, themeLabels, type MemoryVerse, type Theme } from "@/data/memory";
import { chosenTranslation } from "@/lib/bible-reading";
import { BUNDLED_IDS } from "@/data/bible/translations";
import type { Rating } from "@/lib/memory/fsrs";
import { partsOf } from "@/lib/memory/words";
import { daysUntil, dueVerses, light, practised, said, sayWhen, waits } from "@/lib/memorySchedule";
import { useRecordActivity } from "@/lib/lastActivity";
import { hang, pictureFor } from "@/lib/pictures";
import type { MemoryRecord } from "@/lib/profile";
import { referenceHref } from "@/lib/reference";
import { toast } from "@/lib/shell";

export type Day = { date: string; verse: MemoryVerse };
const windowOf = (v: { ref: string; text?: string }) => pictureFor({ title: "", reference: v.ref, about: v.text });
const ANSWERS: { g: Rating; name: string }[] = [{ g: 1, name: "I forgot it" }, { g: 2, name: "It was hard" }, { g: 3, name: "I knew it" }, { g: 4, name: "It was easy" }];

/** The passage in hand, the reader's own passages, and what else there is to learn. */
export default function Learn({ days }: { days: Day[] }) {
  const daily = useMemo(() => days.map((d) => d.verse), [days]);
  const { ready, records, byId, known, save, remove } = useMemory(daily);
  const [id, setId] = useState(days[0]?.verse.id ?? memoryVerses[0].id), [loose, setLoose] = useState<MemoryVerse | null>(null), [asked, setAsked] = useState(false);
  const [bible, setBible] = useState<TranslationId>("BSB"), [shared, setShared] = useState<MemoryVerse[]>([]), stage = useRef<HTMLElement>(null);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); setBible(chosenTranslation(BUNDLED_IDS)); const t = window.setInterval(() => setNow(new Date()), 60_000); return () => clearInterval(t); }, []);

  const verse = (loose?.id === id ? loose : null) ?? known.get(id) ?? daily[0] ?? memoryVerses[0];
  const record = byId.get(verse.id);
  const due = useMemo(() => (ready && now ? dueVerses(records, now) : []), [records, ready, now]);
  const choose = useCallback((v: MemoryVerse | string, look = true) => {
    if (typeof v !== "string") { setLoose(v); setId(v.id); } else { setLoose(null); setId(v); }
    if (look) stage.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }, []);

  /* ?verse=id, ?ref=John 3:16 (with its words, or without), ?add=Psalm 23;John 3:16 for a list somebody shared */
  useEffect(() => {
    const u = new URL(location.href), q = u.searchParams, inBible = (BUNDLED_IDS as readonly string[]).includes(q.get("in") ?? q.get("from") ?? "") ? ((q.get("in") ?? q.get("from")) as TranslationId) : null;
    const wanted = q.get("verse"), ref = q.get("ref"), text = q.get("text"), add = q.get("add");
    if (wanted) { setId(wanted); setAsked(true); }
    const to = inBible ?? chosenTranslation(BUNDLED_IDS);
    if (ref) { setAsked(true); void fetchPassages(ref, to).then(([v]) => { if (v) { setLoose(v); setId(v.id); } }).catch(() => { if (text) { const v: MemoryVerse = { id: `custom-${ref.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, ref, text, translation: inBible ?? "", theme: "discipleship", why: "" }; setLoose(v); setId(v.id); } }); }
    if (add) void fetchPassages(add, to).then(setShared).catch(() => {});
    if (ref || add) { for (const k of ["ref", "text", "from", "add", "in"]) q.delete(k); history.replaceState({}, "", u.pathname + u.search + u.hash); }
  }, []);
  /* nothing asked for: begin with what is due */
  const first = due[0]?.verse.id;
  useEffect(() => { if (!asked && first) { setAsked(true); setId(first); } }, [asked, first]);
  useRecordActivity(ready ? { type: "memory", href: "/memory", label: "Verses by heart", sublabel: verse.ref } : null, [ready, verse.id]);

  const add = (vs: MemoryVerse[]) => { const fr = vs.filter((v) => !byId.has(v.id)).map((v) => fresh(v)); if (fr.length) save(...fr); toast(fr.length ? `${fr.length} ${fr.length === 1 ? "passage" : "passages"} added` : "You already have these"); };

  return (
    <>
      <Stage key={`${verse.id}:${verse.translation}`} refTo={stage} verse={verse} record={record} due={due.filter((d) => d.verse.id !== verse.id).map((d) => d.verse)} now={now} ready={ready} save={save} choose={choose} remove={(vid) => { remove(vid); choose(due.find((d) => d.verse.id !== vid)?.verse.id ?? days[0].verse.id); }} change={setLoose} />
      {shared.length > 0 && (
        <section className="mem-band nave" data-theme="dark" aria-label="A shared list">
          <div className="mem-in">
            <h2>Someone shared {shared.length} {shared.length === 1 ? "passage" : "passages"} with you</h2>
            <p>{shared.map((v) => v.ref).join(", ")}</p>
            <div className="mem-do"><button type="button" className="btn btn-primary" onClick={() => { add(shared); choose(shared[0]); setShared([]); }}>Learn them</button><button type="button" className="btn btn-night" onClick={() => setShared([])}>Not now</button></div>
          </div>
        </section>
      )}
      <Mine records={records} known={known} now={now} choose={choose} current={verse.id} />
      <More days={days} byId={byId} known={known} now={now} bible={bible} setBible={setBible} choose={choose} add={add} />
    </>
  );
}

type StageProps = { refTo: React.RefObject<HTMLElement>; verse: MemoryVerse; record?: MemoryRecord; due: MemoryVerse[]; now: Date | null; ready: boolean; save: (...r: MemoryRecord[]) => void; choose: (v: MemoryVerse | string) => void; remove: (id: string) => void; change: (v: MemoryVerse) => void };
function Stage({ refTo, verse, record, due, now, ready, save, choose, remove, change }: StageProps) {
  const parts = useMemo(() => partsOf(verse.text), [verse.text]), long = parts.length > 1, known = record?.parts, learned = useMemo(() => new Set(known ?? []), [known]);
  const isDue = Boolean(record && now && daysUntil(record, now) === 0 && (record.s || record.level !== "reading"));
  const [way, setWay] = useState<Way>("listen"), [part, setPart] = useState<number | null>(null), [joinUp, setJoin] = useState(false), [open, setOpen] = useState(false), [told, setTold] = useState<string | null>(null), [sure, setSure] = useState(false), [busy, setBusy] = useState(false);
  const begun = useRef(false);
  /* when the reader's own record arrives: say what is due, or go on with the first part not yet learned */
  useEffect(() => {
    if (!ready || begun.current) return; begun.current = true;
    if (isDue) { setWay("say"); return; }
    if (record && record.level !== "reading") setWay("cover");
    if (long) { const next = parts.findIndex((_, i) => !learned.has(i)); setPart(next < 0 ? null : next); }
  }, [ready, isDue, record, long, parts, learned]);

  const text = part === null ? verse.text : joinUp ? parts.slice(0, part + 1).join(" ") : parts[part], { lang, dir } = langOf(verse), at = now ?? new Date();
  const mine = () => record ?? fresh(verse), go = (w: Way) => { setWay(w); setOpen(false); setTold(null); };
  const step = (s: "reading" | "first-letters" | "blanks") => save(practised(mine(), s));
  const answer = (g: Rating) => {
    const r = said(mine(), g); save(r);
    setTold(g === 1 ? `${verse.ref} stays on today's list.` : `Say ${verse.ref} again ${sayWhen(daysUntil(r), new Date())}.`);
  };
  const partKnown = () => {
    const l = new Set(learned).add(part!); save({ ...practised(mine(), "blanks"), parts: [...l].sort((a, b) => a - b) });
    const next = parts.findIndex((_, i) => !l.has(i)); setOpen(false);
    if (next < 0) { setPart(null); setJoin(false); setWay("say"); toast("You know every part. Now say all of it"); } else { setPart(next); setWay("listen"); toast(`Part ${next + 1} is next`); }
  };
  const inBible = async (b: TranslationId) => {
    setBusy(true);
    try { const [v] = await fetchPassages(verse.ref, b); if (!v) throw new Error(); const next = { ...v, id: verse.id, theme: verse.theme }; if (record) save({ ...record, ref: next.ref, text: next.text, from: b, parts: undefined }); change(next); }
    catch { toast("That Bible does not have this passage"); } finally { setBusy(false); }
  };
  const words = `“${verse.text}” ${verse.ref}${verse.translation ? ` (${translations[verse.translation].abbrev})` : ""}`;
  const bright = record && now ? light(record, now) : 0.3, href = referenceHref(verse.ref), w = waits(mine(), at), props = { text, lang, dir, done: step, go };

  return (
    <section ref={refTo} id="practice" className="mem-stage nave" data-theme="dark" aria-labelledby="mem-ref">
      <div className="mem-in">
        <div className="mem-side">
          <Arch name={windowOf(verse)} eager className="mem-arch" />
          <div className="min-w-0">
            <h1>Verses by heart</h1>
            <h2 id="mem-ref">{verse.ref}</h2>
            <BibleSelect value={verse.translation} onChange={inBible} label="The Bible to learn it in" className={busy ? "is-busy" : ""} />
            {ready && record?.s && <p className="mem-when">{isDue ? "Say it today." : `Say it again ${sayWhen(daysUntil(record, at), at)}.`} You have said it {record.said === 1 ? "once" : record.said === 2 ? "twice" : `${record.said} times`}.</p>}
          </div>
          <span className="mem-lit" role="img" aria-label={record?.s ? `You remember it ${Math.round(bright * 100)} in 100` : "Not said from memory yet"}><i style={{ width: `${Math.round((record?.s ? bright : 0) * 100)}%` }} /></span>
        </div>

        <div className="mem-main">
          <div className="mem-ways" role="tablist" aria-label="Ways to learn">
            {WAYS.map((x) => <button key={x.id} type="button" role="tab" aria-selected={way === x.id} onClick={() => go(x.id)}>{x.name}</button>)}
          </div>
          {long && (
            <div className="mem-parts" role="group" aria-label="Part of the passage">
              {parts.map((_, i) => <button key={i} type="button" aria-pressed={part === i} className={learned.has(i) ? "is-known" : ""} onClick={() => { setPart(i); setOpen(false); setTold(null); }} aria-label={`Part ${i + 1}${learned.has(i) ? ", learned" : ""}`}>{i + 1}</button>)}
              <button type="button" aria-pressed={part === null} onClick={() => { setPart(null); setOpen(false); setTold(null); }}>All of it</button>
              {part !== null && part > 0 && <label className="mem-check"><input type="checkbox" checked={joinUp} onChange={(e) => setJoin(e.target.checked)} /> With the parts before it</label>}
            </div>
          )}
          <p className="mem-help">{WAYS.find((x) => x.id === way)!.say}</p>
          <div className="mem-body" key={`${way}:${part}:${joinUp}`}>
            {way === "listen" && <Listen {...props} />}{way === "cover" && <Cover {...props} />}{way === "letters" && <Letters {...props} />}{way === "order" && <Order {...props} />}{way === "type" && <Type {...props} />}
            {way === "say" && <Say text={text} lang={lang} dir={dir} id={verse.id} label={verse.ref} open={open} setOpen={setOpen} />}
          </div>
          {way === "say" && open && !told && (part === null ? (
            <fieldset className="mem-answers"><legend>How did it go?</legend>{ANSWERS.map((a, i) => <button key={a.g} type="button" onClick={() => answer(a.g)}><b>{a.name}</b><span>{a.g === 1 ? "Again today" : `Again ${sayWhen(w[i], at)}`}</span></button>)}</fieldset>
          ) : (
            <fieldset className="mem-answers is-two"><legend>How did it go?</legend><button type="button" onClick={() => go("cover")}><b>Not yet</b><span>Practise it more</span></button><button type="button" onClick={partKnown}><b>I know this part</b><span>Go on</span></button></fieldset>
          ))}
          {told && (
            <div className="mem-told" role="status"><p>{told}</p>
              <div className="mem-do">{due[0] ? <button type="button" className="btn btn-primary" onClick={() => choose(due[0])}>Next: {due[0].ref}</button> : <a href="#more" className="btn btn-primary">Learn another passage</a>}<button type="button" className="btn btn-night" onClick={() => go("say")}>Say it again</button></div>
              {due.length === 0 && <p className="mem-note">You have said everything for today.</p>}
            </div>
          )}
          <div className="mem-links">
            {href && <Link href={href}>Read it in the Bible</Link>}
            {href?.startsWith("/verse/") && <Link href={`${href}#card`}>Make a picture</Link>}
            <button type="button" onClick={() => void navigator.clipboard.writeText(words).then(() => toast("Copied"), () => toast("Couldn’t copy. Select the text instead"))}>Copy</button>
            {ready && record && !sure && <button type="button" onClick={() => setSure(true)}>Stop learning it</button>}
            {sure && <span>Take it off your list? <button type="button" onClick={() => { remove(verse.id); setSure(false); }}>Yes, take it off</button> <button type="button" onClick={() => { const { s: _s, d: _d, due: _due, said: _said, parts: _p, ...rest } = record!; save({ ...rest, level: "reading", attempts: 0, startedAt: new Date().toISOString(), lastPracticedAt: undefined }); setSure(false); go("listen"); }}>Begin it again</button> <button type="button" onClick={() => setSure(false)}>Keep it</button></span>}
          </div>
        </div>
      </div>
    </section>
  );
}

function Mine({ records, known, now, choose, current }: { records: MemoryRecord[]; known: Map<string, MemoryVerse>; now: Date | null; choose: (v: string) => void; current: string }) {
  const mine = useMemo(() => records.flatMap((r) => { const v = known.get(r.verseId); return v ? [{ r, v, days: now ? daysUntil(r, now) : 0 }] : []; }).sort((a, b) => a.days - b.days || a.v.ref.localeCompare(b.v.ref)), [records, known, now]);
  if (!mine.length || !now) return null;
  const list = mine.map(({ v }) => v.ref).join("; "), bible = mine.find(({ v }) => v.translation)?.v.translation ?? "BSB";
  const link = `${location.origin}/memory?add=${encodeURIComponent(list)}&in=${bible}`, isNew = (r: MemoryRecord) => !r.s && !r.due && r.level === "reading", today = mine.filter((m) => m.days === 0 && !isNew(m.r)).length;
  const share = async () => { try { if (navigator.share) await navigator.share({ title: "Bible verses to learn", url: link }); else { await navigator.clipboard.writeText(link); toast("Link copied"); } } catch { /* closed */ } };
  return (
    <section className="mem-band nave" data-theme="dark" aria-labelledby="mine-title">
      <div className="mem-in">
        <h2 id="mine-title">Your {mine.length === 1 ? "passage" : `${mine.length} passages`}</h2>
        <p>{today ? `${today} to say today. ` : "Nothing to say today. "}A window gets darker as the days pass. It lights up again when you say the passage.</p>
        <ul className="mem-wall">
          {mine.map(({ r, v, days }) => (
            <li key={v.id}><button type="button" aria-current={v.id === current || undefined} onClick={() => choose(v.id)} style={{ "--lit": (0.25 + 0.75 * light(r, now)).toFixed(2) } as React.CSSProperties}><Arch name={windowOf(v)} /><b>{v.ref}</b><span className={days === 0 && !isNew(r) ? "is-due" : ""}>{isNew(r) ? "Not begun" : days === 0 ? "Today" : sayWhen(days, now).replace(/^./, (c) => c.toUpperCase())}</span></button></li>
          ))}
        </ul>
        <div className="mem-do"><Link href={`/memory/cards?v=${encodeURIComponent(list)}&in=${bible}`} className="btn btn-night">Print them as cards</Link><button type="button" className="btn btn-night" onClick={() => void share()}>Share this list</button></div>
        <p className="mem-note">The list is only the references. Your progress stays on this device, and in your account if you turn on sync.</p>
      </div>
    </section>
  );
}

const WELL_KNOWN = ["Psalm 23", "Matthew 6:9-13", "Numbers 6:24-26", "Matthew 5:3-12", "1 Corinthians 13:4-8", "Psalm 121", "Exodus 20:1-17", "John 1:1-14", "Isaiah 53:1-6", "Romans 8:31-39", "Philippians 2:5-11", "Ephesians 6:10-18"];
const THEMES = [...new Set(memoryVerses.map((v) => v.theme))] as Theme[];
type MoreProps = { days: Day[]; byId: Map<string, MemoryRecord>; known: Map<string, MemoryVerse>; now: Date | null; bible: TranslationId; setBible: (b: TranslationId) => void; choose: (v: MemoryVerse | string) => void; add: (v: MemoryVerse[]) => void };
function More({ days, byId, known, now, bible, setBible, choose, add }: MoreProps) {
  const [words, setWords] = useState(""), [found, setFound] = useState<MemoryVerse[] | null>(null), [trouble, setTrouble] = useState<string | null>(null), [busy, setBusy] = useState(false), [open, setOpen] = useState<string>("daily");
  const look = async (refs: string) => {
    if (!refs.trim()) return; setBusy(true); setTrouble(null); setFound(null);
    try { const v = await fetchPassages(refs, bible); if (!v.length) throw new Error("That passage was not found."); if (v.some((x) => x.text.split(" ").length > 900)) throw new Error("That is a very long passage. Choose a chapter or less."); setFound(v); }
    catch (e) { setTrouble((e as Error).message === "No such passage" || (e as Error).message === "Missing reference" ? "That passage was not found. Write it like John 3:16 or Psalm 23." : (e as Error).message); } finally { setBusy(false); }
  };
  const sets = useMemo(() => [
    { id: "daily", name: "This week’s verses", verses: days.map((d) => d.verse), labels: days.map((d, i) => (i === 0 ? "Today" : i === 1 ? "Yesterday" : new Date(`${d.date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" }))) },
    ...THEMES.map((t) => ({ id: t as string, name: themeLabels[t], verses: memoryVerses.filter((v) => v.theme === t), labels: [] as string[] })),
    ...[...new Set(courseMemoryVerses.map((v) => v.courseId))].map((c) => { const vs = courseMemoryVerses.filter((v) => v.courseId === c); return { id: `course-${c}`, name: vs[0].courseTitle, verses: vs as MemoryVerse[], labels: vs.map((v) => `Week ${v.week}`) }; }),
  ], [days]);
  const set = sets.find((s) => s.id === open) ?? sets[0], windows = useMemo(() => hang(set.verses.map((v) => ({ title: "", reference: v.ref, about: v.text }))), [set]), have = (vs: MemoryVerse[]) => vs.filter((v) => byId.has(v.id)).length;
  return (
    <section id="more" className="mem-more page mx-auto max-w-6xl px-5" aria-labelledby="more-title">
      <h2 id="more-title" className="font-display text-4xl md:text-5xl">Learn another passage</h2>
      <form className="mem-find" onSubmit={(e) => { e.preventDefault(); void look(words); }}>
        <input className="input" value={words} onChange={(e) => setWords(e.target.value)} placeholder="John 3:16-17, or Psalm 23" aria-label="A Bible passage" />
        <BibleSelect value={bible} onChange={setBible} label="Bible" />
        <button type="submit" className="btn btn-primary" disabled={busy || !words.trim()}>{busy ? "Finding it" : "Find it"}</button>
      </form>
      <div className="mt-4 flex flex-wrap gap-2">{WELL_KNOWN.map((r) => <button key={r} type="button" className="chip h-11" onClick={() => { setWords(r); void look(r); }}>{r}</button>)}</div>
      {trouble && <p className="mt-5 text-lg" role="alert">{trouble}</p>}
      {found && (
        <div className="mt-6 space-y-4">
          {found.map((v) => (
            <article key={v.id} className="mem-found nave" data-theme="dark"><Arch name={windowOf(v)} /><div><h3>{v.ref}</h3><p lang={langOf(v).lang} dir={langOf(v).dir}>{v.text}</p><span>{bibleOf(v)?.nameEn}</span><button type="button" className="btn btn-primary" onClick={() => { add([v]); choose(v); setFound(null); setWords(""); }}>Learn it</button></div></article>
          ))}
        </div>
      )}

      <h3 className="mt-14 font-display text-3xl">Or choose from a list</h3>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Lists">{sets.map((s) => <button key={s.id} type="button" className={`chip h-11 ${s.id === set.id ? "chip-active" : ""}`} aria-pressed={s.id === set.id} onClick={() => setOpen(s.id)}>{s.name}</button>)}</div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg text-ink-700">{set.verses.length} verses.{have(set.verses) ? ` You are learning ${have(set.verses)}.` : ""}</p>
        {have(set.verses) < set.verses.length && <button type="button" className="btn btn-outline" onClick={() => add(set.verses)}>Add them all</button>}
      </div>
      <ul className="mem-set">
        {set.verses.map((v, i) => { const kept = known.get(v.id) ?? v, r = byId.get(v.id); return (
          <li key={v.id}><button type="button" onClick={() => choose(v)}><Arch name={windows[i]} /><span className="min-w-0"><b>{v.ref}</b>{(set.labels[i] || r) && <em>{[set.labels[i], r && now ? (r.s ? `You know it. Again ${sayWhen(daysUntil(r, now), now)}` : "You have begun it") : ""].filter(Boolean).join(". ")}</em>}<span lang={langOf(kept).lang} dir={langOf(kept).dir}>{kept.text}</span></span></button></li>
        ); })}
      </ul>
      {set.id === "daily" && <div className="nave mt-6 p-5" data-theme="dark"><VerseNotifyToggle /></div>}
    </section>
  );
}
