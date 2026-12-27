"use client";

import { nested } from "@/lib/quote";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Glyph } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import { Arch, Pane } from "@/components/ui/Glass";
import { PageHero } from "@/components/ui/Tile";
import { canon } from "@/data/bible/canon";
import { bookWindow } from "@/lib/windows";
import { pictureFor } from "@/lib/pictures";
import { bundledTranslations, isTranslationId, translations, type TranslationId } from "@/data/bible/translations";
import { highlightRuns, MAX_QUERY_LENGTH, sameScript, type BibleSearchResult } from "@/lib/bible-search";
import { chosenTranslation } from "@/lib/bible-reading";
import { search, searchKindLabel, type SearchKind, type SearchResult } from "@/lib/search";
import { toast } from "@/lib/shell";
import { slotKey } from "@/lib/slots";
import { findMine, myWords, type MyWord } from "@/lib/my-words";
import { useProfile } from "@/lib/profile";
import type { Remembered } from "@/lib/server/bible/remember";

/* ──────────────────────────────────────────────────────────────────
   /search — one box, two shelves.

   Scripture: every verse of the Bible in the version you read, searched on
   the server with word-prefix and "exact phrase" matching, narrowed by
   testament or book, with the matched words lit.

   The platform: the glossary, topical index, creeds, catechism,
   apologetics, hymns, plans and prayers — searched on the device.

   The query lives in the URL (?q=) so a search can be shared, reloaded
   and reached from the command palette.
────────────────────────────────────────────────────────────────── */

type Reference = {
  book: string;
  bookName: string;
  chapter: number | null;
  verse: number | null;
  text: string | null;
  href: string;
};
type ApiResult = BibleSearchResult & { ok: true; translation: string; reference: Reference | null };
type Shelf = "scripture" | "platform" | "mine";
type Named = { people: { slug: string; name: string; line: string; verses: number; first: string }[]; places: { slug: string; name: string; kind: string; now: string; verses: number }[] };
/** The voices people look for most, by how much they say. */
const SAID: [string, string][] = [["jesus", "JESUS"], ["god", "God"], ["moses", "Moses"], ["job", "Job"], ["david", "David"], ["isaiah", "Isaiah"], ["jeremiah", "Jeremiah"], ["peter", "Peter"], ["paul", "Paul"], ["john-the-baptist", "John the Baptist"]];
type Testament = "all" | "OT" | "NT";

const PAGE = 20;
const RECENT_KEY = "scripture-theory-recent-searches";
const SUGGESTIONS = [
  "John 3:16",
  "Romans 8",
  "“living water”",
  "forgiveness",
  "anxiety",
  "Trinity",
  "Lord's Prayer",
  "atonement",
  "shepherd",
  "Beatitudes",
];

function loadRecent(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(slotKey(RECENT_KEY));
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string").slice(0, 8) : [];
  } catch {
    return [];
  }
}
function saveRecent(list: string[]) {
  try {
    window.localStorage.setItem(slotKey(RECENT_KEY), JSON.stringify(list.slice(0, 8)));
  } catch {
    /* a nicety — never an error */
  }
}

