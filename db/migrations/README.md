# ScriptureID · database migrations

The schema for Railway Postgres (any Postgres 14+ works). Files run once
each, in name order, each inside its own transaction.

| # | File | What it adds |
|---|------|--------------|
| 0000 | `0000_platform.sql` | The `auth` schema (`auth.users`, `auth.uid()`, `auth.email()`) and the `anon` / `authenticated` roles that the row-level security below relies on |
| 0001 | `0001_profiles.sql` | Cloud copy of the on-device profile |
| 0002 | `0002_pastor.sql` | Pastor / church claim records and introduction requests |
| 0003 | `0003_prayer_wall.sql` | Prayer requests, intercessions, flags, RPCs |
| 0004 | `0004_cohorts.sql` | Course cohorts for the discipleship track |
| 0005 | `0005_prayer_admin.sql` | `admin_emails` allowlist, `is_admin()`, admin policies on the Prayer Wall |
| 0006 | `0006_testimonies.sql` | Testimonies table + editorial RLS (depends on 0005) |
| 0007 | `0007_sending_covenant.sql` | Project 1M Cloud of Witnesses + `pray_for_yes` RPC (depends on 0005) |
| 0008 | `0008_sending_update_hardening.sql` | Replaces the over-broad Wall update policy with an `update_my_souls` RPC (depends on 0007) |
| 0009 | `0009_pii_column_hardening.sql` | Column-level privilege lockdown: keeps `contact`/`device_id`/`user_id` out of anonymous reads and forgeable columns out of anonymous inserts |
| 0010 | `0010_identity.sql` | Sign-in tables for Better Auth in the `identity` schema, mirrored into `auth.users` by a trigger |
| 0011 | `0011_first_batch.sql` | Invite list, invitation requests and feedback |
| 0012 | `0012_handles_and_recovery.sql` | Accounts with a name and a passphrase, recovery-key hashes, the 16-or-over confirmation, rate-limit counters, set-aside administrator names, `staff_roles` (admins and moderators), invitation codes |
| 0013 | `0013_verified_pastors.sql` | A church claim gives nothing until an administrator verifies it |
| 0014 | `0014_moderation.sql` | Review and automatic checks, reports, blocking, the moderation queue and log, daily limits, private ownership of nameless posts, a testimony's city kept from readers |
| 0015 | `0015_private_yes.sql` | A yes that isn't for the wall is one number and nothing else |
| 0016 | `0016_sync_choices.sql` | Sync choices, deletions that stick, ciphertext for the most private kinds |
| 0017 | `0017_shared_reading.sql` | Every tongue at once: where a shared reading is, by a five-letter code, and nothing about who follows |

## How access works

The app never connects as a privileged user on anyone's behalf. For each
request, `lib/server/db.ts` opens a transaction, switches to the `anon` or
`authenticated` role and stores the signed-in person's id and email where
`auth.uid()` and `auth.email()` read them. The policies in these files then
decide what that person can see and change. The schema was first written for
Supabase, and `0000_platform.sql` recreates the pieces of Supabase it needs,
so the policies run unchanged.

## Running them

On Railway they run automatically: the web service's pre-deploy command is
`node scripts/db-migrate.mjs`, so a deploy only goes live once the
database is up to date.

Locally:

```bash
DATABASE_URL=postgres://… npm run db:migrate   # apply anything new
DATABASE_URL=postgres://… npm run db:status    # list what has run
```

Never edit a file that has already been applied to a live database. Add a
new numbered file instead; the runner warns if an applied file has changed.

## Admins

There are two ways to become an administrator. `is_admin()` recognises both.

**By name, with no email service.** Set two variables on the web service and
deploy:

- `ADMIN_HANDLES`: the name or names you will sign in with, comma-separated.
- `ADMIN_CLAIM_CODE`: at least 16 random characters. Keep it to yourself.

`scripts/db-migrate.mjs` writes each name to `identity.admin_handles` with a
scrypt hash of the code. From then on:

- Nobody can make an account with a name listed there without the code, even if
  they guess that the name is special. The refusal is the same as for any name
  that is taken.
