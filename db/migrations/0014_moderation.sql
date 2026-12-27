-- 0014 · every public contribution is checked, can be reported, and stays
--         its author's
--
-- What shows, and when (the reasoning is in the notes for 0014 in README.md):
--   testimonies      always wait for an editor
--   Wall of Yeses    always waits for a moderator
--   Prayer Wall      waits for a moderator until three of the person's
--                    requests have been approved; after that a request that
--                    passes the automatic checks shows at once
--   group prayers    show to the group at once if they pass the automatic
--                    checks; otherwise they wait for the leader or a moderator
--
-- The database decides this in BEFORE triggers, so no caller can skip it. The
-- triggers run with the rights of whoever is writing: a direct write by a
-- visitor or a signed-in person is checked, and the SECURITY DEFINER functions
-- in this file, which do their own checks, are not.
--
-- Whose post it is: user_id is always kept, so people can see, edit and
-- delete what they posted, and no request role may read that column at all.
--
-- Additive. Posts already on the walls stay there.

-- ── Small helpers ─────────────────────────────────────────────────
create or replace function public.name_key(t text) returns text
  language sql immutable
  as $$ select nullif(lower(regexp_replace(btrim(normalize(coalesce(t, ''), NFKC)), '\s+', ' ', 'g')), '') $$;
grant execute on function public.name_key(text) to anon, authenticated;

-- What a machine can notice in a text. An empty answer means nothing was
-- noticed, not that the text is fine. Only used to decide what waits.
create or replace function public.auto_check(t text) returns text[]
  language sql immutable
  as $$
    with x as (select lower(normalize(coalesce(t, ''), NFKC)) as s, coalesce(t, '') as raw)
    select array_remove(array[
      case when s ~ '(https?:|www\.|\y(t|wa|bit|fb)\.(me|ly|com)\y|[a-z0-9-]+\.(com|org|net|info|io|ly|app|xyz|site|online|shop|biz|club|live|link)\y)' then 'link' end,
      case when s ~ '[^\s@]+@[^\s@]+\.[^\s@]+' or s ~ '\y(at|dot) ?(gmail|yahoo|hotmail|outlook|icloud|protonmail)\y' or s ~ '\y(gmail|yahoo|hotmail|outlook|icloud|protonmail)\y' then 'email' end,
      case when s ~ '(\+|\y)\d([\s().-]*\d){7,}' then 'phone' end,
      case when s ~ '(^|\s)@[a-z0-9_.]{3,}' or s ~ '\y(whats ?app|telegram|instagram|snapchat|tiktok|messenger|wechat|imo|dm me|text me|call me|inbox me|add me)\y' then 'contact' end,
      case when s ~ '\y\d{1,5}[a-z]?\s+([a-z''.-]+\s+){1,3}(street|st|road|rd|avenue|ave|lane|ln|close|crescent|drive|dr|estate|boulevard|blvd)\y' then 'address' end,
      case when s ~ '\y(cash ?app|pay ?pal|venmo|zelle|mobile money|momo|m-?pesa|bank account|account number|western union|moneygram|bitcoin|crypto|usdt|forex|gift ?cards?|go ?fund ?me|sow a seed|seed offering|send (me )?money|investment|loan)\y' or raw ~ '[$€£₦₵₹]\s?\d' then 'money' end,
      case when s ~ '\y(suicid\w*|kill (my|him|her)self|killing myself|end(ing)? (my|it) (own )?(life|all)|tak(e|ing) my own life|want(ed)? to die(?! (to|for|daily)\y)|wanna die|better off dead|don.?t want to (live|be alive)|no reason to live|self.?harm\w*|cut(ting)? myself|hurt(ing)? myself|overdos\w*|suicidio|suicidar\w*|quiero morir|matarme|suicídio|quero morrer|me matar|veux mourir|me suicider|kujiua|nataka kufa)\y' then 'crisis' end,
      case when s ~ '\y(beats? me|beating me|hits? me|hitting me|rap(e|ed|es|ing)|molest\w*|sexually (abus|assault)\w*|abus(e|es|ed|ing) (me|her|him|us|my)|threaten(s|ed|ing)? to kill|going to kill|held against my will|traffick\w*)\y' then 'danger' end,
      case when s ~ '\y(fuck\w*|motherfuck\w*|shit(ty|head)?|bitch\w*|bastard\w*|asshole\w*|cunt\w*|whore\w*|slut\w*|nigg(a|er)\w*|fagg?ot\w*|retard(ed)?|porn\w*|nudes?|go to hell|burn in hell)\y' then 'language' end,
      case when char_length(regexp_replace(raw, '[^A-Za-z]', '', 'g')) >= 24
            and char_length(regexp_replace(raw, '[^A-Z]', '', 'g')) > 0.7 * char_length(regexp_replace(raw, '[^A-Za-z]', '', 'g')) then 'shouting' end,
      case when s ~ '(.)\1{7,}' then 'repeated' end
    ], null)
    from x
  $$;
grant execute on function public.auto_check(text) to anon, authenticated;

-- ── How much one account may post in a day ────────────────────────
create table if not exists public.daily_use (
  user_id  uuid not null references auth.users(id) on delete cascade,
  kind     text not null,
  day      date not null default current_date,
  n        integer not null default 1,
  primary key (user_id, kind, day)
);
alter table public.daily_use enable row level security;
revoke all on public.daily_use from anon, authenticated;

create or replace function public.use_allowance(what text, most integer) returns void
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  declare used integer;
  begin
    if auth.uid() is null then raise exception 'authentication required'; end if;
    delete from daily_use where user_id = auth.uid() and day < current_date - 1;
    insert into daily_use as d (user_id, kind) values (auth.uid(), left(what, 40))
      on conflict (user_id, kind, day) do update set n = d.n + 1
      returning n into used;
    if used > most then raise exception 'daily_limit'; end if;
  end;
  $$;
revoke all on function public.use_allowance(text, integer) from public;
grant execute on function public.use_allowance(text, integer) to anon, authenticated;

-- Posting where others can read it needs an account that has confirmed 16+.
create or replace function public.need_member() returns void
  language plpgsql
  as $$
  begin
    if auth.uid() is null then raise exception 'authentication required'; end if;
    if not public.my_age_confirmed() then raise exception 'age_not_confirmed'; end if;
  end;
  $$;
grant execute on function public.need_member() to anon, authenticated;

-- ── Columns ───────────────────────────────────────────────────────
-- 'waiting': not looked at yet · 'shown': on the wall · 'hidden': taken down.
-- Rows that exist today keep showing; new ones start as 'waiting'.
alter table public.prayer_requests add column if not exists anonymous boolean not null default false;
alter table public.prayer_requests add column if not exists review text not null default 'shown' check (review in ('waiting', 'shown', 'hidden'));
alter table public.prayer_requests alter column review set default 'waiting';
alter table public.prayer_requests add column if not exists review_reasons text[] not null default '{}';
alter table public.prayer_requests add column if not exists reviewed_at timestamptz;
alter table public.prayer_requests add column if not exists edited_at timestamptz;
update public.prayer_requests set anonymous = true where user_id is null and alias is null and not anonymous;
update public.prayer_requests set review = 'hidden' where status = 'hidden' and review = 'shown';

