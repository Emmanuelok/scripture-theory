-- 0017 · one passage, many phones, each in its own language
--
-- Somebody leads a reading and the phones in the room follow by a short
-- code. A row says only where the reading is: a book, a chapter, a verse and
-- whether to read, read aloud together, or be still. There is no column for
-- a name, an account, an address or a word anybody typed, and the shape is
-- checked here, so none can be slipped in. Who is following is never stored.
--
-- A reading is deleted when its leader ends it, or twelve hours after it
-- last moved.

create or replace function public.reading_place_ok(p jsonb) returns boolean
  language sql immutable
  set search_path = public, pg_temp
  as $$
    -- anything missing makes a comparison null, and a check lets null through: so null is "no"
    select coalesce(jsonb_typeof(p) = 'object'
      and p ?& array['b', 'c', 'f', 't', 'v', 'm']
      and (select count(*) from jsonb_object_keys(case when jsonb_typeof(p) = 'object' then p else '{}' end)) = 6
      and p->>'b' ~ '^[1-3]?[a-z]{3,20}$'
      and p->>'m' in ('gather', 'read', 'all', 'still')
      and coalesce((
        select bool_and(jsonb_typeof(p->k) = 'number' and (p->>k) ~ '^[0-9]{1,3}$' and (p->>k)::int between 1 and 200)
          from unnest(array['c', 'f', 't', 'v']) k), false)
      and (p->>'f')::int <= (p->>'v')::int and (p->>'v')::int <= (p->>'t')::int, false)
  $$;

create table if not exists public.shared_reading (
  code      text primary key check (code ~ '^[2-9A-Y]{5}$'),
  -- a hash of the key only the leader's device has
  lead      bytea not null,
  place     jsonb not null check (public.reading_place_ok(place)),
  turn      integer not null default 1,
  moved_at  timestamptz not null default now()
);
create index if not exists shared_reading_moved_idx on public.shared_reading (moved_at);
alter table public.shared_reading enable row level security;
revoke all on public.shared_reading from anon, authenticated;

create or replace function public.open_reading(p_code text, p_key text, p_place jsonb) returns boolean
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  begin
    if length(p_key) < 32 then raise exception 'key too short'; end if;
    delete from shared_reading where moved_at < now() - interval '12 hours';
    insert into shared_reading (code, lead, place) values (p_code, sha256(convert_to(p_key, 'UTF8')), p_place)
      on conflict (code) do nothing;
    return found;
  end;
  $$;

-- The new turn, or null when there is no such reading or the key is not its own.
create or replace function public.move_reading(p_code text, p_key text, p_place jsonb) returns integer
  language sql security definer
  set search_path = public, pg_temp
  as $$
    update shared_reading set place = p_place, turn = turn + 1, moved_at = now()
     where code = p_code and lead = sha256(convert_to(p_key, 'UTF8'))
    returning turn
  $$;

create or replace function public.see_reading(p_code text) returns table (place jsonb, turn integer)
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select r.place, r.turn from shared_reading r
     where r.code = p_code and r.moved_at > now() - interval '12 hours'
  $$;

create or replace function public.end_reading(p_code text, p_key text) returns boolean
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  begin
    delete from shared_reading where code = p_code and lead = sha256(convert_to(p_key, 'UTF8'));
    return found;
  end;
  $$;

revoke all on function public.open_reading(text, text, jsonb) from public;
revoke all on function public.move_reading(text, text, jsonb) from public;
revoke all on function public.see_reading(text) from public;
revoke all on function public.end_reading(text, text) from public;
grant execute on function public.open_reading(text, text, jsonb) to anon, authenticated;
grant execute on function public.move_reading(text, text, jsonb) to anon, authenticated;
grant execute on function public.see_reading(text) to anon, authenticated;
grant execute on function public.end_reading(text, text) to anon, authenticated;