- Whoever has the code opens `/account`, chooses "I run this site", and makes
  the account. If they already have an account with that name, they enter the
  code while signed in.
- The code works once for each name. The account becomes a row in
  `staff_roles`, so the right to administer belongs to the account, not to the
  name or the variable.
- Every deploy takes the code away from names that haven't been claimed and
  gives it back only to those still listed. So deleting `ADMIN_CLAIM_CODE`
  disarms it. Delete it once you've used it.
- Wrong codes are limited to 5 an hour from one address and 30 an hour in all.

An administrator can make other people administrators or moderators, and stop
them, at `/admin/people`. A moderator can use the moderation queue and nothing
else. Administrators can't remove themselves, so there is always one left.

**By email**, where sign-in by email or Google is set up. Put addresses in
`ADMIN_EMAILS` (comma-separated). They are added to `admin_emails` on every
deploy. To remove one, delete the row:

```sql
delete from admin_emails where email = 'old@example.com';
```

Only a verified address counts. The internal placeholder address of an account
made with a name (`…@no-email.invalid`) never does.

## Notes for 0014: what shows, and when

| Kind | What happens | Why |
|---|---|---|
| Testimony | Always waits. Only an administrator can publish. | It's long, personal and lasting, and it can identify other people. |
| Wall of Yeses | Always waits for a moderator. | A name and a country on a public wall can put someone in danger. |
| Prayer request | Waits until three of the person's requests have been approved and none was hidden in the last 90 days. Then it shows at once if it passes the automatic checks. | A new account can't reach the public unseen, and people who are known aren't kept waiting. |
| Group prayer | Shows to the group at once unless the checks notice abusive language, money or a repeat. Then the leader or a moderator decides. | The group is private and its leader is present. A person in crisis must reach their group at once. |

The automatic checks (`auto_check`) look for links, email addresses, phone
numbers, ways to make contact, home addresses, requests for money, words of
crisis or danger, abusive language, shouting and repeats. They never publish a
first post and never delete anything. They only decide whether a person looks
first.

Three reports from three different accounts hide an item until a moderator has
looked at it. Editing or marking it answered doesn't bring it back, and neither
does deleting the reporting accounts.

Limits for one account in one day: 5 prayer requests, 30 group prayers, 3
testimonies, 3 yeses, 5 new groups, 5 introductions, 20 reports.

**Blocking.** A block hides what the blocked person posts under the name you
saw. It must not become a way to find out who wrote a nameless post, so:

- blocking the author of a nameless post, or of a story with initials only,
  hides that one item and nothing else;
- a block made on the public walls and a block made in a group are kept apart
  (`blocks.place`), because otherwise blocking someone in a group and watching
  what vanished from the Prayer Wall would show which posts were theirs;
- either kind keeps the person out of the groups you lead.

**Whose post it is.** `user_id` is always stored. No request role may select
that column on any public table. People reach their own posts through functions
such as `my_prayer_ids()`, and moderators see a nameless post as nameless.

## Notes

- The app degrades gracefully when `DATABASE_URL` is unset, so local
  development without a database still renders every page.
- `is_admin()` was first defined in `0005_prayer_admin.sql`. `0012` redefines it
  to accept `staff_roles` as well as `admin_emails`. Every policy calls it by
  name, so change it in one place and nowhere else.
- In a function written in `language sql`, a bare name means the column before
  it means the parameter. A parameter called `city` compared with a column
  called `city` is always equal. Name parameters differently (`ask_city`).
  `0013` had this fault while it was being written, and it let a verified
  pastor see every city.
- The checks in `0014` run in `before` triggers that apply when `current_user`
  is `anon` or `authenticated`. A `security definer` function passes through
  them, so it has to do its own checks.
- `tests/db/upgrade.test.ts` builds a database at `0011` with rows in it, runs
  the migrator and checks that nothing is lost. Add a row there for each new
  table.
- Admin policies live in their table's migration, next to the schema they
  guard.
- Database tests (`tests/db/`) create a fresh database per file. Run them
  with `TEST_DATABASE_URL=postgres://postgres@localhost:5432/postgres npm test`.
