-- 0015 · a yes that isn't for the wall is counted, and nothing else
--
-- The form has always said "uncheck this if you live somewhere it is
-- dangerous to follow Jesus; your yes still counts". Until now such an entry
-- was refused. A yes like that now adds one to a single number. There is no
-- row for it, no name, no country, no words, no account, no device and no
-- time, so there is nothing that could be handed over, stolen or guessed.
--
-- One number means one row, updated in place. Nothing here records when it
-- last changed.

create table if not exists public.yes_tally (
  only_row       boolean primary key default true check (only_row),
  private_yeses  bigint not null default 0 check (private_yeses >= 0)
);
insert into public.yes_tally default values on conflict do nothing;
alter table public.yes_tally enable row level security;
revoke all on public.yes_tally from anon, authenticated;

create or replace function public.say_private_yes() returns bigint
  language sql security definer
  set search_path = public, pg_temp
  as $$ update yes_tally set private_yeses = private_yeses + 1 returning private_yeses $$;
revoke all on function public.say_private_yes() from public;
grant execute on function public.say_private_yes() to anon, authenticated;

-- Everyone who has said yes: entries on the wall, entries waiting for a
-- moderator, and private ones. Hidden entries aren't counted.
create or replace function public.count_yeses() returns bigint
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select (select count(*) from sending_covenant where not hidden) + coalesce((select private_yeses from yes_tally), 0)
  $$;
revoke all on function public.count_yeses() from public;
grant execute on function public.count_yeses() to anon, authenticated;

-- Take your public entry off the wall for good and keep only the count.
create or replace function public.make_my_yes_private() returns boolean
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  begin
    if auth.uid() is null then raise exception 'authentication required'; end if;
    delete from sending_covenant where user_id = auth.uid();
    if not found then return false; end if;
    update yes_tally set private_yeses = private_yeses + 1;
    return true;
  end;
  $$;
revoke all on function public.make_my_yes_private() from public;
grant execute on function public.make_my_yes_private() to authenticated;

create or replace function public.my_yes()
  returns table (id uuid, first_name text, region text, prayer text, said_yes_at timestamptz, public boolean,
                 souls_walking_with integer, prayed_for_count integer, review text)
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select y.id, y.first_name, y.region, y.prayer, y.said_yes_at, y.public, y.souls_walking_with, y.prayed_for_count, y.review
      from sending_covenant y where y.user_id = auth.uid()
  $$;
revoke all on function public.my_yes() from public;
grant execute on function public.my_yes() to authenticated;
