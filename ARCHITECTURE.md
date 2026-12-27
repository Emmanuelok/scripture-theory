# Architecture

A map of Scripture Theory for a new engineer (or a fresh AI session). Pair
this with `README.md` (product/setup) and `db/migrations/README.md`
(database).

## The shape in one paragraph

A Next.js 16 **App Router** site (React 18, TypeScript strict, Tailwind 3),
deployed on Railway as a PWA, next to a Railway Postgres database. Almost everything is **static or ISR** and works
with **zero configuration** — the Bible, devotionals, courses, glossary,
liturgical calendar and daily-rotation content are all local editorial data.
Optional cloud features (sign-in, profile sync, prayer wall, testimonies,
groups, pastor tools, the Project 1M "Wall of Yeses", admin queues) light up
only when `DATABASE_URL` and `BETTER_AUTH_SECRET` are set; every cloud call
degrades to a no-op/empty state otherwise. There
are **no LLM dependencies** and, by editorial rule, no AI-generated Scripture
or theology.

## Layout

| Dir | Role |
|---|---|
| `app/` | Routes. Public pages, `app/api/*` route handlers, feeds, OG images (`opengraph-image.tsx`), `sitemap.ts`, `robots.ts`, `manifest.ts`, `error.tsx`/`global-error.tsx`. |
| `components/` | Client/server components. `shell/` is the app frame (header, tab bar, menu sheet, command palette, section bar, footer); `ui/` is the shared kit (`kit.tsx`, `Tile`, `Glyph`, `SaveButton`); `home/`, `bible/`, `practice/`, `course/`, `library/`, `me/` hold each room's pieces. Biggest single components: `TodayDashboard`, `BibleChapter`, `MeDashboard`, `SecretPlace`, `CloudOfWitnesses`, map widgets. |
| `data/` | All editorial content as typed TS modules — `bible/` canon+translations, `resources/` glossary+topics, `nations.ts`, course material, devotionals, hymns, catechism, liturgical calendar. Pure data, no side effects. |
| `lib/` | Pure libraries and client hooks — `site-map.ts` (the one navigation source), `shell.ts` (shell event bus), `bible-search.ts` + `bible-corpus.ts` (Scripture search), `saved.ts`/`recents.ts`, `offline-books.ts`, `auth.tsx` + `auth-client.ts` (sign-in state in the browser), `profile.ts` (on-device profile + `useProfile`), `cloud-sync.ts`, calendar/date math, `memorySchedule.ts` (spaced repetition), `bible.ts`/`bible-fetch.ts`, `overpass.ts`/`geocode.ts` (church finder), `rate-limit.ts`, `fetch-timeout.ts`. |
| `lib/server/` | Server-only code. `db.ts` (pool, `asUser`/`asSystem`), `auth.ts` (Better Auth), `session.ts`, `email.ts`, `validate.ts`, and per-feature `data/*.ts` (the SQL) + `actions/*.ts` (`"use server"` wrappers the browser calls). |
| `db/migrations/` | Authoritative Postgres schema + RLS (`0000`–`0011`), applied in order by `scripts/db-migrate.mjs`. |
| `public/` | Static assets, PWA `manifest`, service worker `sw.js`. |
| `scripts/` | `db-migrate.mjs` (runs before every Railway deploy) and the data pipeline (`scripts/bible/*` for the Bibles and what stands beside them, `esv-smoke.mjs`). |
| `tests/` | Vitest unit/data-invariant tests (`npm test`); `tests/db/` runs against a real Postgres when `TEST_DATABASE_URL` is set. |

## The shell and the site map

Every page renders inside one frame, mounted in `app/layout.tsx`:

```
SiteHeader        desktop mega-menu · search · theme · account
SectionBar        where you are + sibling pages + save-this-page
<main>            the route
MoreInSection     "keep going" rail of sibling pages
SiteFooter        the whole map again, by room
MobileTabBar      Today · Bible · Pray · Explore · Me   (small screens)
MenuSheet         the full map as a bottom sheet        (small screens)
CommandPalette    ⌘K / Ctrl-K / "/" — pages, verses, references
ShellEffects      route progress, reveal-on-scroll, toasts, g-then-key shortcuts
```

