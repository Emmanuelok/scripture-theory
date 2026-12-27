-- 0018 · how many have joined in one prayer
--
-- A person prays for today's nation, or for a situation in the news, and says
-- so. All that is kept is a number for that prayer and that day. There is no
-- column for a name, an account, an address, a country or a time, so nobody
-- can learn from it who prayed, or where.

create table if not exists public.joined_prayer (
  what  text not null check (what ~ '^(n:[A-Z]{2}|s:[A-Z]{2}-[a-z]{3,12})$'),
  day   date not null,
  n     integer not null default 0 check (n >= 0),
  primary key (what, day)
);
alter table public.joined_prayer enable row level security;
revoke all on public.joined_prayer from anon, authenticated;

create or replace function public.join_prayer(p_what text) returns integer
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  declare total integer;
  begin
    delete from joined_prayer where day < (now() at time zone 'utc')::date - 30;
    insert into joined_prayer as j (what, day, n) values (p_what, (now() at time zone 'utc')::date, 1)
      on conflict (what, day) do update set n = j.n + 1
      returning n into total;
    return total;
  end;
  $$;

-- Days turn at different hours round the world, so "today" is the last day and a half.
create or replace function public.joined_in_prayer(p_what text[]) returns table (what text, n integer)
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select j.what, sum(j.n)::integer from joined_prayer j
     where j.what = any(p_what[1:100]) and j.day >= ((now() - interval '12 hours') at time zone 'utc')::date
     group by j.what
  $$;

revoke all on function public.join_prayer(text) from public;
revoke all on function public.joined_in_prayer(text[]) from public;
grant execute on function public.join_prayer(text) to anon, authenticated;
grant execute on function public.joined_in_prayer(text[]) to anon, authenticated;
