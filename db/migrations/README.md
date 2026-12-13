# Scripture Theory · database migrations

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

Put maintainer addresses in the `ADMIN_EMAILS` variable (comma-separated).
They are added to `admin_emails` on every deploy. To remove one, delete the
row:

```sql
delete from admin_emails where email = 'old@example.com';
```

Sign in with an admin address and visit `/admin`.

## Notes

- The app degrades gracefully when `DATABASE_URL` is unset, so local
  development without a database still renders every page.
- `is_admin()` is defined once in `0005_prayer_admin.sql` and reused by
  every later migration; do not redefine it.
- Admin policies live in their table's migration, next to the schema they
  guard.
- Database tests (`tests/db/`) create a fresh database per file. Run them
  with `TEST_DATABASE_URL=postgres://postgres@localhost:5432/postgres npm test`.