alter table public.sending_covenant add column if not exists review text not null default 'shown' check (review in ('waiting', 'shown', 'hidden'));
alter table public.sending_covenant alter column review set default 'waiting';
alter table public.sending_covenant add column if not exists review_reasons text[] not null default '{}';
alter table public.sending_covenant add column if not exists reviewed_at timestamptz;
update public.sending_covenant set review = 'hidden' where hidden and review = 'shown';

alter table public.cohort_prayers add column if not exists review text not null default 'shown' check (review in ('waiting', 'shown', 'hidden'));
alter table public.cohort_prayers alter column review set default 'waiting';
alter table public.cohort_prayers add column if not exists review_reasons text[] not null default '{}';
alter table public.cohort_prayers add column if not exists reviewed_at timestamptz;

-- Testimonies already have pending / published / hidden.
alter table public.testimonies add column if not exists review_reasons text[] not null default '{}';
alter table public.testimonies add column if not exists reviewed_at timestamptz;
alter table public.testimonies add column if not exists edited_at timestamptz;

-- ── Blocking ──────────────────────────────────────────────────────
-- A block hides what the person posts under the name you blocked. It does
-- not hide posts they made without a name, or under a different name,
-- because noticing which posts vanished would tell you whose they are, and
-- that could put someone in danger. For a post without a name, only that
-- post is hidden (muted_items).
--
-- For the same reason a block made on a public post hides only public posts,
-- and one made in a group hides only that person's prayers in groups.
-- Otherwise someone could block Ruth in their group and see which public
-- requests signed "Ruth" went away. Either kind keeps the person out of
-- groups the blocker leads.
create table if not exists public.blocks (
  id          uuid primary key default gen_random_uuid(),
  blocker_id  uuid not null references auth.users(id) on delete cascade,
  blocked_id  uuid not null references auth.users(id) on delete cascade,
  name_key    text not null,
  place       text not null check (place in ('public', 'group')),
  label       text not null check (char_length(label) between 1 and 120),
  created_at  timestamptz not null default now(),
  unique (blocker_id, blocked_id, name_key, place),
  check (blocker_id <> blocked_id)
);
alter table public.blocks enable row level security;
revoke all on public.blocks from anon, authenticated;
grant select (id, label, created_at), delete on public.blocks to authenticated;
drop policy if exists "blocks_own" on public.blocks;
create policy "blocks_own" on public.blocks for select to authenticated using ( blocker_id = auth.uid() );
drop policy if exists "blocks_delete_own" on public.blocks;
create policy "blocks_delete_own" on public.blocks for delete to authenticated using ( blocker_id = auth.uid() );

create table if not exists public.muted_items (
  user_id     uuid not null references auth.users(id) on delete cascade,
  kind        text not null check (kind in ('prayer', 'testimony', 'yes', 'cohort_prayer')),
  item_id     uuid not null,
  created_at  timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);
alter table public.muted_items enable row level security;
revoke all on public.muted_items from anon, authenticated;
grant select, delete on public.muted_items to authenticated;
drop policy if exists "muted_own" on public.muted_items;
create policy "muted_own" on public.muted_items for select to authenticated using ( user_id = auth.uid() );
drop policy if exists "muted_delete_own" on public.muted_items;
create policy "muted_delete_own" on public.muted_items for delete to authenticated using ( user_id = auth.uid() );

create or replace function public.hidden_for_me(what text, item uuid, author uuid, shown_name text, nameless boolean) returns boolean
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select auth.uid() is not null and (
      exists (select 1 from muted_items m where m.user_id = auth.uid() and m.kind = what and m.item_id = item)
      or (not nameless and author is not null and exists (
        select 1 from blocks b
         where b.blocker_id = auth.uid() and b.blocked_id = author and b.name_key = public.name_key(shown_name)
           and b.place = case when what = 'cohort_prayer' then 'group' else 'public' end))
    )
  $$;
revoke all on function public.hidden_for_me(text, uuid, uuid, text, boolean) from public;
grant execute on function public.hidden_for_me(text, uuid, uuid, text, boolean) to anon, authenticated;

-- ── Reports ───────────────────────────────────────────────────────
create table if not exists public.reports (
  id           uuid primary key default gen_random_uuid(),
  kind         text not null check (kind in ('prayer', 'testimony', 'yes', 'cohort_prayer')),
  item_id      uuid not null,
  by_user_id   uuid not null references auth.users(id) on delete cascade,
  reason       text not null check (reason in ('identifies', 'danger', 'child', 'abuse', 'sexual', 'scam', 'false', 'other')),
  note         text check (note is null or char_length(note) <= 300),
  at           timestamptz not null default now(),
  resolved_at  timestamptz,
  unique (kind, item_id, by_user_id)
);
create index if not exists reports_open_idx on public.reports (kind, item_id) where resolved_at is null;
alter table public.reports enable row level security;
revoke all on public.reports from anon, authenticated;

-- Flags made on the Prayer Wall before this migration.
insert into public.reports (kind, item_id, by_user_id, reason, note, at)
  select 'prayer', f.request_id, f.by_user_id, 'other', nullif(left(btrim(f.reason), 300), ''), f.at
    from public.prayer_request_flags f
  on conflict do nothing;

-- ── What each moderator did ───────────────────────────────────────
create table if not exists public.mod_log (
  id            bigint generated always as identity primary key,
  at            timestamptz not null default now(),
  moderator_id  uuid references auth.users(id) on delete set null,
  -- Kept as text, so the record still reads properly if the account goes.
  moderator     text not null,
  action        text not null,
  kind          text not null,
  item_id       uuid,
  reason        text check (reason is null or char_length(reason) <= 500)
);
create index if not exists mod_log_at_idx on public.mod_log (at desc);
alter table public.mod_log enable row level security;
revoke all on public.mod_log from anon, authenticated;
grant select on public.mod_log to authenticated;
drop policy if exists "mod_log_read" on public.mod_log;
create policy "mod_log_read" on public.mod_log for select to authenticated using ( public.is_moderator() );

create or replace function public.log_action(what text, on_kind text, item uuid, why text) returns void
  language sql security definer
  set search_path = public, pg_temp
  as $$
    insert into mod_log (moderator_id, moderator, action, kind, item_id, reason)
    values (
      auth.uid(),
      coalesce((select label from staff_roles where user_id = auth.uid()), auth.email(),
               case when on_kind = 'cohort_prayer' then 'group leader' else 'administrator' end),
      what, on_kind, item, nullif(left(btrim(coalesce(why, '')), 500), ''))
  $$;
-- Default privileges (0000) hand new functions to the request roles. This one
-- writes the log, so it is taken back from them.
revoke all on function public.log_action(text, text, uuid, text) from public, anon, authenticated;

