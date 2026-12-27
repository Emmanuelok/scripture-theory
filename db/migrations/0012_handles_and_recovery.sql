-- 0012 · accounts that need no email address
--
-- Some believers can't safely leave an email address. This adds what an
-- account made with only a chosen name (a handle) and a passphrase needs:
--
--   identity."user"             two columns for Better Auth's username plugin
--   identity.recovery_key       a hash of the proof made from the recovery key
--   identity.age_confirmation   the fact and time someone confirmed they are
--                               16 or over (never a birth date)
--   identity.rate_limit         counters that survive a restart; the key is a
--                               keyed hash, so no IP address is ever stored
--   identity.admin_handles      handles the operator set aside for admins, and
--                               the hash of the one-time code that claims one
--   public.staff_roles          who is an admin or a moderator, by account
--   public.invite_codes         invitation codes, for people with no email
--
-- The `identity` schema is closed to the request roles (0010), so everything
-- in it is reachable only from the server's own connection.
--
-- Additive: nothing is dropped, and every existing row stays valid.

-- ── Handles ───────────────────────────────────────────────────────
-- "username" is the normalised handle that must be unique (lower case,
-- Unicode NFKC); "displayUsername" keeps the spelling the person typed.
-- Accounts made with an email link or Google have neither.
alter table identity."user" add column if not exists "username" text;
alter table identity."user" add column if not exists "displayUsername" text;
create unique index if not exists "user_username_key" on identity."user" ("username");

-- ── Recovery key ──────────────────────────────────────────────────
-- The key itself is made on the person's device and never sent. The server
-- gets a proof derived from it (HKDF, see lib/recovery-key.ts) and keeps
-- only a salted scrypt hash of that proof.
create table if not exists identity.recovery_key (
  user_id     uuid primary key references identity."user" ("id") on delete cascade,
  hash        text not null,
  created_at  timestamptz not null default now()
);

-- ── Age ───────────────────────────────────────────────────────────
create table if not exists identity.age_confirmation (
  user_id       uuid primary key references identity."user" ("id") on delete cascade,
  confirmed_at  timestamptz not null default now()
);

-- Used by the triggers in 0014 to refuse public posts from an account that
-- hasn't confirmed it. Answers only about the person asking.
create or replace function public.my_age_confirmed() returns boolean
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
  as $$ select exists(select 1 from identity.age_confirmation where user_id = auth.uid()) $$;
revoke all on function public.my_age_confirmed() from public;
grant execute on function public.my_age_confirmed() to anon, authenticated;

-- ── Rate limits ───────────────────────────────────────────────────
create table if not exists identity.rate_limit (
  key         text primary key,
  hits        integer not null default 1,
  expires_at  timestamptz not null
);
create index if not exists rate_limit_expires_idx on identity.rate_limit (expires_at);

-- ── Handles set aside for administrators ──────────────────────────
-- Filled by scripts/db-migrate.mjs from ADMIN_HANDLES and ADMIN_CLAIM_CODE.
-- Being listed grants nothing. A listed handle can't be registered without
-- the code, and an account that already has it isn't an admin until the code
-- is entered. Each handle can be claimed once.
create table if not exists identity.admin_handles (
  handle      text primary key,
  code_hash   text,
  created_at  timestamptz not null default now(),
  claimed_by  uuid references identity."user" ("id") on delete set null,
  claimed_at  timestamptz
);

-- ── Admins and moderators ─────────────────────────────────────────
create table if not exists public.staff_roles (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  role        text not null check (role in ('admin', 'moderator')),
  -- The handle when the role was given, so the list can be read.
  label       text not null check (char_length(label) between 1 and 120),
  granted_by  uuid references auth.users (id) on delete set null,
  granted_at  timestamptz not null default now()
);
alter table public.staff_roles enable row level security;
revoke all on public.staff_roles from anon, authenticated;
grant select on public.staff_roles to authenticated;

-- is_admin() is defined in 0005 and used by every admin policy. It now also
-- recognises an account in staff_roles. auth.email() is passed only for an
-- address the person has proved is theirs (lib/server/session.ts).
create or replace function public.is_admin() returns boolean
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select exists(select 1 from admin_emails where email = auth.email())
        or exists(select 1 from staff_roles where user_id = auth.uid() and role = 'admin')
  $$;
grant execute on function public.is_admin() to anon, authenticated;

-- Moderators can work the moderation queue. Admins can too.
create or replace function public.is_moderator() returns boolean
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select public.is_admin()
        or exists(select 1 from staff_roles where user_id = auth.uid() and role = 'moderator')
  $$;
revoke all on function public.is_moderator() from public;
grant execute on function public.is_moderator() to anon, authenticated;

drop policy if exists "staff_roles_admin_read" on public.staff_roles;
create policy "staff_roles_admin_read"
  on public.staff_roles for select to authenticated
  using ( public.is_admin() );

-- ── Invitation codes ──────────────────────────────────────────────
create table if not exists public.invite_codes (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique check (code ~ '^[2-9A-Z]{10}$'),
  note        text check (note is null or char_length(note) <= 200),
  max_uses    integer not null default 1 check (max_uses between 1 and 500),
  uses        integer not null default 0 check (uses >= 0),
  created_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz,
  revoked_at  timestamptz
);
alter table public.invite_codes enable row level security;
revoke all on public.invite_codes from anon, authenticated;
grant select on public.invite_codes to authenticated;
grant insert (code, note, max_uses, created_by, expires_at) on public.invite_codes to authenticated;
grant update (revoked_at) on public.invite_codes to authenticated;

drop policy if exists "invite_codes_admin_all" on public.invite_codes;
create policy "invite_codes_admin_all"
  on public.invite_codes for all to authenticated
  using ( public.is_admin() )
  with check ( public.is_admin() );