export default function SearchView() {
  const params = useSearchParams();
  const initial = (params.get("q") ?? "").slice(0, MAX_QUERY_LENGTH);

  const [q, setQ] = useState(initial);
  const [debounced, setDebounced] = useState(initial.trim());
  const [shelf, setShelf] = useState<Shelf>("scripture");
  const [testament, setTestament] = useState<Testament>("all");
  const [book, setBook] = useState<string | null>(null);
  const [allBooks, setAllBooks] = useState(false);
  const [said, setSaid] = useState("");
  const [guesses, setGuesses] = useState<{ q: string; verses: Remembered[] }>({ q: "", verses: [] });
  const [named, setNamed] = useState<Named | null>(null);
  const { profile, mounted } = useProfile();
  /** the Bible to search: the one this reader opens, unless the words are in another script */
  const [version, setVersion] = useState<string | null>(null);

  const [data, setData] = useState<ApiResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setRecent(loadRecent());
    setVersion(chosenTranslation(bundledTranslations));
  }, []);

  // The palette (and shared links) can change ?q= while this page is open.
  useEffect(() => {
    const next = (params.get("q") ?? "").slice(0, MAX_QUERY_LENGTH);
    setQ((prev) => (prev.trim() === next.trim() ? prev : next));
  }, [params]);

  // Debounce typing; reset the narrowing whenever the words change.
  useEffect(() => {
    const t = setTimeout(() => {
      const next = q.trim();
      setDebounced((prev) => {
        if (prev !== next) {
          setTestament("all");
          setBook(null);
          setAllBooks(false);
        }
        return next;
      });
    }, 220);
    return () => clearTimeout(t);
  }, [q]);

  // Keep the address bar in step without a navigation.
  useEffect(() => {
    const url = debounced ? `/search?q=${encodeURIComponent(debounced)}` : "/search";
    if (window.location.pathname + window.location.search !== url) {
      window.history.replaceState(null, "", url);
    }
  }, [debounced]);

  // Scripture — server search.
  useEffect(() => {
    if (!version) return;
    if (!debounced) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }
    const ctrl = new AbortController();
    setLoading(true);
    setError(null);
    const sp = new URLSearchParams({ q: debounced, limit: String(PAGE) });
    if (book) sp.set("book", book);
    else if (testament !== "all") sp.set("testament", testament);
    if (said) sp.set("said", said);
    if (sameScript(debounced, version)) sp.set("version", version);
    fetch(`/api/bible/search?${sp}`, { signal: ctrl.signal })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as (ApiResult | { ok: false; error?: string }) | null;
        if (!res.ok || !json || !json.ok) {
          throw new Error((json && !json.ok && json.error) || "Search is unavailable right now.");
        }
        setData(json);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        setLoading(false);
        setData(null);
        setError(e instanceof Error ? e.message : "Search is unavailable right now.");
      });
    return () => ctrl.abort();
  }, [debounced, book, testament, version, said]);

  // Half remembered: with three words or more, ask which verse they most likely come from. And whose name it may be.
  useEffect(() => {
    const words = debounced.split(/\s+/).filter(Boolean).length, plain = /^[\x20-\x7e‘’“”]*$/.test(debounced), ctrl = new AbortController();
    setNamed(null);
    if (!debounced || !plain) { setGuesses({ q: "", verses: [] }); return; }
    if (words >= 3 && !/\d/.test(debounced)) fetch(`/api/bible/remember?q=${encodeURIComponent(debounced)}&version=${version ?? "BSB"}`, { signal: ctrl.signal }).then((r) => r.json()).then((j: { ok: boolean; verses: Remembered[] }) => setGuesses({ q: debounced, verses: j.ok ? j.verses : [] })).catch(() => {});
    else setGuesses({ q: "", verses: [] });
    if (words <= 5 && !/\d/.test(debounced)) fetch(`/api/bible/named?q=${encodeURIComponent(debounced)}`, { signal: ctrl.signal }).then((r) => r.json()).then((j: Named & { ok: boolean }) => { if (j.ok) setNamed(j); }).catch(() => {});
    return () => ctrl.abort();
  }, [debounced, version]);

  // Remember a search once it has settled and found something.
  useEffect(() => {
    if (!debounced || !data || data.query !== debounced || data.totalAll === 0) return;
    const t = setTimeout(() => {
      setRecent((prev) => {
        const next = [debounced, ...prev.filter((x) => x.toLowerCase() !== debounced.toLowerCase())].slice(0, 8);
        saveRecent(next);
        return next;
      });
    }, 1500);
    return () => clearTimeout(t);
  }, [debounced, data]);

  const versionName = isTranslationId(data?.translation ?? "") ? translations[data!.translation as TranslationId].name : translations.BSB.name;

  async function loadMore() {
    if (!data || loadingMore) return;
    setLoadingMore(true);
    try {
      const sp = new URLSearchParams({ q: debounced, limit: String(PAGE), offset: String(data.hits.length) });
      if (book) sp.set("book", book);
      else if (testament !== "all") sp.set("testament", testament);
      if (said) sp.set("said", said);
      sp.set("version", data.translation);
      const res = await fetch(`/api/bible/search?${sp}`);
      const json = (await res.json()) as ApiResult | { ok: false; error?: string };
      if (!res.ok || !json.ok) throw new Error((!json.ok && json.error) || "Couldn’t load more.");
      setData((prev) => (prev ? { ...prev, hits: [...prev.hits, ...json.hits] } : json));
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn’t load more.");
    } finally {
      setLoadingMore(false);
    }
  }

  // The platform — searched on the device. The old index carried a slice of
  // chapters; whole-Bible search replaces it, so those rows are dropped.
  const deferred = useDeferredValue(debounced);
  const platform = useMemo(() => search(deferred, 60).filter((r) => r.kind !== "bible"), [deferred]);
  const [kind, setKind] = useState<SearchKind | "all">("all");
  useEffect(() => setKind("all"), [deferred]);
  const mine = useMemo<MyWord[]>(() => (mounted && deferred ? findMine(myWords(profile), deferred) : []), [mounted, profile, deferred]);
  /* the verse they are after, unless it already stands first */
  const top = data?.query === debounced && !data.reference ? data.hits[0] : undefined;
  const likely = guesses.q === debounced ? guesses.verses.filter((v) => v.share >= 0.5) : [];
  const first = likely[0], same = top && first && top.book === first.book && top.chapter === first.chapter && top.verse === first.verse;
  const guess = first && data?.query === debounced && !same && (!top || (first.share >= 0.8 && debounced.split(/\s+/).length >= 5)) ? first : undefined;
  const others = guess ? likely.slice(1).filter((v) => v.share >= Math.max(0.58, guess.share - 0.12)).slice(0, 3) : [];
  const kinds = useMemo(() => {
    const m = new Map<SearchKind, number>();
    for (const r of platform) m.set(r.kind, (m.get(r.kind) ?? 0) + 1);
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
  }, [platform]);
  const platformShown = kind === "all" ? platform : platform.filter((r) => r.kind === kind);

  const scriptureCount = data?.totalAll ?? 0;
  const stale = loading || (data !== null && data.query !== debounced);

  // If Scripture has nothing but the platform does, show what we found.
  useEffect(() => {
    if (!debounced || loading || !data) return;
    if (data.totalAll === 0 && !data.reference && platform.length > 0 && !said && !guess) setShelf("platform");
    else if (data.totalAll > 0 && platform.length === 0) setShelf("scripture");
  }, [debounced, loading, data, platform.length, said, guess]);

  function run(next: string) {
    setQ(next);
    inputRef.current?.focus();
  }

  async function copyVerse(text: string, ref: string) {
    try {
      await navigator.clipboard.writeText(`“${text}” — ${ref} (${data?.translation ?? "BSB"})`);
      toast(`Copied ${ref}`);
    } catch {
      toast("Couldn’t copy. Select the text instead.");
    }
  }

  const books = data?.byBook ?? [];
  const booksShown = allBooks ? books : books.slice(0, 10);

  return (
    <div>
      {/* The box stands in the hall, so typing is the first thing the page offers. */}
      <PageHero title="Search" intro="Search every verse, every person and place, and your own notes. You can also type a verse the way you remember it.">
        <div className="relative">
          <label htmlFor="search-q" className="sr-only">
            Search the Bible and the platform
          </label>
          <Glyph
            id="search"
            size={20}
            strokeWidth={1.8}
            className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-[rgb(28_23_20)]"
          />
          <input
            id="search-q"
            ref={inputRef}
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            maxLength={MAX_QUERY_LENGTH}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="A verse, a word or a name"
            className="search-box [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button
              type="button"
              onClick={() => run("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center text-[rgb(28_23_20)]"
            >
              <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          )}
        </div>
      </PageHero>

      {/* Nothing typed yet */}
      {!debounced && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="card p-6">
            <div className="eyebrow">Try one</div>
            <div className="mt-4 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => run(s.replace(/[“”]/g, '"'))} className="chip !py-2 !text-sm">
                  {s}
                </button>
              ))}
            </div>
            <ul className="mt-6 space-y-2 text-sm leading-relaxed text-ink-600">
              <li>
                <span className="kbd mr-2">John 3:16</span>A reference takes you straight to the verse.
              </li>
              <li>
                <span className="kbd mr-2">&quot;living water&quot;</span>Quotes find the exact phrase.
              </li>
              <li>
                <span className="kbd mr-2">forgiv</span>Part of a word finds forgive, forgiven, forgiveness.
              </li>
              <li>
                <span className="kbd mr-2">lean not on your own mind</span>Words you half remember find the verse, in whichever English Bible you heard it.
              </li>
            </ul>
          </div>
          <div className="card-subtle p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="eyebrow">Your recent searches</div>
              {recent.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setRecent([]);
                    saveRecent([]);
                  }}
                  className="text-xs text-ink-500 hover:text-ink-900"
                >
                  Clear
                </button>
              )}
            </div>
            {recent.length === 0 ? (
              <p className="mt-4 text-sm leading-relaxed text-ink-600">
                Searches you make on this device will wait here. They are never sent anywhere except to look up
                the verses.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-ink-200/70">
                {recent.map((r) => (
                  <li key={r}>
                    <button
                      type="button"
                      onClick={() => run(r)}
                      className="group flex w-full items-center gap-3 py-2.5 text-left text-[15px] text-ink-800 hover:text-flame-700"
                    >
                      <Glyph id="clock" size={15} strokeWidth={1.7} className="shrink-0 text-ink-400" />
                      <span className="min-w-0 flex-1 truncate">{r}</span>
                      <span aria-hidden className="text-ink-300 transition-transform group-hover:translate-x-0.5">
                        →
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {debounced && (
        <>
          {/* A reference is a destination, not a word hunt */}
          {data?.reference && data.query === debounced && (
            <Link
              href={data.reference.href}
              className="surface-night group relative mt-5 block overflow-hidden rounded-3xl border p-6 md:p-8"
            >
              <div className="relative">
                <div className="text-sm font-medium text-[rgb(var(--gold-bright))]">
                  Go to the passage
                </div>
                <div className="mt-2 font-serif text-3xl text-white">
                  {data.reference.bookName} {data.reference.chapter ?? ""}
                  {data.reference.verse ? `:${data.reference.verse}` : ""}
                </div>
                {data.reference.text && (
                  <p className="mt-3 max-w-3xl font-serif text-lg leading-relaxed text-white/85">
                    &ldquo;{nested(data.reference.text)}&rdquo;
                  </p>
                )}
                <span className="btn btn-primary btn-sm mt-5">
                  Open {data.reference.verse ? "the verse" : data.reference.chapter ? "the chapter" : "the book"}
                  <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">
                    →
                  </span>
                </span>
              </div>
            </Link>
          )}

          {guess && (
            <section className="nave find-guess mt-5" data-theme="dark" aria-label="The verse you may be looking for">
              <Arch name={pictureFor({ title: "", reference: guess.reference, about: guess.text })} />
              <div>
                <p className="find-small">{guess.share >= 0.8 ? "This is the verse" : "You may be looking for this verse"}</p>
                <h2><Link href={`/verse/${guess.book}/${guess.chapter}/${guess.verse}`}>{guess.reference}</Link></h2>
                <blockquote>“{nested(guess.text)}”</blockquote>
                <p className="find-small">Your words are nearest to the {guess.bibleName}.</p>
                {guess.own && <p className="find-own">{versionName}: “{nested(guess.own)}”</p>}
                {others.length > 0 && <p className="find-more">It could also be {others.map((v, i, l) => <span key={v.reference}>{i ? (i === l.length - 1 ? " or " : ", ") : ""}<Link href={`/verse/${v.book}/${v.chapter}/${v.verse}`}>{v.reference}</Link></span>)}.</p>}
              </div>
            </section>
          )}
          {named && (named.people.length > 0 || named.places.length > 0) && (
            <ul className="find-named mt-5" aria-label="People and places">
              {named.people.map((p) => <li key={`p${p.slug}`}><Link href={`/people/${p.slug}`}><Arch name={pictureFor({ title: p.name, reference: p.first, about: p.line })} /><span><b>{p.name}</b><span>{[p.line && p.line.replace(/^./, (c) => c.toUpperCase()), `${p.verses.toLocaleString("en")} ${p.verses === 1 ? "verse" : "verses"}`].filter(Boolean).join(". ")}</span></span></Link></li>)}
              {named.places.map((p) => <li key={`l${p.slug}`}><Link href={`/places/${p.slug}`}><Arch name="atlas" /><span><b>{p.name}</b><span>{[p.kind.replace(/^./, (c) => c.toUpperCase()), `${p.verses.toLocaleString("en")} ${p.verses === 1 ? "verse" : "verses"}`].join(". ")}</span></span></Link></li>)}
            </ul>
          )}

          {/* Shelves */}
          <div role="tablist" aria-label="Where to look" className="mt-6 inline-flex border border-ink-200 bg-card p-1">
            {(
              [
                ["scripture", "Bible", scriptureCount],
                ["platform", "Library", platform.length],
                ...(mine.length ? [["mine", "My notes", mine.length] as const] : []),
              ] as const
            ).map(([id, label, count]) => (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={shelf === id}
                onClick={() => setShelf(id)}
                className={[
                  "px-4 py-2 text-sm transition-colors",
                  shelf === id ? "bg-ink-900 font-medium text-ink-50" : "text-ink-600 hover:text-ink-900",
                ].join(" ")}
              >
                {label}
                <span className="tabular ml-2 text-xs opacity-80">{count.toLocaleString("en-US")}</span>
              </button>
            ))}
          </div>

          {/* ── What the reader wrote: searched here, and sent nowhere ── */}
          {shelf === "mine" && (
            <div className="mt-5">
              <p className="text-base text-ink-700">Your own words are searched on this device. They are not sent to us.</p>
              <ul className="mt-4 space-y-2.5">
                {mine.slice(0, 60).map((w, i) => (
                  <li key={`${w.href}${i}`}><Link href={w.href} className="card card-hover block p-5"><span className="text-sm font-medium text-flame-700">{w.kind}{w.at ? `, ${new Date(w.at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}` : ""}</span><span className="mt-1 block font-display text-xl text-ink-900">{w.title}</span><span className="mt-1 line-clamp-3 block text-base leading-relaxed text-ink-700">{highlight(w.text, debounced)}</span></Link></li>
                ))}
              </ul>
            </div>
          )}

          {/* ── Scripture ── */}
          {shelf === "scripture" && (
            <div className="mt-5">
              <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Who says it">
                {[["", "Anyone"], ...SAID].map(([id, name]) => <button key={id || "any"} type="button" aria-pressed={said === id} onClick={() => setSaid(id)} className={`chip h-11 ${said === id ? "chip-active" : ""}`}>{id === "paul" ? "Paul says or writes it" : id ? `${name} says it` : name}</button>)}
              </div>
              {error ? (
                <EmptyState
                  glyph="info"
                  title="Scripture search isn’t answering"
                  action={
                    <button type="button" onClick={() => setDebounced((d) => d + " ")} className="btn btn-primary">
                      Try again
                    </button>
                  }
                >
                  {error} The library still works, because it is searched on your device.
                </EmptyState>
              ) : !data ? (
                <ResultSkeleton />
              ) : data.totalAll === 0 ? (
                <EmptyState
                  glyph="open-book"
                  title={said ? <>{SAID.find(([id]) => id === said)?.[1]} does not say &ldquo;{debounced}&rdquo; in one verse</> : <>No verse contains &ldquo;{debounced}&rdquo;</>}
                  action={
                    platform.length > 0 ? (
                      <button type="button" onClick={() => setShelf("platform")} className="btn btn-primary">
                        See {platform.length} result{platform.length === 1 ? "" : "s"} in the library
                      </button>
                    ) : undefined
                  }
                >
                  Every word must appear in the same verse. Try fewer words, a different spelling, or the start of
                  a word. This shelf searches the {versionName}.
                </EmptyState>
              ) : (
                <div className={stale ? "opacity-60 transition-opacity" : "transition-opacity"}>
                  {/* Narrow it */}
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        ["all", "All", data.totalAll],
                        ["OT", "Old Testament", data.byTestament.OT],
                        ["NT", "New Testament", data.byTestament.NT],
                      ] as const
                    ).map(([id, label, count]) => (
                      <button
                        key={id}
                        type="button"
                        disabled={count === 0}
                        aria-pressed={!book && testament === id}
                        onClick={() => {
                          setBook(null);
                          setTestament(id);
                        }}
                        className={`chip disabled:opacity-40 ${!book && testament === id ? "chip-active" : ""}`}
                      >
                        {label}
                        <span className="tabular opacity-80">{count.toLocaleString("en-US")}</span>
                      </button>
                    ))}
                  </div>
                  <WhereItLives counts={books} book={book} onPick={(id) => setBook(book === id ? null : id)} />
                  {books.length > 1 && (
                    <div
                      className={[
                        "mt-4 flex items-center gap-2",
                        // One swipeable row on phones so results stay above the fold.
                        allBooks ? "flex-wrap" : "-mx-5 overflow-x-auto px-5 scrollbar-none md:mx-0 md:flex-wrap md:px-0",
                      ].join(" ")}
                    >
                      {booksShown.map((b) => (
                        <button
                          key={b.book}
                          type="button"
                          aria-pressed={book === b.book}
                          onClick={() => setBook(book === b.book ? null : b.book)}
                          className={`chip shrink-0 ${book === b.book ? "chip-active" : ""}`}
                        >
                          {b.bookName}
                          <span className="tabular opacity-80">{b.count}</span>
                        </button>
                      ))}
                      {books.length > 10 && (
                        <button type="button" onClick={() => setAllBooks((v) => !v)} className="chip chip-flame shrink-0">
                          {allBooks ? "Fewer books" : `All ${books.length} books`}
                        </button>
                      )}
                    </div>
                  )}

                  <p className="mt-5 text-sm text-ink-600" aria-live="polite">
                    <strong className="tabular text-ink-900">{data.total.toLocaleString("en-US")}</strong> verse
                    {data.total === 1 ? "" : "s"}
                    {book
                      ? ` in ${books.find((b) => b.book === book)?.bookName ?? "this book"}`
                      : testament !== "all"
                        ? ` in the ${testament === "OT" ? "Old" : "New"} Testament`
                        : ""}{" "}
                    · {versionName}
                  </p>

                  <ol className="mt-3 space-y-2.5">
                    {data.hits.map((h) => {
                      const ref = `${h.bookName} ${h.chapter}:${h.verse}`;
                      return (
                        <li key={`${h.book}-${h.chapter}-${h.verse}`} className="card card-hover group relative grid grid-cols-[4.75rem_minmax(0,1fr)] md:grid-cols-[7.5rem_minmax(0,1fr)]">
                          <Pane name={bookWindow(h.book)} className="h-full min-h-[7rem]" />
                          <div className="p-4 md:p-5">
                          <div className="flex flex-wrap items-center justify-between gap-x-3">
                            <Link
                              href={`/verse/${h.book}/${h.chapter}/${h.verse}`}
                              className="font-display text-xl text-ink-900 after:absolute after:inset-0 group-hover:text-flame-700 md:text-2xl"
                            >
                              {ref}
                            </Link>
                            <div className="relative z-10 flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => copyVerse(h.text, ref)}
                                className="btn btn-ghost btn-sm"
                                aria-label={`Copy ${ref}`}
                              >
                                Copy
                              </button>
                              <Link href={`/bible/${h.book}/${h.chapter}#v${h.verse}`} className="btn btn-ghost btn-sm">
                                In context
                              </Link>
                            </div>
                          </div>
                          <p className="mt-1.5 font-serif text-[1.08rem] leading-relaxed text-ink-800">
                            {highlightRuns(h.text, data.terms, data.phrases).map((run, i) =>
                              run.hit ? (
                                <mark key={i} className="rounded bg-flame-100 px-0.5 text-flame-800">
                                  {run.text}
                                </mark>
                              ) : (
                                <span key={i}>{run.text}</span>
                              ),
                            )}
                          </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>

                  {data.hits.length < data.total && (
                    <div className="mt-6 text-center">
                      <button type="button" onClick={loadMore} disabled={loadingMore} className="btn btn-outline">
                        {loadingMore
                          ? "Loading…"
                          : `Show more · ${(data.total - data.hits.length).toLocaleString("en-US")} left`}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── The platform ── */}
          {shelf === "platform" && (
            <div className="mt-5">
              {platform.length === 0 ? (
                <EmptyState glyph="library" title={<>Nothing in the library matches &ldquo;{debounced}&rdquo;</>}>
                  This shelf holds the glossary, topical index, creeds, apologetics, hymns, reading plans
                  and prayers. Try a topic like &ldquo;anxiety&rdquo; or a doctrine like &ldquo;atonement&rdquo;.
                </EmptyState>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => setKind("all")} className={`chip ${kind === "all" ? "chip-active" : ""}`}>
                      All <span className="tabular opacity-80">{platform.length}</span>
                    </button>
                    {kinds.map(([k, n]) => (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={kind === k}
                        onClick={() => setKind(kind === k ? "all" : k)}
                        className={`chip ${kind === k ? "chip-active" : ""}`}
                      >
                        {searchKindLabel(k)} <span className="tabular opacity-80">{n}</span>
                      </button>
                    ))}
                  </div>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {platformShown.map((r, i) => (
                      <PlatformResult key={`${r.kind}-${r.href}-${i}`} r={r} q={debounced} />
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/**
 * The 66 books as one row of windows, lit where the words are found. Pressing a
 * lit one keeps the search to that book. The named buttons below do the same,
 * so nothing here has to be recognised by its picture.
 */
function WhereItLives({
  counts,
  book,
  onPick,
}: {
  counts: { book: string; bookName: string; count: number }[];
  book: string | null;
  onPick: (id: string) => void;
}) {
  const found = new Map(counts.map((c) => [c.book, c.count]));
  return (
    <figure className="nave mt-4 px-3 pb-4 pt-3 md:px-5" data-theme="dark">
      <figcaption className="text-[15px] text-white/85">
        {counts.length === 1 ? "One book holds these words" : `${counts.length} of the 66 books hold these words`}
      </figcaption>
      <div className="book-frieze !mt-3">
        {canon.map((b) => {
          const n = found.get(b.id) ?? 0;
          return (
            <button
              key={b.id}
              type="button"
              disabled={!n}
              tabIndex={n ? 0 : -1}
              aria-hidden={n ? undefined : true}
              aria-pressed={book === b.id}
              aria-label={`${b.name}: ${n} ${n === 1 ? "verse" : "verses"}`}
              title={n ? `${b.name}, ${n}` : undefined}
              onClick={() => onPick(b.id)}
              data-dim={!n || (book !== null && book !== b.id) || undefined}
              data-on={book === b.id || undefined}
            >
              <Arch name={bookWindow(b.id)} />
            </button>
          );
        })}
      </div>
    </figure>
  );
}

function ResultSkeleton() {
  return (
    <div className="space-y-2.5" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="card p-5">
          <div className="skeleton h-5 w-32 rounded-full" />
          <div className="skeleton mt-3 h-4 w-full rounded-full" />
          <div className="skeleton mt-2 h-4 w-2/3 rounded-full" />
        </div>
      ))}
    </div>
  );
}

/** Light every occurrence of a query word inside a string. */
function highlight(text: string, q: string): React.ReactNode {
  const tokens = q
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.replace(/[^\p{L}\p{N}:]/gu, ""))
    .filter((t) => t.length >= 2);
  if (tokens.length === 0) return text;
  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${escaped.join("|")})`, "gi"));
  // split() with one capture group puts the matches at the odd indexes.
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="rounded bg-flame-100 px-0.5 text-flame-800">
        {p}
      </mark>
    ) : (
      <span key={i}>{p}</span>
    ),
  );
}

function PlatformResult({ r, q }: { r: SearchResult; q: string }) {
  return (
    <li>
      <Link href={r.href} className="card card-hover group grid h-full grid-cols-[4.75rem_minmax(0,1fr)] md:grid-cols-[6.5rem_minmax(0,1fr)]">
        <Pane name={pictureFor({ title: r.title, about: r.snippet })} className="h-full min-h-[7rem]" />
        <span className="flex min-w-0 flex-col p-4">
        <span className="text-sm font-medium text-flame-700">
          {searchKindLabel(r.kind)}
        </span>
        <span className="mt-1 font-display text-xl leading-tight text-ink-900 group-hover:text-flame-700">
          {highlight(r.title, q)}
        </span>
        {r.subtitle && <span className="mt-0.5 text-xs italic text-ink-500">{r.subtitle}</span>}
        <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-700">{highlight(r.snippet, q)}</span>
        </span>
      </Link>
    </li>
  );
}
