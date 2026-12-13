-- Scripture Theory · 0000 · the pieces of Postgres the rest of the schema expects
--
-- The schema in 0001–0009 was first written for Supabase. Its row-level
-- security policies call auth.uid() and auth.email(), and its grants name
-- the `anon` and `authenticated` roles. On Railway the app talks to plain
-- Postgres, so this file creates exactly those pieces. With them in place,
-- 0001–0009 run unchanged and keep enforcing the same privacy rules.
--
-- How it works at runtime (see lib/server/db.ts): every request opens a
-- transaction, switches to the `anon` or `authenticated` role, and stores
-- the signed-in person's id and email in `request.jwt.claims`. The functions
-- below read that setting back, so each policy sees who is asking.
--
-- Safe to run more than once.

-- ── Roles ─────────────────────────────────────────────────────────
-- NOLOGIN: nobody connects as these roles; the app switches into them
-- inside a transaction. They never bypass row-level security.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin noinherit;
  end if;
  -- A non-superuser owner needs membership to switch into the roles.
  if not (select rolsuper from pg_roles where rolname = current_user) then
    execute format('grant anon, authenticated to %I', current_user);
  end if;
end $$;

-- ── auth schema ───────────────────────────────────────────────────
create schema if not exists auth;

-- One row per person who has signed in. Tables in public reference
-- auth.users(id). Rows are written only by the trigger on identity."user"
-- (see 0010), never by the app's request roles.
create table if not exists auth.users (
  id          uuid primary key,
  email       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists users_email_idx on auth.users (lower(email));

create or replace function auth.jwt() returns jsonb
  language sql stable
  as $$
    select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
  $$;

create or replace function auth.uid() returns uuid
  language sql stable
  as $$ select nullif(auth.jwt() ->> 'sub', '')::uuid $$;

create or replace function auth.email() returns text
  language sql stable
  as $$ select nullif(lower(auth.jwt() ->> 'email'), '') $$;

create or replace function auth.role() returns text
  language sql stable
  as $$ select coalesce(nullif(auth.jwt() ->> 'role', ''), 'anon') $$;

grant usage on schema auth to anon, authenticated;
grant execute on function auth.jwt(), auth.uid(), auth.email(), auth.role() to anon, authenticated;
revoke all on auth.users from anon, authenticated;

-- ── public schema privileges ──────────────────────────────────────
-- Same defaults Supabase applies: the request roles may touch tables in
-- public, and row-level security plus column grants (0009) decide what
-- each role can actually see and change. Every table that holds personal
-- data turns RLS on in its own migration.
grant usage on schema public to anon, authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;
