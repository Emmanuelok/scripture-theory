-- Scripture Theory · 0011 · tools for the first batch of users
--
--   beta_invites    addresses allowed to create an account while
--                   SIGNUP_MODE=invite (admins are always allowed)
--   beta_requests   people who asked for an invitation from the sign-in form
--   feedback        the "Send feedback" form at the foot of every page
--
-- Only admins can read any of these. Visitors and signed-in people can add
-- an invitation request or a feedback message and nothing else.

-- ── beta_invites ──────────────────────────────────────────────────
create table if not exists public.beta_invites (
  email        text primary key check (email = lower(email) and position('@' in email) > 1),
  note         text check (note is null or char_length(note) <= 200),
  invited_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  accepted_at  timestamptz
);

alter table public.beta_invites enable row level security;
revoke all on public.beta_invites from anon;

drop policy if exists "beta_invites_admin_all" on public.beta_invites;
create policy "beta_invites_admin_all"
  on public.beta_invites for all to authenticated
  using ( public.is_admin() )
  with check ( public.is_admin() );

-- ── beta_requests ─────────────────────────────────────────────────
create table if not exists public.beta_requests (
  email       text primary key check (email = lower(email) and position('@' in email) > 1 and char_length(email) <= 254),
  note        text check (note is null or char_length(note) <= 300),
  created_at  timestamptz not null default now()
);

alter table public.beta_requests enable row level security;

-- Visitors may add a request (but never read the list).
revoke all on public.beta_requests from anon, authenticated;
grant insert (email, note) on public.beta_requests to anon, authenticated;
grant select, delete on public.beta_requests to authenticated;

drop policy if exists "beta_requests_insert_any" on public.beta_requests;
create policy "beta_requests_insert_any"
  on public.beta_requests for insert to anon, authenticated
  with check ( true );

drop policy if exists "beta_requests_admin_read" on public.beta_requests;
create policy "beta_requests_admin_read"
  on public.beta_requests for select to authenticated
  using ( public.is_admin() );

drop policy if exists "beta_requests_admin_delete" on public.beta_requests;
create policy "beta_requests_admin_delete"
  on public.beta_requests for delete to authenticated
  using ( public.is_admin() );

-- ── feedback ──────────────────────────────────────────────────────
create table if not exists public.feedback (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete set null,
  kind        text not null default 'other' check (kind in ('idea', 'problem', 'thanks', 'other')),
  body        text not null check (char_length(body) between 3 and 2000),
  page        text check (page is null or char_length(page) <= 200),
  -- Optional, only when someone asks for a reply.
  contact     text check (contact is null or char_length(contact) <= 254),
  status      text not null default 'new' check (status in ('new', 'read', 'done')),
  created_at  timestamptz not null default now()
);

create index if not exists feedback_created_idx on public.feedback (created_at desc);

alter table public.feedback enable row level security;

revoke all on public.feedback from anon, authenticated;
grant insert (user_id, kind, body, page, contact) on public.feedback to anon, authenticated;
grant select, delete on public.feedback to authenticated;
grant update (status) on public.feedback to authenticated;

drop policy if exists "feedback_insert_any" on public.feedback;
create policy "feedback_insert_any"
  on public.feedback for insert to anon, authenticated
  with check ( user_id is null or user_id = auth.uid() );

drop policy if exists "feedback_admin_read" on public.feedback;
create policy "feedback_admin_read"
  on public.feedback for select to authenticated
  using ( public.is_admin() );

drop policy if exists "feedback_admin_update" on public.feedback;
create policy "feedback_admin_update"
  on public.feedback for update to authenticated
  using ( public.is_admin() )
  with check ( public.is_admin() );

drop policy if exists "feedback_admin_delete" on public.feedback;
create policy "feedback_admin_delete"
  on public.feedback for delete to authenticated
  using ( public.is_admin() );
