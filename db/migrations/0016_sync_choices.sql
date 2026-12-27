-- 0016 · sync: deletions that stick, a choice of what is carried, and
--         records only the person can read
--
--   rev      goes up by one on every save. A device says which version it
--            started from, so two devices can't silently overwrite each other.
--   marks    when each record was last changed or deleted, by kind and id, so
--            a deletion on one device isn't undone by another.
--   kinds    the kinds of record this person chose to carry.
--   locked   the most private kinds, encrypted on the device (lib/vault.ts).
--            The server holds only ciphertext and can't read it.
--
--   sync_keys  the key that opens `locked`, itself locked with a key derived
--              from the person's recovery key, which the server never sees.

alter table public.profiles add column if not exists rev bigint not null default 0;
alter table public.profiles add column if not exists marks jsonb not null default '{}'::jsonb;
alter table public.profiles add column if not exists kinds jsonb;
alter table public.profiles add column if not exists locked jsonb not null default '{}'::jsonb;

create table if not exists public.sync_keys (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  wrapped     text not null check (wrapped ~ '^v1\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{64}$'),
  updated_at  timestamptz not null default now()
);
alter table public.sync_keys enable row level security;
revoke all on public.sync_keys from anon, authenticated;
grant select, insert, update, delete on public.sync_keys to authenticated;
revoke all on public.profiles from anon;

drop policy if exists "sync_keys_own" on public.sync_keys;
create policy "sync_keys_own"
  on public.sync_keys for all to authenticated
  using ( user_id = auth.uid() )
  with check ( user_id = auth.uid() );