-- ── Prayer Wall ───────────────────────────────────────────────────
-- Three requests approved by a person, and none taken down in the last 90
-- days, earn an account the automatic path.
create or replace function public.trusted_to_post_prayers() returns boolean
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select (select count(*) from prayer_requests where user_id = auth.uid() and review = 'shown' and reviewed_at is not null) >= 3
       and not exists (select 1 from prayer_requests where user_id = auth.uid() and review = 'hidden' and updated_at > now() - interval '90 days')
  $$;
revoke all on function public.trusted_to_post_prayers() from public;
grant execute on function public.trusted_to_post_prayers() to authenticated;

create or replace function public.prayer_requests_guard() returns trigger
  language plpgsql
  set search_path = public, pg_temp
  as $$
  begin
    if current_user not in ('anon', 'authenticated') then return new; end if;
    if tg_op = 'INSERT' then
      perform public.need_member();
      perform public.use_allowance('prayer', 5);
      new.user_id := auth.uid();
      new.status := 'open';
      new.prayer_count := 0;
      new.flagged_count := 0;
      new.reviewed_at := null;
      new.edited_at := null;
      new.created_at := now();
    else
      new.user_id := old.user_id;
      new.prayer_count := old.prayer_count;
      new.flagged_count := old.flagged_count;
      new.created_at := old.created_at;
      new.reviewed_at := old.reviewed_at;
      new.review := old.review;
      new.review_reasons := old.review_reasons;
      if new.status not in ('open', 'answered') then new.status := old.status; end if;
    end if;
    if new.anonymous then new.alias := null; end if;
    if new.alias is not null then new.alias := left(btrim(new.alias), 60); end if;

    if tg_op = 'UPDATE' then
      if (new.body, new.alias, new.anonymous) is not distinct from (old.body, old.alias, old.anonymous) then
        return new; -- marking it answered, or changing the language, changes nothing else
      end if;
      new.edited_at := now();
      -- A post a moderator took down, or that reports took down, stays down.
      -- The new words are there for the moderator to read.
      if old.review = 'hidden' then return new; end if;
    end if;
    new.review_reasons := public.auto_check(concat_ws(' ', new.alias, new.body));
    new.review := case
      when cardinality(new.review_reasons) = 0 and public.trusted_to_post_prayers() then 'shown'
      else 'waiting' end;
    return new;
  end;
  $$;
drop trigger if exists prayer_requests_guard on public.prayer_requests;
create trigger prayer_requests_guard
  before insert or update on public.prayer_requests
  for each row execute function public.prayer_requests_guard();

drop policy if exists "requests_select_open" on public.prayer_requests;
create policy "requests_select_open"
  on public.prayer_requests for select
  using ( review = 'shown' and status in ('open', 'answered')
          and not public.hidden_for_me('prayer', id, user_id, alias, anonymous or alias is null) );
drop policy if exists "requests_insert_self" on public.prayer_requests;
create policy "requests_insert_self"
  on public.prayer_requests for insert to authenticated
  with check ( user_id = auth.uid() );
drop policy if exists "requests_select_admin" on public.prayer_requests;
create policy "requests_select_admin"
  on public.prayer_requests for select to authenticated
  using ( public.is_moderator() );
-- Moderators act through mod_decide(), which writes the log.
drop policy if exists "requests_update_admin" on public.prayer_requests;
drop policy if exists "requests_delete_admin" on public.prayer_requests;

-- user_id is in none of these lists, so no request can ever return it.
revoke all on public.prayer_requests from anon, authenticated;
grant select (id, alias, body, language, status, prayer_count, created_at, updated_at) on public.prayer_requests to anon;
grant select (id, alias, body, language, status, prayer_count, created_at, updated_at, flagged_count, anonymous, review, review_reasons, edited_at)
  on public.prayer_requests to authenticated;
grant insert (alias, body, language, anonymous) on public.prayer_requests to authenticated;
grant update (alias, body, language, anonymous, status) on public.prayer_requests to authenticated;
grant delete on public.prayer_requests to authenticated;

create or replace function public.my_prayer_ids() returns setof uuid
  language sql stable security definer
  set search_path = public, pg_temp
  as $$ select id from prayer_requests where user_id = auth.uid() $$;
revoke all on function public.my_prayer_ids() from public;
grant execute on function public.my_prayer_ids() to authenticated;

-- The requester sees how many have prayed, not which accounts they were.
drop policy if exists "intercessions_select_owner" on public.prayer_intercessions;

create or replace function public.pray_for(req_id uuid) returns integer
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  declare new_count integer;
  begin
    if auth.uid() is null then raise exception 'authentication required'; end if;
    if not exists (select 1 from prayer_requests where id = req_id and review = 'shown' and status in ('open', 'answered')) then
      return 0;
    end if;
    insert into prayer_intercessions(request_id, intercessor_user_id) values (req_id, auth.uid())
      on conflict (request_id, intercessor_user_id) do nothing;
    update prayer_requests
       set prayer_count = (select count(*) from prayer_intercessions where request_id = req_id)
     where id = req_id
     returning prayer_count into new_count;
    return coalesce(new_count, 0);
  end;
  $$;

-- ── Group prayers ─────────────────────────────────────────────────
create or replace function public.i_lead(cohort uuid) returns boolean
  language sql stable security definer
  set search_path = public, pg_temp
  as $$ select exists(select 1 from cohorts where id = cohort and leader_id = auth.uid()) $$;
revoke all on function public.i_lead(uuid) from public;
grant execute on function public.i_lead(uuid) to authenticated;

create or replace function public.my_alias_in(cohort uuid) returns text
  language sql stable security definer
  set search_path = public, pg_temp
  as $$ select alias from cohort_members where cohort_id = cohort and user_id = auth.uid() $$;
revoke all on function public.my_alias_in(uuid) from public;
grant execute on function public.my_alias_in(uuid) to authenticated;

create or replace function public.cohort_prayers_guard() returns trigger
  language plpgsql
  set search_path = public, pg_temp
  as $$
  begin
    if current_user not in ('anon', 'authenticated') then return new; end if;
    perform public.need_member();
    perform public.use_allowance('cohort_prayer', 30);
    -- The name on a prayer is the name that member has in the group, so
    -- nobody can post as someone else.
    new.alias := coalesce(public.my_alias_in(new.cohort_id), new.alias);
    new.created_at := now();
    new.reviewed_at := null;
    new.review_reasons := public.auto_check(new.body);
    -- Inside a group people do share numbers and links, and the people who
    -- see them already know each other. A cry for help must reach the group
    -- at once too: they are the ones who can act on it. Only insults, requests
    -- for money and nonsense wait.
    new.review := case when new.review_reasons && array['language', 'money', 'repeated'] then 'waiting' else 'shown' end;
    return new;
  end;
  $$;
drop trigger if exists cohort_prayers_guard on public.cohort_prayers;
create trigger cohort_prayers_guard
  before insert on public.cohort_prayers
  for each row execute function public.cohort_prayers_guard();

revoke insert, update on public.cohort_prayers from anon, authenticated;
revoke all on public.cohort_prayers from anon;
grant insert (cohort_id, user_id, alias, body) on public.cohort_prayers to authenticated;

