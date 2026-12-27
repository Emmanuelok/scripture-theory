-- 0013 · a church claim gives nothing until an administrator verifies it
--
-- Before this, anyone who typed a city into the claim form could read the
-- name, contact details and note of every newcomer in that city (0002). Now:
--
--   - a claim has a review status, and only admin_review_claim() can change it;
--   - the policies on introductions and their events look only at verified
--     claims, and at the country as well as the city;
--   - changing the church, city or country of a verified claim sends it back
--     for review, so a claim verified for one city can't be moved to another;
--   - someone who asks "without my name" still owns the request privately
--     (intro_request_owners), so they can see its status and take it back,
--     and no pastor can read that table.
--
-- Additive. Existing claims keep their data and become 'pending' unless they
-- were already marked verified.

-- ── Review status ─────────────────────────────────────────────────
alter table public.church_claims add column if not exists status text not null default 'pending'
  check (status in ('pending', 'verified', 'refused', 'withdrawn'));
alter table public.church_claims add column if not exists evidence text
  check (evidence is null or char_length(evidence) <= 2000);
alter table public.church_claims add column if not exists review_reason text
  check (review_reason is null or char_length(review_reason) <= 500);
alter table public.church_claims add column if not exists reviewed_at timestamptz;
alter table public.church_claims add column if not exists reviewed_by uuid references auth.users(id) on delete set null;
update public.church_claims set status = 'verified' where verified and status = 'pending';

-- ── Places are typed by hand, so compare them kindly ──────────────
create or replace function public.place_key(t text) returns text
  language sql immutable
  as $$
    -- Take the accents off first, so lower() works in any database locale.
    select nullif(btrim(regexp_replace(
      lower(translate(regexp_replace(normalize(coalesce(t, ''), NFKD), '[\u0300-\u036f]', '', 'g'), 'ıøØłŁđĐ’', 'ioolldd ')),
      '[[:space:][:punct:]]+', ' ', 'g')), '')
  $$;

create or replace function public.country_key(t text) returns text
  language sql immutable
  as $$
    select case
      when k in ('us', 'usa', 'u s', 'u s a', 'america', 'united states', 'united states of america', 'the united states', 'the us', 'the usa') then 'us'
      when k in ('uk', 'gb', 'u k', 'great britain', 'britain', 'united kingdom', 'the united kingdom', 'the uk', 'england', 'scotland', 'wales', 'northern ireland') then 'uk'
      when k in ('dr congo', 'drc', 'congo kinshasa', 'democratic republic of the congo', 'democratic republic of congo') then 'drc'
      when k in ('ivory coast', 'cote d ivoire', 'cote divoire') then 'ivory coast'
      when k in ('uae', 'u a e', 'united arab emirates', 'the united arab emirates') then 'uae'
      when k in ('south korea', 'korea', 'republic of korea', 'korea south') then 'south korea'
      when k in ('turkey', 'turkiye') then 'turkey'
      when k in ('burma', 'myanmar') then 'myanmar'
      when k in ('holland', 'netherlands', 'the netherlands') then 'netherlands'
      when k in ('czechia', 'czech republic') then 'czechia'
      when k in ('brasil', 'brazil') then 'brazil'
      when k in ('the philippines', 'philippines', 'pilipinas') then 'philippines'
      when k in ('the gambia', 'gambia') then 'gambia'
      when k in ('eire', 'republic of ireland', 'ireland') then 'ireland'
      when k in ('eswatini', 'swaziland') then 'eswatini'
      else k
    end
    from (select public.place_key(t) as k) s
  $$;
grant execute on function public.place_key(text), public.country_key(text) to anon, authenticated;

-- ── Who may write what ────────────────────────────────────────────
-- Column grants stop a pastor from naming `verified`, `status` or the review
-- columns at all. The trigger below is the second lock.
revoke insert, update on public.church_claims from anon, authenticated;
revoke select on public.church_claims from anon;
grant insert (user_id, church_name, city, country, tradition, osm_id, service_times, contact_email,
              pastor_name, pastor_role, notes, evidence) on public.church_claims to authenticated;
grant update (church_name, city, country, tradition, osm_id, service_times, contact_email,
              pastor_name, pastor_role, notes, evidence) on public.church_claims to authenticated;