**`lib/site-map.ts` is the only place navigation is defined.** It groups every
route into seven rooms — Today, Bible, Pray, Grow, Library, Together, Me — and
everything above, plus `/explore` and the generated room hubs (`/grow`,
`/together`, via `components/SectionHub.tsx`), is rendered from it. Add a
route there once and it appears in the menu, the palette, the footer, the
directory and the sibling rails. `tests/site-map.test.ts` fails the build if
the map links to a page that doesn't exist or lists one twice.

Shell pieces talk through `lib/shell.ts` (plain `window` events:
open-palette, open-menu, toast, theme) so any component can open the palette
or raise a toast without prop-drilling or a context provider.

**Design tokens.** Colour is CSS variables in `app/globals.css` (`--ink-*`,
`--flame-*`, `--card`, `--night*`, `--gold*`), switched by `data-theme` /
`data-accent` / `data-a11y-*` on `<html>` and set before first paint by the
inline boot script in the root layout. `.surface-night` is a panel that stays
dark in both themes. Fonts are self-hosted through `next/font` (Newsreader +
Inter), so the CSP's `font-src 'self'` holds. Motion is opt-out: every
animation is disabled under `prefers-reduced-motion` and the a11y setting.

## Data flow

**Reading Scripture.** `data/bible/canon.ts` defines the 66-book canon. The
Bibles themselves are in `data/bibles`: 40 whole Bibles in 30 languages, one
small brotli file per book, listed in `versions.json` with licence, maker and
credit. `scripts/bible/build.mjs` lays them out from their sources (all in
English verse numbering, each edition's own numbers kept as labels) and
`scripts/bible/check.mjs` proves every verse against those sources. They are
read server-side only, through `lib/server/bible/` (`store` files and memory,
`chapter` pages and Bibles side by side, `passage` references in any language,
`search`, `words` Hebrew and Greek, `xrefs`). The default is the Berean
Standard Bible. Two versions are read live and never stored (`lib/bible-fetch.ts`):
the Bible in Basic English, and the ESV when `ESV_API_KEY` is set. What the
service worker may keep is what the server marks `X-May-Keep: 1`. Pages call the routes through
`lib/bible-study.ts`. `/bible/[book]/[chapter]` and `/verse/...` are dynamic
(ISR); on a transient upstream failure they **throw** (→ `error.tsx`, retried)
rather than caching a failure page.

**Quoting Scripture.** No verse is typed by hand. Data and pages write
`bible("John 3:16")` or `bible("John 3:16 WEB | from … to")`
(`lib/quote.ts`); `node --no-warnings scripts/bible/quotes.mjs` cuts the words
out of the Bible files into small tables in `data/quotes`, and
`tests/quotes.test.ts` fails if a table and its Bible differ or if Scripture is
typed in again. Counts on the site come from `scripts/facts.mjs`
(`data/facts.json`).

**Hearing Scripture.** `data/bible/audio-manifest.json` lists the chapters we
recorded with a computer voice; `data/bible/recordings.json` names the people who
read whole Bibles aloud and gave the recordings away. The player says which of
the two is speaking. To play a person's reading, put copies of the publisher's
files in our own storage and set `NEXT_PUBLIC_HUMAN_AUDIO_BASE_URL`
(`lib/tts/recordings.ts`).

**Searching Scripture.** `GET /api/bible/search?q=…` (rate-limited, bounded
input) runs `lib/bible-search.ts` over an in-memory index of one Bible, built when it is first searched:
every word must match (by word prefix), `"quoted phrases"` match exactly, and
results are ranked and faceted by testament and book. It is plain string
matching — no embeddings, no model — and it backs both `/search` and the
verse results in the command palette. The corpus never reaches the client
bundle.

**Saved pages, history, kept books.** Bookmarks live in the profile blob
(`saved`, synced like any other collection); recently-opened pages are
device-local (`lib/recents.ts`). "Keep a book offline"
(`lib/offline-books.ts`) writes a book's chapter pages into a Cache Storage
bucket that `public/sw.js` falls back to when the network is gone; that
bucket is unversioned so kept books survive a deploy.

**On-device state.** `lib/profile.ts` is the source of truth per device — a
single `Profile` blob in `localStorage`, read/written through `useProfile()`,
kept in sync across tabs via `storage` + custom events. The Secret Place
(journals/prayers) never leaves the device. "Slots" (`lib/slots.ts`)
namespace storage keys so multiple believers can share a device.

**Cloud sync (opt-in).** When signed in (`ProfileSyncBridge`, mounted in the
root layout), the profile pulls from the `profiles` table, merges with local via
`cloud-sync.mergeProfiles` (scalars: local wins; record collections:
union-merge by each collection's identity field — `verseId` for memory, `iso`
for nations, `id` for the rest), then debounced-pushes on change. The Secret
Place is stripped before anything is sent.

**Community surfaces.** Prayer wall (`prayer_requests` + `pray_for`/`flag`
RPCs), testimonies (editorial `pending`→`published` workflow), and the Wall of
Yeses (`sending_covenant` + `pray_for_yes`/`update_my_souls` RPCs) are all
Postgres tables. Reads are public (RLS-gated to safe rows/columns); writes go
through RLS policies and security-definer RPCs. Admin moderation is gated by an
`admin_emails` allowlist via `is_admin()`.

## How the browser reaches the database

There is no database client in the browser. Every cloud feature has a server
module in `lib/server/data/` holding its SQL and a matching `"use server"`
module in `lib/server/actions/`. The browser-side library (`lib/prayer-wall.ts`,
`lib/cohorts.ts`, …) keeps its old exports and calls those actions.

Each action looks up the signed-in person with `currentActor()` and runs its
SQL inside `asUser(actor, …)`. That opens a transaction, sets
`request.jwt.claims` and switches to the `authenticated` (or `anon`) role, the
same way PostgREST does. Migration `0000_platform.sql` recreates the small part
of Supabase the policies rely on (`auth.uid()`, `auth.jwt()`, the `anon` and
`authenticated` roles), so the RLS policies from `0001`–`0009` run unchanged and
still decide who can read and write what. `asSystem` skips RLS and is only used
for counts on the admin overview after the caller has been checked as an admin,
and for health checks.

Sign-in is Better Auth. Its tables live in a separate `identity` schema that
the app roles can't read; a trigger mirrors each user's id and email into
`auth.users` so foreign keys keep working. Sessions don't store IP addresses or
browser details.

## Security model

- **RLS everywhere.** Every cloud table enables row-level security. Public
  reads are restricted to safe rows, and (migration `0009`) sensitive PII
  columns (`contact`, `device_id`, `user_id`) are revoked from the `anon` role
  so anonymous visitors can never read them; admins are `authenticated` and
  keep access. anon INSERTs are column-restricted so server-controlled fields
  can't be forged.
- **Headers.** `next.config.js` sets CSP, HSTS, X-Frame-Options, Referrer- and
  Permissions-Policy on every route.
- **API hardening.** External inputs validated + bounded; `lib/rate-limit.ts`
  guards the email intake path; all outbound fetches use
  `lib/fetch-timeout.ts`; the Overpass church query sanitizes/​clamps inputs.
- **Secrets.** Server-only keys (`DATABASE_URL`, `BETTER_AUTH_SECRET`,
  `ESV_API_KEY`, `RESEND_API_KEY`, Google's client secret) are never sent to
  the client. `lib/server/*` imports `server-only` so a mistake fails the build. See `.env.example`.

## Key decisions

- **Editorial guardrails are load-bearing.** No LLM/AI in Scripture or
  theology; no streaks/gamification; no DMs; Wall of Yeses shows first name +
  country only; privacy-by-default. Preserve these in every change.
- **Additive over destructive.** Cloud writes are additive; deletions are
  soft/flagged for audit; the profile blob has no destructive migrations.
- **Degrade, don't crash.** Missing env vars, upstream failures, and full/
  disabled `localStorage` are all handled as graceful no-ops.

## Working on it

```bash
npm install
npm run dev         # http://localhost:3000
npm run lint        # ESLint (flat config, eslint-config-next)
npm test            # Vitest — pure logic + data invariants (+ tests/db with TEST_DATABASE_URL)
npm run db:migrate  # apply db/migrations to DATABASE_URL
npx tsc --noEmit    # strict typecheck
npm run build       # production build
```

CI (`.github/workflows/ci.yml`) runs typecheck + lint + test + build on every
push/PR.