drop policy if exists "prayers_select_same_cohort" on public.cohort_prayers;
create policy "prayers_select_same_cohort"
  on public.cohort_prayers for select to authenticated
  using (
    cohort_id in (select public.my_cohort_ids())
    and ( user_id = auth.uid()
          or public.i_lead(cohort_id)
          or (review = 'shown' and not public.hidden_for_me('cohort_prayer', id, user_id, alias, false)) )
  );

-- ── Testimonies ───────────────────────────────────────────────────
-- The city was kept in the same field as the country and sent to every
-- browser. They are separate now, and only my_testimonies() and
-- admin_testimonies() ever return the city, the contact or the old field.
alter table public.testimonies add column if not exists city text check (city is null or char_length(city) <= 96);
alter table public.testimonies add column if not exists country text check (country is null or char_length(country) <= 64);
-- "Lagos, Nigeria": the last part is the country. A single word is a country
-- only when it is one of these, and otherwise it is treated as a city.
with old as (
  select id, btrim(place) as place,
         lower(btrim(place)) = any(string_to_array('afghanistan|albania|algeria|america|andorra|angola|antigua and barbuda|argentina|armenia|australia|austria|azerbaijan|bahamas|bahrain|bangladesh|barbados|belarus|belgium|belize|benin|bhutan|bolivia|bosnia and herzegovina|botswana|brasil|brazil|brunei|bulgaria|burkina faso|burma|burundi|cambodia|cameroon|canada|cape verde|central african republic|chad|chile|china|colombia|comoros|congo|costa rica|croatia|cuba|cyprus|czech republic|czechia|côte d''ivoire|democratic republic of the congo|denmark|djibouti|dominica|dominican republic|dr congo|drc|east timor|ecuador|egypt|el salvador|england|equatorial guinea|eritrea|estonia|eswatini|ethiopia|fiji|finland|france|gabon|gambia|georgia|germany|ghana|greece|grenada|guatemala|guinea|guinea-bissau|guyana|haiti|holland|honduras|hong kong|hungary|iceland|india|indonesia|iran|iraq|ireland|israel|italy|ivory coast|jamaica|japan|jordan|kazakhstan|kenya|kiribati|kosovo|kuwait|kyrgyzstan|laos|latvia|lebanon|lesotho|liberia|libya|liechtenstein|lithuania|luxembourg|macedonia|madagascar|malawi|malaysia|maldives|mali|malta|marshall islands|mauritania|mauritius|mexico|micronesia|moldova|monaco|mongolia|montenegro|morocco|mozambique|myanmar|namibia|nauru|nepal|netherlands|new zealand|nicaragua|niger|nigeria|north korea|north macedonia|northern ireland|norway|oman|pakistan|palau|palestine|panama|papua new guinea|paraguay|peru|philippines|poland|portugal|puerto rico|qatar|romania|russia|rwanda|saint lucia|samoa|san marino|saudi arabia|scotland|senegal|serbia|seychelles|sierra leone|singapore|slovakia|slovenia|solomon islands|somalia|south africa|south korea|south sudan|spain|sri lanka|sudan|suriname|sweden|switzerland|syria|taiwan|tajikistan|tanzania|thailand|the bahamas|the gambia|the netherlands|the philippines|togo|tonga|trinidad and tobago|tunisia|turkey|turkmenistan|tuvalu|türkiye|u.k.|u.s.|u.s.a.|uae|uganda|uk|ukraine|united arab emirates|united kingdom|united states|united states of america|uruguay|us|usa|uzbekistan|vanuatu|venezuela|vietnam|wales|yemen|zambia|zimbabwe', '|')) as is_country
    from public.testimonies where place is not null and city is null and country is null
)
update public.testimonies t
   set country = case when position(',' in old.place) > 0 then left(btrim(regexp_replace(old.place, '^.*,', '')), 64)
                      when old.is_country then left(old.place, 64) end,
       city = case when position(',' in old.place) > 0 then left(btrim(regexp_replace(old.place, ',[^,]*$', '')), 96)
                   when not old.is_country then left(old.place, 96) end
  from old where old.id = t.id;

-- "Publish my initials only" has to be kept here too, not only on the page:
-- the full first name never leaves the database except to its author and an
-- admin. Everyone else is given shown_name.
create or replace function public.initials_of(n text) returns text
  language sql immutable
  set search_path = pg_catalog, pg_temp
  as $$
    select string_agg(upper(left(w, 1)) || '.', ' ' order by i)
      from regexp_split_to_table(btrim(n), '\s+') with ordinality as x(w, i) where w <> ''
  $$;
alter table public.testimonies add column if not exists shown_name text
  generated always as (case when initials_only then public.initials_of(first_name) else first_name end) stored;

create or replace function public.testimonies_guard() returns trigger
  language plpgsql
  set search_path = public, pg_temp
  as $$
  begin
    if current_user not in ('anon', 'authenticated') then return new; end if;
    if tg_op = 'INSERT' then
      perform public.need_member();
      perform public.use_allowance('testimony', 3);
      new.user_id := auth.uid();
      new.device_id := null;
      new.created_at := now();
      new.edited_at := null;
      new.status := 'pending';
    else
      new.user_id := old.user_id;
      new.device_id := old.device_id;
      new.created_at := old.created_at;
      new.edited_at := now();
      -- A changed story is read again before it shows. A hidden one stays hidden.
      new.status := case when old.status = 'hidden' then 'hidden' else 'pending' end;
    end if;
    new.place := null;
    new.published_at := null;
    new.reviewed_at := null;
    new.review_reasons := public.auto_check(concat_ws(' ', new.first_name, new.country, new.verse, new.before_text, new.encounter, new.now_text));
    return new;
  end;
  $$;
drop trigger if exists testimonies_guard on public.testimonies;
create trigger testimonies_guard
  before insert or update on public.testimonies
  for each row execute function public.testimonies_guard();

revoke all on public.testimonies from anon, authenticated;
grant select (id, shown_name, initials_only, country, before_text, encounter, now_text, verse, status, created_at, published_at)
  on public.testimonies to anon, authenticated;
grant insert (first_name, initials_only, city, country, before_text, encounter, now_text, verse, contact)
  on public.testimonies to authenticated;
grant update (first_name, initials_only, city, country, before_text, encounter, now_text, verse, contact)
  on public.testimonies to authenticated;
grant delete on public.testimonies to authenticated;

drop policy if exists "testimonies_read_published" on public.testimonies;
create policy "testimonies_read_published"
  on public.testimonies for select
  using ( status = 'published' and not public.hidden_for_me('testimony', id, user_id, first_name, initials_only) );
drop policy if exists "testimonies_submit_any" on public.testimonies;
drop policy if exists "testimonies_submit_own" on public.testimonies;
create policy "testimonies_submit_own"
  on public.testimonies for insert to authenticated
  with check ( user_id = auth.uid() and status = 'pending' );
drop policy if exists "testimonies_own" on public.testimonies;
create policy "testimonies_own"
  on public.testimonies for select to authenticated using ( user_id = auth.uid() );
drop policy if exists "testimonies_update_own" on public.testimonies;
create policy "testimonies_update_own"
  on public.testimonies for update to authenticated using ( user_id = auth.uid() ) with check ( user_id = auth.uid() );
