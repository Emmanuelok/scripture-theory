-- Scripture Theory · 0010 · sign-in accounts (Better Auth)
--
-- Better Auth keeps people, sessions, linked Google accounts and one-time
-- email links in its own schema, `identity`. The request roles (`anon`,
-- `authenticated`) have no access to it at all: only the server's own
-- connection reads it, through Better Auth.
--
-- A trigger copies each person's id and email into auth.users, which the
-- rest of the schema references. Deleting a person here deletes them from
-- auth.users too, and the foreign keys in 0001–0009 then remove or detach
-- their data exactly as they did before.
--
-- Column names follow Better Auth's defaults (camelCase, quoted). Generated
-- with Better Auth 1.7 (`advanced.database.generateId: "uuid"`).

create schema if not exists identity;
revoke all on schema identity from public;
revoke all on schema identity from anon, authenticated;

create table if not exists identity."user" (
  "id"            uuid default pg_catalog.gen_random_uuid() not null primary key,
  "name"          text not null,
  "email"         text not null unique,
  "emailVerified" boolean not null,
  "image"         text,
  "createdAt"     timestamptz default current_timestamp not null,
  "updatedAt"     timestamptz default current_timestamp not null
);

create table if not exists identity."session" (
  "id"         uuid default pg_catalog.gen_random_uuid() not null primary key,
  "expiresAt"  timestamptz not null,
  "token"      text not null unique,
  "createdAt"  timestamptz default current_timestamp not null,
  "updatedAt"  timestamptz not null,
  -- Kept empty: lib/server/auth.ts turns off IP tracking and drops the user agent.
  "ipAddress"  text,
  "userAgent"  text,
  "userId"     uuid not null references identity."user" ("id") on delete cascade
);

create table if not exists identity."account" (
  "id"                    uuid default pg_catalog.gen_random_uuid() not null primary key,
  "accountId"             text not null,
  "providerId"            text not null,
  "userId"                uuid not null references identity."user" ("id") on delete cascade,
  "accessToken"           text,
  "refreshToken"          text,
  "idToken"               text,
  "accessTokenExpiresAt"  timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  "scope"                 text,
  "password"              text,
  "createdAt"             timestamptz default current_timestamp not null,
  "updatedAt"             timestamptz not null
);

create table if not exists identity."verification" (
  "id"          uuid default pg_catalog.gen_random_uuid() not null primary key,
  "identifier"  text not null,
  "value"       text not null,
  "expiresAt"   timestamptz not null,
  "createdAt"   timestamptz default current_timestamp not null,
  "updatedAt"   timestamptz default current_timestamp not null
);

create index if not exists "session_userId_idx" on identity."session" ("userId");
create index if not exists "account_userId_idx" on identity."account" ("userId");
create index if not exists "verification_identifier_idx" on identity."verification" ("identifier");

-- ── Mirror people into auth.users ─────────────────────────────────
create or replace function identity.mirror_user() returns trigger
  language plpgsql
  security definer
  set search_path = pg_catalog
  as $$
  begin
    if tg_op = 'INSERT' then
      insert into auth.users (id, email, created_at)
        values (new."id", lower(new."email"), new."createdAt")
        on conflict (id) do update set email = excluded.email, updated_at = now();
    elsif tg_op = 'UPDATE' then
      update auth.users set email = lower(new."email"), updated_at = now() where id = new."id";
    elsif tg_op = 'DELETE' then
      delete from auth.users where id = old."id";
    end if;
    return null;
  end
  $$;

drop trigger if exists mirror_user on identity."user";
create trigger mirror_user
  after insert or update of "email" or delete on identity."user"
  for each row execute function identity.mirror_user();
