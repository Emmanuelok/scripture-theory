# ScriptureID

**Encounter JESUS. Engage the Word. Live the Kingdom. Belong to the Body.**

An inter-denominational, JESUS-centered discipleship platform. A multilingual Bible reader with online and offline editions, daily prayer for the nations, on-device
journals, a global Wall of Yeses (Project 1M), and the practices that have
shaped the Church for two thousand years — all free, free of ads, free of
tracking, free of any AI-generated Scripture or theology.

Hosted on **Railway**: the Next.js app and its Postgres database live in one
Railway project.

---

## Editorial principles (the non-negotiables)

- **JESUS alone, not denomination.** Where traditions differ, every voice is named.
- **No AI in Scripture or theology.** Every word in the Bible comes from a named
  human translation; every devotional from ScriptureID editorial. Zero LLM
  dependencies.
- **No streaks. No shame. No DMs.** Believers are met, not gamified.
- **Privacy by default.** The Secret Place, the Names, reading progress — all
  device-local. Cloud sync is opt-in. The Wall of Yeses shows first names +
  country only.
- **Free forever.** No paywall. No ads on Scripture-adjacent pages. No data sale.

---

## Tech stack

- **Next.js 16** (App Router, Turbopack) · TypeScript · React 18
- **Tailwind 3** (CSS variables for palette, class-based dark mode)
- **PostgreSQL** with row-level security, reached from the server with `pg`
- **Better Auth** for sign-in (email link, plus Google when it's configured)
- **Railway** for hosting the app and the database
- **Crossway ESV API** (optional, for the ESV translation)
- PWA (manifest + service worker + offline shell; any book of the Bible can
  be kept on the device)
- Our own copies of the offline Bibles (`data/bibles`), and full-text search in
  each of them: plain string matching on the server, no third-party service
- Zero AI / LLM dependencies

---

## Bible editions

The 21 editions listed in `scripts/bible/project-sources.json` are stored as one checked archive per edition under `data/bibles/packs`. The dev, build and test scripts expand them into the same 66 compressed book files as the existing Bibles. They require no network access. The reader and offline storage only receive individual requested books or chapters.

To refresh an edition, fetch the pinned sources with `scripts/bible/fetch.sh`, run `node scripts/bible/build.mjs --sources=DIR --only=ID`, verify with `node scripts/bible/check.mjs --sources=DIR --only=ID`, then run `node scripts/bible/packs.mjs --pack ID` and commit the pack with its manifest, check and licence record. Run `node scripts/facts.mjs` when editions change. Use the Node commands in this order so the previous pack is not unpacked over a newly built text.

The on-site directory combines the study reader with `data/bibles/world.json`. The latter contains titles, language codes, source IDs, coverage, licence and credit. The new reader resolves each ID on the server and shows text at `/bible/editions/[edition]`. There are no third-party reading destinations. Full text search, cross-edition comparison and offline copies remain specific to the study reader.

The prefixes identify the input format. `ao` uses AO Lab's JSON indexes and chapters, including eBible and Digital Bible Library titles. `gb` uses GetBible v2. `sm`, `pd` and `nl` use pinned Scrollmapper, Public Domain Bibles in English and BibleNLP revisions respectively. The `sc` entries load pinned Scholion Bible chapter files for the public-domain or openly licensed English editions. Only serve editions with documented permission for free, non-commercial reading. Preserve the text, credit and licence when refreshing the catalogue. Keep separately published scripts and spellings, remove duplicate sources and verify actual coverage, including extra books and gaps. Run `CHECK_BIBLE_SOURCES=1 npx vitest run tests/world-integration.test.ts` to audit live availability and coverage before release. Recompute totals with `node scripts/facts.mjs`. Counts distinguish complete Bibles, standalone Testaments and other collections. The optional publisher-key edition is counted in the runtime catalogue when enabled.

### Complete editions stored with the on-site reader

The `pack-` editions and the existing Nepali bookmark `ao-npi_ulb` use local, indexed archives in `data/bibles/reader-packs`. The reader verifies each requested book before opening it. No third-party request is needed for these editions. The Nepali source restores Psalm 120. These editions retain their source verse numbers and combined verses. The catalogue counts an edition once and a language code once, even when several editions share that code.

For provenance and refresh instructions see [the source review](scripts/bible/reader-sources.md).

## Quickstart

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. Most of the site works with no environment
variables at all. Sign-in, the Prayer Wall, groups, pastor tools and the admin
queues show a short "not switched on yet" note until a database is connected.

### Running with a database

You need PostgreSQL 15 or newer. Then:

```bash
cp .env.example .env.local     # fill in DATABASE_URL and BETTER_AUTH_SECRET
npm run db:migrate             # applies db/migrations/ in order
npm run dev
```

Set `AUTH_DEV_LOG_LINKS=1` while developing and sign-in links are printed in
the terminal instead of being emailed. Every variable is described in
[`.env.example`](.env.example).

---

## Deploy (Railway)

Everything runs in one Railway project with two services:

1. **Postgres**, from Railway's database template.
2. **web**, deployed from this GitHub repo. Railway builds it with Railpack.
   In the service's Settings, set:
   - **Pre-deploy command:** `node scripts/db-migrate.mjs`
   - **Start command:** `npm run start`
   - **Healthcheck path:** `/api/health`

On the web service, set at least:

| Variable | Value |
|---|---|
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |
| `BETTER_AUTH_SECRET` | a long random string (`openssl rand -base64 32`) |
| `SIGNUP_MODE` | `invite` while you're letting people in by hand, `open` later |
| `ADMIN_HANDLES` | the name(s) you'll sign in with as administrator, comma-separated |
| `ADMIN_CLAIM_CODE` | a one-time code of 16 or more random characters, to claim those names; delete it afterwards |
| `ADMIN_EMAILS` | optional: addresses that can open `/admin`, where sign-in by email or Google is set up |
| `RESEND_API_KEY` and `EMAIL_FROM` | optional, for sign-in links by email (Railway blocks SMTP on the Hobby plan, so email goes through Resend's HTTPS API) |
| `NEXT_PUBLIC_SITE_URL` | your public address, once you've added a domain |

Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to offer "Continue with
Google". The redirect URI to register with Google is
`https://<your-domain>/api/auth/callback/google`.

Migrations are tracked in `ops.schema_migrations`, so the pre-deploy step only
runs files it hasn't run before. `npm run db:status` lists what has been
applied. See [`db/migrations/README.md`](db/migrations/README.md).

### Letting the first people in

People sign in with a name and a passphrase they choose, so no email service
is needed. To become the first administrator, set `ADMIN_HANDLES` and
`ADMIN_CLAIM_CODE`, deploy, open `/account`, choose "I run this site", and make
your account with that name and the code. Then delete `ADMIN_CLAIM_CODE`.

With `SIGNUP_MODE=invite`, a new account needs an invitation code. Open
`/admin/people` and make one: each has a number of uses and an end date, and
can be stopped. Where sign-in by email is set up, you can invite addresses on
the same page. Anyone else can ask for an invitation, and their request shows
up there too.

---

## Daily operations

| Route | Purpose |
|---|---|
| `/admin` | Overview: people, invitations, feedback and what's waiting for review |
| `/admin/moderation` | One queue for everything that is waiting or was reported, and a log of every decision |
| `/admin/churches` | Verify a church, refuse with a reason, or withdraw |
| `/admin/people` | Invitation codes and addresses, invitation requests, administrators and moderators |
| `/admin/feedback` | Read what people send from `/feedback` |
| `/admin/health` | Whether the database, email and other services are connected |
| `/admin/testimonies` | Editorial review of submitted testimonies |
| `/admin/yeses` | Review the Wall of Yeses (every one waits) |
| `/admin/prayers` | Review prayer requests that are waiting or reported (three reports hide one) |

Admin pages are kept out of search engines. Access is checked in the database
itself, through row-level security, the list of administrators and the list of
moderators.

---

## Backup

See [`BACKUP.md`](BACKUP.md) for the full playbook: git mirror to a second host,
monthly `git bundle`, encrypted tarball, `pg_dump` of the Railway database, a
copy of the environment variables, and a monthly cron script.

---

## Repo map

```
app/                  Next.js routes — public pages, /admin, /api, feeds
components/           UI. shell/ is the app frame (header, mobile tab bar,
                      menu sheet, ⌘K palette, footer); ui/ is the shared kit;
                      the rest are grouped by room. The biggest are
                      TodayDashboard, CloudOfWitnesses, BibleChapter,
                      MemoryTrainer, NamesPanel, AdminPrayers, …
data/                 All editorial content — Bible canon, glossary (369 terms),
                      244 nations, devotional library, hymns, course material,
                      66 topical-index entries, liturgical calendar, …
lib/                  Pure libraries — site-map (the one source of
                      navigation), Scripture search, profile, calendar math,
                      spaced-repetition schedule, …
lib/server/           Server-only code: database pool, sign-in, and the
                      data/ + actions/ that every cloud feature goes through
db/migrations/        Authoritative database schema (0000–0011)
scripts/              db-migrate.mjs and other maintenance scripts
public/               Static assets — icons, manifest, service worker
```

---

## Contributing

Editorial guardrails are enforced by a multi-agent audit — see the latest
audit commit (`d0cb14c` and after) for the format. Before opening a PR
(all four are wired into CI — see `.github/workflows/ci.yml`):

1. `npx tsc --noEmit` — clean
2. `npm run lint` — clean (ESLint flat config + `eslint-config-next`)
3. `npm test` — green (Vitest: pure logic + data invariants). Set
   `TEST_DATABASE_URL` to a Postgres you don't mind tests creating and
   dropping databases in, and the database tests in `tests/db/` run too.
4. `npm run build` — clean

Editorial guardrails (no synthetic testimonies, no AI in Scripture, no
streaks language, no DM/chat surfaces, first-name + region only on the
public wall) must hold. See `ARCHITECTURE.md` for the system map.

---

## Built into the work

> "Each one must give as he has decided in his heart, not reluctantly or
> under compulsion, for God loves a cheerful giver."
> — *2 Corinthians 9:7*

If the Lord nudges you to help fund hosting, translation, or reaching new
language groups — `/give` on the live site.

Walk well.