drop policy if exists "testimonies_delete_own" on public.testimonies;
create policy "testimonies_delete_own"
  on public.testimonies for delete to authenticated using ( user_id = auth.uid() );
drop policy if exists "testimonies_admin_update" on public.testimonies;
drop policy if exists "testimonies_admin_delete" on public.testimonies;

create or replace function public.my_testimonies()
  returns table (id uuid, first_name text, initials_only boolean, city text, country text, before_text text, encounter text,
                 now_text text, verse text, contact text, status text, created_at timestamptz, published_at timestamptz)
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select t.id, t.first_name, t.initials_only, t.city, t.country, t.before_text, t.encounter, t.now_text, t.verse, t.contact,
           t.status, t.created_at, t.published_at
      from testimonies t where t.user_id = auth.uid() order by t.created_at desc
  $$;
revoke all on function public.my_testimonies() from public;
grant execute on function public.my_testimonies() to authenticated;

create or replace function public.admin_testimonies(the_status text, the_limit integer default 100)
  returns table (id uuid, first_name text, initials_only boolean, city text, country text, before_text text, encounter text,
                 now_text text, verse text, contact text, status text, created_at timestamptz, published_at timestamptz,
                 review_reasons text[])
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select t.id, t.first_name, t.initials_only, t.city, t.country, t.before_text, t.encounter, t.now_text, t.verse, t.contact,
           t.status, t.created_at, t.published_at, t.review_reasons
      from testimonies t
     where public.is_admin() and t.status = the_status
     order by t.created_at desc
     limit greatest(1, least(coalesce(the_limit, 100), 1000))
  $$;
revoke all on function public.admin_testimonies(text, integer) from public;
grant execute on function public.admin_testimonies(text, integer) to authenticated;

-- ── Wall of Yeses (public entries; private ones are in 0015) ──────
create unique index if not exists sending_covenant_one_each on public.sending_covenant (user_id) where user_id is not null;

create or replace function public.sending_covenant_guard() returns trigger
  language plpgsql
  set search_path = public, pg_temp
  as $$
  begin
    if current_user not in ('anon', 'authenticated') then return new; end if;
    -- A yes that isn't for the wall is counted by say_private_yes() (0015),
    -- which stores nothing. It must never become a row here.
    if new.public is not true then raise exception 'private_yes_is_not_stored'; end if;
    if tg_op = 'INSERT' then
      perform public.need_member();
      perform public.use_allowance('yes', 3);
      new.user_id := auth.uid();
      new.device_id := null;
      new.said_yes_at := now();
      new.souls_walking_with := 0;
      new.prayed_for_count := 0;
      new.review := 'waiting';
    else
      new.user_id := old.user_id;
      new.device_id := old.device_id;
      new.said_yes_at := old.said_yes_at;
      new.souls_walking_with := old.souls_walking_with;
      new.prayed_for_count := old.prayed_for_count;
      new.review := case when old.review = 'hidden' then 'hidden' else 'waiting' end;
    end if;
    new.hidden := (new.review = 'hidden');
    new.reviewed_at := null;
    new.flagged_reason := case when tg_op = 'UPDATE' then old.flagged_reason end;
    new.review_reasons := public.auto_check(concat_ws(' ', new.first_name, new.region, new.prayer))
      || case when btrim(new.first_name) ~ '\s' then array['two_names'] else '{}'::text[] end;
    return new;
  end;
  $$;
drop trigger if exists sending_covenant_guard on public.sending_covenant;
create trigger sending_covenant_guard
  before insert or update on public.sending_covenant
  for each row execute function public.sending_covenant_guard();

revoke all on public.sending_covenant from anon, authenticated;
grant select (id, first_name, region, prayer, said_yes_at, public, hidden, souls_walking_with, prayed_for_count)
  on public.sending_covenant to anon;
grant select (id, first_name, region, prayer, said_yes_at, public, hidden, souls_walking_with, prayed_for_count, review)
  on public.sending_covenant to authenticated;
grant insert (first_name, region, prayer, public) on public.sending_covenant to authenticated;
grant update (first_name, region, prayer) on public.sending_covenant to authenticated;
grant delete on public.sending_covenant to authenticated;

drop policy if exists "sending_read_public" on public.sending_covenant;
create policy "sending_read_public"
  on public.sending_covenant for select
  using ( public = true and hidden = false and review = 'shown'
          and not public.hidden_for_me('yes', id, user_id, first_name, false) );
drop policy if exists "sending_insert_any" on public.sending_covenant;
drop policy if exists "sending_insert_own" on public.sending_covenant;
create policy "sending_insert_own"
  on public.sending_covenant for insert to authenticated
  with check ( user_id = auth.uid() and public = true );
drop policy if exists "sending_select_own" on public.sending_covenant;
create policy "sending_select_own"
  on public.sending_covenant for select to authenticated using ( user_id = auth.uid() );
drop policy if exists "sending_update_own" on public.sending_covenant;
create policy "sending_update_own"
  on public.sending_covenant for update to authenticated using ( user_id = auth.uid() ) with check ( user_id = auth.uid() );
drop policy if exists "sending_admin_update" on public.sending_covenant;
drop policy if exists "sending_admin_delete" on public.sending_covenant;

create or replace function public.pray_for_yes(yes_id uuid) returns integer
  language sql security definer
  set search_path = public, pg_temp
  as $$
    with up as (
      update sending_covenant set prayed_for_count = prayed_for_count + 1
       where id = yes_id and public and not hidden and review = 'shown'
       returning prayed_for_count)
    select coalesce((select prayed_for_count from up), 0)
  $$;

-- The device that made an older entry, or the account that made a newer one.
create or replace function public.update_my_souls(yes_id uuid, dev text, n integer) returns integer
  language sql security definer
  set search_path = public, pg_temp
  as $$
    update sending_covenant set souls_walking_with = greatest(0, least(10000, coalesce(n, 0)))
     where id = yes_id and not hidden
       and ( (user_id is not null and user_id = auth.uid())
             or (user_id is null and coalesce(dev, '') <> '' and device_id = dev) )
     returning souls_walking_with
  $$;

