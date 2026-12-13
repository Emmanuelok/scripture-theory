# Backing up Scripture Theory

Three things to back up. The codebase, the database, and the configuration that
ties them together.

## 1 · Codebase

The git repository on GitHub is the primary backup. Everything anyone has ever
committed lives there. To make that backup resilient against a single account
loss, mirror it elsewhere.

### Local working copy (everyday safety)

You already have one. Keep it pushed.

```bash
git push -u origin claude/scripture-theory-ai-platform-oVCIS
git push origin main
```

### Mirror to a second remote (recommended once a month)

Add a second git host so a GitHub outage or account incident doesn't lock you out.

```bash
# GitLab, Codeberg, Forgejo — any will do. Create the empty repo there first.
git remote add gitlab git@gitlab.com:your-user/scripture-theory.git
git push gitlab --mirror   # pushes every branch + tag
```

To refresh later:

```bash
git push gitlab --mirror
```

### Cold offline bundle (yearly snapshot)

A single file you can hand someone or burn to a drive:

```bash
git bundle create scripture-theory-$(date +%Y-%m-%d).bundle --all
```

Restore with `git clone scripture-theory-YYYY-MM-DD.bundle`.

### Encrypted full archive (paranoia tier)

Includes git history, untracked work-in-progress, `.env.local` if you have it:

```bash
cd ..
tar --exclude='scripture-theory/node_modules' \
    --exclude='scripture-theory/.next' \
    -czf scripture-theory-$(date +%Y-%m-%d).tar.gz scripture-theory/

# Encrypt with a passphrase (age, gpg, or openssl)
gpg --symmetric --cipher-algo AES256 scripture-theory-*.tar.gz
# → scripture-theory-YYYY-MM-DD.tar.gz.gpg
```

Keep the encrypted archive somewhere off-machine (1Password file vault, an
external drive, Backblaze B2, etc.). Without the passphrase the contents are
unreadable.

## 2 · Database (Railway Postgres)

The code can be rebuilt from git, but the people's accounts, testimonies, the
Wall of Yeses, prayer requests, groups and the admin list live only in the
database. Back it up.

### Railway's own backups

On the Pro plan, Railway can take scheduled backups of the Postgres volume
(open the Postgres service and look for the **Backups** tab). The Hobby plan
doesn't include them, so take manual dumps, and always take one before a
risky change.

### Manual `pg_dump` (recommended monthly)

On the Postgres service, copy `DATABASE_PUBLIC_URL` from the Variables tab
(the plain `DATABASE_URL` only works inside Railway's private network). Use a
`pg_dump` that is the same major version as the server or newer.

```bash
export ST_DB_URL='postgresql://…'   # DATABASE_PUBLIC_URL; keep it out of shell history

# Full dump (schema + every row)
pg_dump --no-owner --no-privileges --format=custom \
        "$ST_DB_URL" > scripture-theory-$(date +%Y-%m-%d).dump
```

The dump holds email addresses and private prayer requests, so encrypt it
(`gpg --symmetric`) before it leaves your machine.

### Restoring

Restore into an empty database in two steps: first let the migrations build
the schema, roles and permissions, then load the rows.

```bash
# 1. Build the schema (leave ADMIN_EMAILS unset so the dump's list is used)
DATABASE_URL="$TARGET_DB_URL" node scripts/db-migrate.mjs

# 2. Load the data
pg_restore --data-only --disable-triggers --exclude-schema=ops \
           --dbname="$TARGET_DB_URL" scripture-theory-YYYY-MM-DD.dump
```

`--disable-triggers` stops the sign-in tables from copying users a second time
while rows load, and `--exclude-schema=ops` skips the migration log, which step
1 already wrote. Then point the web service's `DATABASE_URL` at the restored
database and redeploy.

### What lives where

| Where | What it has | If you lose it |
|---|---|---|
| Git repo | Every line of code + the migration SQL | Mirror remote, bundle, archive |
| Railway Postgres | Accounts, testimonies, Wall of Yeses, prayer requests, groups, admin list, synced profiles, feedback | `pg_dump` backups (+ Railway's on Pro) |
| User devices | Each believer's `localStorage` (reading plans, the Secret Place, the Names) | The device-bridge export (already shipped at `/me`) |
| Railway variables | `BETTER_AUTH_SECRET`, `RESEND_API_KEY`, `ESV_API_KEY`, Google sign-in, give URLs | An encrypted copy (below) |

## 3 · Configuration (variables + secrets)

Keep an off-machine copy of the web service's variables. With the Railway CLI
linked to the project:

```bash
# Print the variables as KEY=value lines (only in a trusted terminal)
railway variables --service web --kv > .env.production

# Encrypt and store
gpg --symmetric --cipher-algo AES256 .env.production
mv .env.production.gpg ~/path/to/secure/backup/
rm .env.production
```

Or keep them in a password manager's secure note labelled "Scripture Theory ·
Railway". If `BETTER_AUTH_SECRET` is lost, everyone is signed out but no data is
lost: set a new one and people sign in again.

## A simple ritual

Once a month, run this script:

```bash
#!/bin/sh
# Place at ~/bin/backup-scripture-theory.sh
set -e
DATE=$(date +%Y-%m-%d)
cd ~/projects/scripture-theory

# 1. Codebase
git push origin --all
git push origin --tags
git push gitlab --mirror 2>/dev/null || true
git bundle create ~/Backups/scripture-theory-$DATE.bundle --all

# 2. Database
pg_dump --no-owner --no-privileges --format=custom \
        "$ST_DB_URL" > ~/Backups/scripture-theory-$DATE.dump

echo "Backed up to ~/Backups/scripture-theory-$DATE.*"
```

Add it to a calendar reminder or cron job:

```cron
0 4 1 * * /Users/you/bin/backup-scripture-theory.sh >> /tmp/st-backup.log 2>&1
```

That's it. Three things, three places off your laptop, monthly.