create or replace function public.church_claims_guard() returns trigger
  language plpgsql
  set search_path = public, pg_temp
  as $$
  declare
    -- Runs with the rights of whoever is writing, so this is true for a
    -- direct write by a signed-in person and false inside the SECURITY
    -- DEFINER functions, which do their own checks.
    direct constant boolean := current_user in ('anon', 'authenticated');
  begin
    -- `verified` is kept for older code. It always follows `status`.
    if tg_op = 'INSERT' then
      if direct then
        new.status := 'pending';
        new.review_reason := null;
        new.reviewed_at := null;
        new.reviewed_by := null;
      end if;
    elsif direct then
      new.user_id := old.user_id;
      new.status := old.status;
      new.review_reason := old.review_reason;
      new.reviewed_at := old.reviewed_at;
      new.reviewed_by := old.reviewed_by;
      -- Verification is for one church in one place. New evidence after a
      -- refusal also asks for another look.
      if (place_key(new.church_name), place_key(new.city), country_key(new.country), new.osm_id, new.pastor_name)
           is distinct from
         (place_key(old.church_name), place_key(old.city), country_key(old.country), old.osm_id, old.pastor_name)
         or (old.status = 'refused' and new.evidence is distinct from old.evidence) then
        new.status := 'pending';
        new.reviewed_at := null;
        new.reviewed_by := null;
      end if;
    end if;
    new.verified := (new.status = 'verified');
    return new;
  end;
  $$;
drop trigger if exists church_claims_guard on public.church_claims;
create trigger church_claims_guard
  before insert or update on public.church_claims
  for each row execute function public.church_claims_guard();

-- Evidence and contact details are for the claimant and administrators.
drop policy if exists "claims_select_admin" on public.church_claims;
create policy "claims_select_admin"
  on public.church_claims for select to authenticated
  using ( public.is_admin() );

-- ── Introductions reach verified pastors only ─────────────────────
-- SECURITY DEFINER, and answers only about the person asking.
-- The arguments are named ask_* on purpose: inside a SQL function a plain
-- `city` would mean the column church_claims.city, and match every claim.
create or replace function public.i_may_shepherd(ask_claim uuid, ask_city text, ask_country text) returns boolean
  language sql stable security definer
  set search_path = public, pg_temp
  as $$
    select exists (
      select 1 from church_claims c
       where c.user_id = auth.uid()
         and c.status = 'verified'
         and case
               when ask_claim is not null then c.id = ask_claim
               else place_key(ask_city) is not null
                and place_key(c.city) = place_key(ask_city)
                and (country_key(ask_country) is null or country_key(c.country) = country_key(ask_country))
             end)
  $$;
revoke all on function public.i_may_shepherd(uuid, text, text) from public;
grant execute on function public.i_may_shepherd(uuid, text, text) to authenticated;

drop policy if exists "intro_select_pastor" on public.intro_requests;
create policy "intro_select_pastor"
  on public.intro_requests for select to authenticated
  using ( public.i_may_shepherd(target_claim_id, target_city, target_country) );

drop policy if exists "intro_update_pastor" on public.intro_requests;
create policy "intro_update_pastor"
  on public.intro_requests for update to authenticated
  using ( public.i_may_shepherd(target_claim_id, target_city, target_country) )
  with check ( public.i_may_shepherd(target_claim_id, target_city, target_country) and pastor_user_id = auth.uid() );

-- A pastor may set the status and their own id, and nothing else.
revoke all on public.intro_requests from anon;
revoke update, insert on public.intro_requests from authenticated;
grant update (status, pastor_user_id) on public.intro_requests to authenticated;
grant insert (id, disciple_user_id, alias, contact, stage, note, target_claim_id, target_city, target_country)
  on public.intro_requests to authenticated;
revoke all on public.intro_request_events from anon;

-- ── A request sent without a name still belongs to its sender ─────
create table if not exists public.intro_request_owners (
  request_id  uuid primary key references public.intro_requests(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade
);
create index if not exists intro_request_owners_user_idx on public.intro_request_owners(user_id);
alter table public.intro_request_owners enable row level security;
revoke all on public.intro_request_owners from anon, authenticated;

create or replace function public.i_sent_intro(req uuid) returns boolean
  language sql stable security definer
  set search_path = public, pg_temp
  as $$ select exists(select 1 from intro_request_owners where request_id = req and user_id = auth.uid()) $$;
revoke all on function public.i_sent_intro(uuid) from public;
grant execute on function public.i_sent_intro(uuid) to authenticated;

create or replace function public.intro_requests_own() returns trigger
  language plpgsql security definer
  set search_path = public, pg_temp
  as $$
  begin
    if auth.uid() is not null then
      insert into intro_request_owners(request_id, user_id) values (new.id, auth.uid()) on conflict do nothing;
    end if;
    return null;
  end;
  $$;
drop trigger if exists intro_requests_own on public.intro_requests;
create trigger intro_requests_own
  after insert on public.intro_requests
  for each row execute function public.intro_requests_own();

drop policy if exists "intro_select_disciple" on public.intro_requests;
create policy "intro_select_disciple"
  on public.intro_requests for select to authenticated
  using ( (disciple_user_id is not null and auth.uid() = disciple_user_id) or public.i_sent_intro(id) );
drop policy if exists "intro_delete_disciple" on public.intro_requests;
create policy "intro_delete_disciple"
  on public.intro_requests for delete to authenticated
  using ( (disciple_user_id is not null and auth.uid() = disciple_user_id) or public.i_sent_intro(id) );