-- ── Reporting ─────────────────────────────────────────────────────
-- Answers true when the report was taken. Three different people hide the
-- item until a moderator has looked at it.
create or replace function public.report_item(what text, item uuid, why text, words text default null) returns boolean
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  declare
    author uuid;
    visible boolean := false;
    n integer;
  begin
    if auth.uid() is null then raise exception 'authentication required'; end if;
    perform public.use_allowance('report', 20);
    if why is null or why not in ('identifies', 'danger', 'child', 'abuse', 'sexual', 'scam', 'false', 'other') then why := 'other'; end if;
    if what = 'prayer' then
      select user_id, review = 'shown' into author, visible from prayer_requests where id = item;
    elsif what = 'testimony' then
      select user_id, status = 'published' into author, visible from testimonies where id = item;
    elsif what = 'yes' then
      select user_id, public and review = 'shown' into author, visible from sending_covenant where id = item;
    elsif what = 'cohort_prayer' then
      select user_id, review = 'shown' and cohort_id in (select public.my_cohort_ids()) into author, visible from cohort_prayers where id = item;
    end if;
    if not coalesce(visible, false) then raise exception 'item_not_found'; end if;
    if author = auth.uid() then raise exception 'own_item'; end if;

    -- One report a person for each item, ever. Once a moderator has cleared
    -- it, the same people can't take it down again.
    insert into reports (kind, item_id, by_user_id, reason, note)
      values (what, item, auth.uid(), why, nullif(left(btrim(coalesce(words, '')), 300), ''))
      on conflict (kind, item_id, by_user_id) do nothing;
    select count(*) into n from reports where kind = what and item_id = item and resolved_at is null;

    if what = 'prayer' then update prayer_requests set flagged_count = n where id = item; end if;
    if n >= 3 then
      if what = 'prayer' then update prayer_requests set review = 'hidden' where id = item;
      elsif what = 'testimony' then update testimonies set status = 'hidden' where id = item;
      elsif what = 'yes' then update sending_covenant set review = 'hidden', hidden = true where id = item;
      elsif what = 'cohort_prayer' then update cohort_prayers set review = 'hidden' where id = item;
      end if;
      insert into mod_log (moderator, action, kind, item_id, reason) values ('automatic', 'hide', what, item, 'three reports');
    end if;
    return true;
  end;
  $$;
revoke all on function public.report_item(text, uuid, text, text) from public;
grant execute on function public.report_item(text, uuid, text, text) to authenticated;

-- The older name, kept for anything that still calls it.
create or replace function public.flag_prayer_request(req_id uuid, the_reason text) returns integer
  language sql security definer
  set search_path = public, pg_temp
  as $$ select public.report_item('prayer', req_id, 'other', the_reason)::int $$;

-- Reports and "hide this for me" go when the item goes.
create or replace function public.forget_item() returns trigger
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  begin
    delete from reports where kind = tg_argv[0] and item_id = old.id;
    delete from muted_items where kind = tg_argv[0] and item_id = old.id;
    return null;
  end;
  $$;
drop trigger if exists forget_item on public.prayer_requests;
create trigger forget_item after delete on public.prayer_requests for each row execute function public.forget_item('prayer');
drop trigger if exists forget_item on public.testimonies;
create trigger forget_item after delete on public.testimonies for each row execute function public.forget_item('testimony');
drop trigger if exists forget_item on public.sending_covenant;
create trigger forget_item after delete on public.sending_covenant for each row execute function public.forget_item('yes');
drop trigger if exists forget_item on public.cohort_prayers;
create trigger forget_item after delete on public.cohort_prayers for each row execute function public.forget_item('cohort_prayer');

-- ── Blocking someone from one of their posts ──────────────────────
-- 'person': everything they post under that name is hidden for you.
-- 'item':   the post had no name on it, so only that post is.
create or replace function public.block_author(what text, item uuid) returns text
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  declare
    author uuid;
    shown text;
    nameless boolean := false;
    seen boolean := false;
  begin
    if auth.uid() is null then raise exception 'authentication required'; end if;
    if what = 'prayer' then
      select user_id, alias, anonymous or alias is null, review = 'shown' into author, shown, nameless, seen from prayer_requests where id = item;
    elsif what = 'testimony' then
      select user_id, first_name, initials_only, status = 'published' into author, shown, nameless, seen from testimonies where id = item;
    elsif what = 'yes' then
      select user_id, first_name, false, public and review = 'shown' into author, shown, nameless, seen from sending_covenant where id = item;
    elsif what = 'cohort_prayer' then
      select user_id, alias, false, cohort_id in (select public.my_cohort_ids()) into author, shown, nameless, seen from cohort_prayers where id = item;
    elsif what = 'member' then
      select user_id, alias, false, cohort_id in (select public.my_cohort_ids()) into author, shown, nameless, seen from cohort_members where id = item;
    end if;
    if not coalesce(seen, false) then raise exception 'item_not_found'; end if;
    if author = auth.uid() then raise exception 'own_item'; end if;
    if nameless or author is null then
      insert into muted_items (user_id, kind, item_id) values (auth.uid(), what, item) on conflict do nothing;
      return 'item';
    end if;
    insert into blocks (blocker_id, blocked_id, name_key, place, label)
      values (auth.uid(), author, public.name_key(shown), case when what in ('cohort_prayer', 'member') then 'group' else 'public' end,
              left(btrim(shown), 120)) on conflict do nothing;
    return 'person';
  end;
  $$;
revoke all on function public.block_author(text, uuid) from public;
grant execute on function public.block_author(text, uuid) to authenticated;

