"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/bible/icons";
import { Glyph } from "@/components/ui/Glyph";
import { bundledTranslations } from "@/data/bible/translations";
import { sameScript } from "@/lib/bible-search";
import { chosenTranslation, resolveReference, type ResolvedRef } from "@/lib/bible-reading";

/* ──────────────────────────────────────────────────────────────────
   GoToReference — one box that understands where you want to be.

   "John 3:16", "ps 23", "rom 8" resolve to a passage: the verse is
   previewed as you type and Enter opens it. Anything else is treated
   as words to look for — the first few verses that contain them are
   shown, with a door to the full search.
────────────────────────────────────────────────────────────────── */

type Hit = { book: string; bookName: string; chapter: number; verse: number; text: string };

type Preview =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "reference"; ref: ResolvedRef; text: string | null }
  | { kind: "hits"; hits: Hit[]; total: number }
  | { kind: "none" }
  | { kind: "error" };

const EXAMPLES = ["John 3:16", "Psalm 23", "Romans 8", "Matthew 5"];

export default function GoToReference({ tone = "night" }: { tone?: "night" | "light" }) {
  const router = useRouter();
  const inputId = useId();
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState<Preview>({ kind: "idle" });
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const q = query.trim();
  const resolved = q ? resolveReference(q) : null;
  // A bare book name is a destination too, but only once it is unambiguous enough to act on.
  const isPassage = Boolean(resolved && resolved.chapter !== undefined);

  useEffect(() => {
    if (q.length < 2) {
      setPreview({ kind: "idle" });
      return;
    }
    const ref = resolveReference(q);
    const mine = chosenTranslation(bundledTranslations);
    const ctrl = new AbortController();
    const t = window.setTimeout(async () => {
      try {
        if (ref && ref.chapter !== undefined) {
          // Preview the verse itself, or the opening line of the chapter.
          const lookup = `${ref.book.name} ${ref.chapter}:${ref.verse ?? 1}`;
          setPreview({ kind: "reference", ref, text: null });
          const res = await fetch(`/api/bible/search?q=${encodeURIComponent(lookup)}&limit=1&version=${mine}`, {
            signal: ctrl.signal,
          });
          const data = res.ok ? await res.json() : null;
          setPreview({ kind: "reference", ref, text: data?.reference?.text ?? null });
          return;
        }
        if (ref) {
          setPreview({ kind: "reference", ref, text: null });
          return;
        }
        if (q.length < 3) {
          setPreview({ kind: "idle" });
          return;
        }
        setPreview({ kind: "loading" });
        const res = await fetch(`/api/bible/search?q=${encodeURIComponent(q)}&limit=3${sameScript(q, mine) ? `&version=${mine}` : ""}`, { signal: ctrl.signal });
        const data = res.ok ? await res.json() : null;
        if (!data?.ok) {
          setPreview({ kind: "error" });
          return;
        }
        const hits = (data.hits ?? []) as Hit[];
        setPreview(hits.length ? { kind: "hits", hits, total: Number(data.total) || hits.length } : { kind: "none" });
      } catch (e) {
        if ((e as Error)?.name !== "AbortError") setPreview({ kind: "error" });
      }
    }, 160);
    return () => {
      window.clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!q) {
      inputRef.current?.focus();
      return;
    }
    if (resolved) {
      router.push(resolved.href);
      return;
    }
    if (q.length >= 3) {
      router.push(`/search?q=${encodeURIComponent(q)}`);
      return;
    }
    setShake(true);
    window.setTimeout(() => setShake(false), 400);
  }

  const night = tone === "night";
  const faint = night ? "text-white/60" : "text-ink-500";
  const strong = night ? "text-white" : "text-ink-900";
  const row = night
    ? "border-white/12 bg-white/[0.06] hover:border-white/30 hover:bg-white/10"
    : "border-ink-200 bg-card hover:border-flame-500";

  return (
    <div>
      <form onSubmit={submit} role="search" aria-label="Go to a passage">
        <label
          htmlFor={inputId}
          className={`text-[11px] font-medium uppercase tracking-[0.2em] ${night ? "text-[rgb(var(--gold-bright))]" : "text-flame-700"}`}
        >
          Go to a passage
        </label>
        <div className={`relative mt-3 ${shake ? "animate-pulse-soft" : ""}`}>
          <Glyph
            id="search"
            size={18}
            strokeWidth={1.8}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400"
          />
          <input
            id={inputId}
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.preventDefault();
                setQuery("");
              }
            }}
            placeholder="John 3:16, Ps 23, or a few words…"
            className="input !rounded-full !py-3.5 !pl-11 !pr-[4.25rem] text-[16px]"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            aria-describedby={`${inputId}-hint`}
          />
          <button
            type="submit"
            aria-label={isPassage && resolved ? `Go to ${resolved.label}` : "Go"}
            className="btn btn-primary absolute right-1.5 top-1/2 !h-11 !w-11 -translate-y-1/2 !p-0"
          >
            <Icon id="arrow-right" size={18} />
          </button>
        </div>
      </form>

      <div id={`${inputId}-hint`} className="mt-3 min-h-[2.75rem]" aria-live="polite">
        {preview.kind === "idle" && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`mr-1 text-xs ${faint}`}>Try</span>
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setQuery(ex);
                  inputRef.current?.focus();
                }}
                className={[
                  "inline-flex h-9 items-center rounded-full border px-3 text-xs transition-colors",
                  night
                    ? "border-white/15 bg-white/[0.06] text-white/85 hover:border-white/35 hover:bg-white/10"
                    : "border-ink-200 bg-card text-ink-700 hover:border-flame-500",
                ].join(" ")}
              >
                {ex}
              </button>
            ))}
          </div>
        )}

        {preview.kind === "loading" && <p className={`py-2 text-sm ${faint}`}>Searching the Bible…</p>}

        {preview.kind === "reference" && (
          <Link
            href={preview.ref.href}
            className={`group flex items-start gap-3 rounded-2xl border p-3.5 transition-colors ${row}`}
          >
            <span className="min-w-0 flex-1">
              <span className={`block font-serif text-lg leading-tight ${strong}`}>{preview.ref.label}</span>
              {preview.text ? (
                <span className={`mt-1 line-clamp-3 block font-serif text-[0.95rem] leading-relaxed ${night ? "text-white/75" : "text-ink-600"}`}>
                  {preview.ref.verse === undefined && <span className={faint}>1 </span>}
                  {preview.text}
                </span>
              ) : (
                <span className={`mt-0.5 block text-xs ${faint}`}>
                  {preview.ref.chapter === undefined
                    ? `${preview.ref.book.chapters} chapters. Add a chapter number, or open the book`
                    : "Press Enter to open"}
                </span>
              )}
            </span>
            <span
              className={[
                "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full transition-transform duration-300 group-hover:translate-x-0.5",
                night ? "bg-white/10 text-white" : "bg-flame-50 text-flame-700",
              ].join(" ")}
            >
              <Icon id="arrow-right" size={15} />
            </span>
          </Link>
        )}

        {preview.kind === "hits" && (
          <div className="space-y-1.5">
            {preview.hits.map((h) => (
              <Link
                key={`${h.book}-${h.chapter}-${h.verse}`}
                href={`/verse/${h.book}/${h.chapter}/${h.verse}`}
                className={`block rounded-2xl border px-3.5 py-2.5 transition-colors ${row}`}
              >
                <span className={`block text-xs font-medium ${night ? "text-[rgb(var(--gold-bright))]" : "text-flame-700"}`}>
                  {h.bookName} {h.chapter}:{h.verse}
                </span>
                <span className={`line-clamp-2 block font-serif text-[0.95rem] leading-snug ${night ? "text-white/80" : "text-ink-700"}`}>
                  {h.text}
                </span>
              </Link>
            ))}
            <Link
              href={`/search?q=${encodeURIComponent(q)}`}
              className={`inline-flex min-h-[2.75rem] items-center gap-1.5 px-1 text-sm font-medium ${night ? "text-white hover:text-[rgb(var(--gold-bright))]" : "text-flame-700 hover:underline"}`}
            >
              See all {preview.total.toLocaleString("en-US")} verses <Icon id="arrow-right" size={14} />
            </Link>
          </div>
        )}

        {preview.kind === "none" && (
          <p className={`py-2 text-sm ${faint}`}>
            No verse contains &ldquo;{q}&rdquo;. Try fewer words, or a reference like &ldquo;Ps 23&rdquo;.
          </p>
        )}

        {preview.kind === "error" && (
          <p className={`py-2 text-sm ${faint}`}>
            Couldn&apos;t reach the search just now.{" "}
            <Link href={`/search?q=${encodeURIComponent(q)}`} className="underline">
              Open the search page
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