-- ── Groups: removing a member, and who may join ───────────────────
create table if not exists public.cohort_removals (
  id          uuid primary key default gen_random_uuid(),
  cohort_id   uuid not null references public.cohorts(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  alias       text not null,
  removed_at  timestamptz not null default now(),
  unique (cohort_id, user_id)
);
alter table public.cohort_removals enable row level security;
revoke all on public.cohort_removals from anon, authenticated;
grant select (id, cohort_id, alias, removed_at), delete on public.cohort_removals to authenticated;
drop policy if exists "removals_leader" on public.cohort_removals;
create policy "removals_leader" on public.cohort_removals for select to authenticated using ( public.i_lead(cohort_id) );
drop policy if exists "removals_leader_delete" on public.cohort_removals;
create policy "removals_leader_delete" on public.cohort_removals for delete to authenticated using ( public.i_lead(cohort_id) );

-- The leader removes people through this, so they can't walk back in with
-- the same code.
drop policy if exists "members_delete_by_leader" on public.cohort_members;
create or replace function public.remove_cohort_member(member_id uuid) returns boolean
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  declare m cohort_members%rowtype;
  begin
    select * into m from cohort_members where id = member_id;
    if m.id is null or not public.i_lead(m.cohort_id) or m.user_id = auth.uid() then return false; end if;
    insert into cohort_removals (cohort_id, user_id, alias) values (m.cohort_id, m.user_id, m.alias) on conflict do nothing;
    delete from cohort_members where id = m.id;
    return true;
  end;
  $$;
revoke all on function public.remove_cohort_member(uuid) from public;
grant execute on function public.remove_cohort_member(uuid) to authenticated;

create or replace function public.cohorts_guard() returns trigger
  language plpgsql
  set search_path = public, pg_temp
  as $$
  begin
    if current_user in ('anon', 'authenticated') then
      perform public.need_member();
      perform public.use_allowance('cohort', 5);
    end if;
    return new;
  end;
  $$;
drop trigger if exists cohorts_guard on public.cohorts;
create trigger cohorts_guard before insert on public.cohorts for each row execute function public.cohorts_guard();

-- A removed or blocked person hears the same answer as for a wrong code.
create or replace function public.join_cohort(the_code text, the_alias text) returns uuid
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  declare
    uid uuid := auth.uid();
    c_id uuid;
    leader uuid;
  begin
    if uid is null then raise exception 'authentication required'; end if;
    if not public.my_age_confirmed() then raise exception 'age_not_confirmed'; end if;
    select id, leader_id into c_id, leader from cohorts where code = upper(trim(the_code));
    if c_id is null
       or exists (select 1 from cohort_removals r where r.cohort_id = c_id and r.user_id = uid)
       or exists (select 1 from blocks b where b.blocker_id = leader and b.blocked_id = uid) then
      raise exception 'cohort_not_found';
    end if;
    insert into cohort_members(cohort_id, user_id, alias, role)
      values (c_id, uid, left(trim(the_alias), 60), 'member')
      on conflict (cohort_id, user_id) do update set alias = excluded.alias;
    return c_id;
  end;
  $$;

-- ── Introductions ─────────────────────────────────────────────────
create or replace function public.intro_requests_guard() returns trigger
  language plpgsql
  set search_path = public, pg_temp
  as $$
  begin
    if current_user in ('anon', 'authenticated') then
      perform public.need_member();
      perform public.use_allowance('intro', 5);
    end if;
    return new;
  end;
  $$;
drop trigger if exists intro_requests_guard on public.intro_requests;
create trigger intro_requests_guard before insert on public.intro_requests for each row execute function public.intro_requests_guard();

-- ── One queue for every kind ──────────────────────────────────────
-- state: 'waiting' everything that needs a look · 'shown' · 'hidden' · 'all'
-- Never returns an account id, a city, or contact details.
create or replace function public.mod_queue(the_state text default 'waiting', the_kind text default 'all', the_limit integer default 100)
  returns table (kind text, id uuid, shown_name text, nameless boolean, place text, parts jsonb, state text, status text,
                 reasons text[], reports jsonb, report_count integer, created_at timestamptz, edited_at timestamptz)
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    with items as (
      select 'prayer'::text as kind, p.id, p.alias as shown_name, (p.anonymous or p.alias is null) as nameless, null::text as place,
             jsonb_build_array(jsonb_build_object('label', 'Prayer request', 'text', p.body)) as parts,
             p.review as state, p.status, p.review_reasons as reasons, p.created_at, p.edited_at
        from prayer_requests p where the_kind in ('all', 'prayer')
      union all
      select 'testimony', t.id, t.shown_name, t.initials_only, t.country,
             jsonb_build_array(
               jsonb_build_object('label', 'Before', 'text', t.before_text),
               jsonb_build_object('label', 'Jesus met me', 'text', t.encounter),
               jsonb_build_object('label', 'Now', 'text', t.now_text)),
             case t.status when 'published' then 'shown' when 'pending' then 'waiting' else 'hidden' end,
             t.status, t.review_reasons, t.created_at, t.edited_at
        from testimonies t where the_kind in ('all', 'testimony')
      union all
      select 'yes', y.id, y.first_name, false, y.region,
             case when y.prayer is null then '[]'::jsonb else jsonb_build_array(jsonb_build_object('label', 'Prayer', 'text', y.prayer)) end,
             y.review, null, y.review_reasons, y.said_yes_at, null
        from sending_covenant y where the_kind in ('all', 'yes') and y.public
      union all
      -- Group prayers are private to the group. Moderators see one only when
      -- the checks held it back or someone in the group reported it.
      select 'cohort_prayer', c.id, c.alias, false, null,
             jsonb_build_array(jsonb_build_object('label', 'Prayer in a group', 'text', c.body)),
             c.review, null, c.review_reasons, c.created_at, null
        from cohort_prayers c
       where the_kind in ('all', 'cohort_prayer')
         and (c.review <> 'shown' or exists (select 1 from reports r where r.kind = 'cohort_prayer' and r.item_id = c.id))
    ), r as (
      select kind, item_id, count(*)::int as n,
             jsonb_agg(jsonb_build_object('reason', reason, 'note', note, 'at', at) order by at desc) as list,
             bool_or(reason in ('danger', 'child', 'identifies')) as urgent
        from reports where resolved_at is null group by kind, item_id
    )
    select i.kind, i.id, i.shown_name, i.nameless, i.place, i.parts, i.state, i.status, i.reasons,
           coalesce(r.list, '[]'::jsonb), coalesce(r.n, 0), i.created_at, i.edited_at
      from items i left join r on r.kind = i.kind and r.item_id = i.id
     where public.is_moderator()
       and case the_state
             when 'waiting' then i.state = 'waiting' or r.n > 0
             when 'all' then true
             else i.state = the_state end
     order by ('crisis' = any(i.reasons) or 'danger' = any(i.reasons)) desc, coalesce(r.urgent, false) desc, coalesce(r.n, 0) desc,
              case when the_state = 'waiting' then i.created_at end asc, i.created_at desc
     limit greatest(1, least(coalesce(the_limit, 100), 500))
  $$;
revoke all on function public.mod_queue(text, text, integer) from public;
grant execute on function public.mod_queue(text, text, integer) to authenticated;

-- decision: 'show' · 'hide' · 'wait' · 'answered' (prayers) · 'delete'
create or replace function public.mod_decide(what text, item uuid, decision text, why text default null) returns boolean
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  declare
    found_it boolean := false;
    to_state text := case decision when 'show' then 'shown' when 'answered' then 'shown' when 'hide' then 'hidden' when 'wait' then 'waiting' end;
  begin
    if auth.uid() is null then raise exception 'authentication required'; end if;
    if decision is null or decision not in ('show', 'hide', 'wait', 'answered', 'delete') then raise exception 'unknown_decision'; end if;
    -- A group's leader looks after the prayers in their own group.
    if not public.is_moderator()
       and not (what = 'cohort_prayer' and exists (select 1 from cohort_prayers p where p.id = item and public.i_lead(p.cohort_id))) then
      raise exception 'not_allowed';
    end if;

    if what = 'prayer' then
      if decision = 'delete' then delete from prayer_requests where id = item;
      else update prayer_requests
              set review = to_state,
                  status = case when decision = 'answered' then 'answered' when status = 'hidden' then 'open' else status end,
                  reviewed_at = now(),
                  flagged_count = 0
            where id = item;
      end if;
    elsif what = 'testimony' then
      -- Publishing a story is an editor's decision, so it takes an admin.
      if decision = 'show' and not public.is_admin() then raise exception 'not_allowed'; end if;
      if decision = 'delete' then delete from testimonies where id = item;
      else update testimonies
              set status = case to_state when 'shown' then 'published' when 'hidden' then 'hidden' else 'pending' end,
                  published_at = case when to_state = 'shown' then now() end,
                  reviewed_at = now()
            where id = item;
      end if;
    elsif what = 'yes' then
      if decision = 'delete' then delete from sending_covenant where id = item;
      else update sending_covenant
              set review = to_state, hidden = (to_state = 'hidden'), reviewed_at = now(),
                  flagged_reason = case when to_state = 'hidden' then nullif(left(btrim(coalesce(why, '')), 280), '') end
            where id = item;
      end if;
    elsif what = 'cohort_prayer' then
      if decision = 'delete' then delete from cohort_prayers where id = item;
      else update cohort_prayers set review = to_state, reviewed_at = now() where id = item;
      end if;
    end if;
    found_it := found;
    if found_it then
      update reports set resolved_at = now() where kind = what and item_id = item and resolved_at is null;
      perform public.log_action(decision, what, item, why);
    end if;
    return found_it;
  end;
  $$;
revoke all on function public.mod_decide(text, uuid, text, text) from public;
grant execute on function public.mod_decide(text, uuid, text, text) to authenticated;

-- Counts only, for the admin overview.
create or replace function public.mod_counts() returns table (kind text, waiting integer, reported integer, hidden integer)
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select s.kind, s.waiting::int, (select count(distinct r.item_id) from reports r where r.kind = s.kind and r.resolved_at is null)::int, s.hidden::int
      from (
        select 'prayer' as kind, count(*) filter (where review = 'waiting') as waiting, count(*) filter (where review = 'hidden') as hidden from prayer_requests
        union all select 'testimony', count(*) filter (where status = 'pending'), count(*) filter (where status = 'hidden') from testimonies
        union all select 'yes', count(*) filter (where review = 'waiting'), count(*) filter (where review = 'hidden') from sending_covenant
        union all select 'cohort_prayer', count(*) filter (where review = 'waiting'), count(*) filter (where review = 'hidden') from cohort_prayers
      ) s
     where public.is_moderator()
  $$;
revoke all on function public.mod_counts() from public;
grant execute on function public.mod_counts() to authenticated;

-- The older admin functions, for the Prayer Wall screen. user_id is blanked:
-- a moderator doesn't need to know whose post it is to decide about it.
create or replace function public.admin_list_prayer_requests(the_status text, the_limit int default 100)
  returns setof public.prayer_requests
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select (jsonb_populate_record(p, '{"user_id": null}'::jsonb)).*
      from prayer_requests p
     where public.is_moderator()
       and case the_status
             when 'all' then true
             when 'hidden' then p.review = 'hidden' or p.flagged_count > 0
             when 'waiting' then p.review = 'waiting'
             else p.status = the_status and p.review = 'shown' end
     order by case when p.review = 'hidden' then 0 when p.review = 'waiting' then 1 else 2 end, p.flagged_count desc, p.created_at desc
     limit greatest(1, least(coalesce(the_limit, 100), 500))
  $$;
create or replace function public.admin_list_flag_reasons(req_id uuid) returns table(reason text, at timestamptz)
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select concat_ws(': ', r.reason, r.note), r.at from reports r
     where r.kind = 'prayer' and r.item_id = req_id and public.is_moderator()
     order by r.at desc
  $$;

create or replace function public.admin_yeses(want_hidden boolean, the_limit integer default 200)
  returns table (id uuid, first_name text, region text, prayer text, said_yes_at timestamptz, public boolean, souls_walking_with integer,
                 prayed_for_count integer, hidden boolean, flagged_reason text, device_id text, review text)
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select y.id, y.first_name, y.region, y.prayer, y.said_yes_at, y.public, y.souls_walking_with, y.prayed_for_count, y.hidden,
           y.flagged_reason, y.device_id, y.review
      from sending_covenant y
     where public.is_moderator() and y.hidden = want_hidden
     order by y.said_yes_at desc
     limit greatest(1, least(coalesce(the_limit, 200), 1000))
  $$;
revoke all on function public.admin_yeses(boolean, integer) from public;
grant execute on function public.admin_yeses(boolean, integer) to authenticated;

-- ── Verifying a church ────────────────────────────────────────────
create or replace function public.admin_claims(the_status text default 'pending', the_limit integer default 200)
  returns table (id uuid, claimant text, church_name text, city text, country text, tradition text, osm_id text, service_times text,
                 contact_email text, pastor_name text, pastor_role text, notes text, evidence text, status text, review_reason text,
                 reviewed_at timestamptz, created_at timestamptz, updated_at timestamptz)
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select c.id, coalesce(u."displayUsername", u.name), c.church_name, c.city, c.country, c.tradition, c.osm_id, c.service_times,
           c.contact_email, c.pastor_name, c.pastor_role, c.notes, c.evidence, c.status, c.review_reason, c.reviewed_at, c.created_at, c.updated_at
      from church_claims c left join identity."user" u on u.id = c.user_id
     where public.is_admin() and (the_status = 'all' or c.status = the_status)
     order by c.created_at asc
     limit greatest(1, least(coalesce(the_limit, 200), 500))
  $$;
revoke all on function public.admin_claims(text, integer) from public;
grant execute on function public.admin_claims(text, integer) to authenticated;

create or replace function public.admin_review_claim(claim uuid, decision text, why text default null) returns boolean
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  begin
    if not public.is_admin() then raise exception 'not_allowed'; end if;
    if decision is null or decision not in ('verified', 'refused', 'withdrawn') then raise exception 'unknown_decision'; end if;
    if decision <> 'verified' and char_length(btrim(coalesce(why, ''))) < 3 then raise exception 'reason_needed'; end if;
    update church_claims
       set status = decision, review_reason = nullif(left(btrim(coalesce(why, '')), 500), ''), reviewed_at = now(), reviewed_by = auth.uid()
     where id = claim;
    if not found then return false; end if;
    perform public.log_action(decision, 'church_claim', claim, why);
    return true;
  end;
  $$;
revoke all on function public.admin_review_claim(uuid, text, text) from public;
grant execute on function public.admin_review_claim(uuid, text, text) to authenticated;

-- ── Giving and taking away a role ─────────────────────────────────
create or replace function public.admin_set_role(the_handle text, the_role text) returns boolean
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  declare
    who uuid;
    shown text;
  begin
    if not public.is_admin() then raise exception 'not_allowed'; end if;
    if the_role is not null and the_role not in ('admin', 'moderator') then raise exception 'unknown_role'; end if;
    select id, coalesce("displayUsername", username) into who, shown from identity."user" where username = the_handle;
    if who is null then return false; end if;
    -- An admin can't remove themselves, so there is always one left.
    if who = auth.uid() then raise exception 'not_yourself'; end if;
    if the_role is null then delete from staff_roles where user_id = who;
    else
      insert into staff_roles (user_id, role, label, granted_by) values (who, the_role, shown, auth.uid())
        on conflict (user_id) do update set role = excluded.role, label = excluded.label, granted_by = excluded.granted_by, granted_at = now();
    end if;
    perform public.log_action(coalesce('make ' || the_role, 'remove role'), 'staff', null, shown);
    return true;
  end;
  $$;
revoke all on function public.admin_set_role(text, text) from public;
grant execute on function public.admin_set_role(text, text) to authenticated;

-- ── Deleting an account takes what it posted with it ──────────────
-- These tables used to keep the post and drop only the link to its author.
-- With the link private, nobody could ever remove such a post again.
create or replace function auth.delete_contributions() returns trigger
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  begin
    delete from prayer_requests where user_id = old.id;
    delete from testimonies where user_id = old.id;
    delete from sending_covenant where user_id = old.id;
    delete from intro_requests where disciple_user_id = old.id
       or id in (select request_id from intro_request_owners where user_id = old.id);
    return old;
  end;
  $$;
drop trigger if exists delete_contributions on auth.users;
create trigger delete_contributions before delete on auth.users for each row execute function auth.delete_contributions();
