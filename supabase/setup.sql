-- Haven database setup: every migration in order (0001 to 0007).
-- Paste into Supabase > SQL Editor > New query, and press Run once on a new project.

-- ================================================================ 0001_haven_core.sql
-- Haven core schema: applications, organizations, members, updates, donations, visits.
-- Run in the Supabase SQL editor, or with `supabase db push`.
-- Row level security (RLS) is on for every table: by default nobody can read or write.

create extension if not exists citext;

-- ---------------------------------------------------------------- admins
-- People who review applications (you). Add yourself after signing in once:
--   insert into admins (user_id) select id from auth.users where email = 'you@example.org';
create table admins (
  user_id uuid primary key references auth.users on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------- organizations
create table organizations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]{3,60}$'),
  subdomain citext unique not null check (subdomain ~ '^[a-z0-9]([a-z0-9-]{1,38}[a-z0-9])$'),
  custom_domain citext unique,
  custom_domain_status text check (custom_domain_status in ('pending', 'active')),
  name text not null,
  short_name text not null,
  country text not null,
  country_code char(2) not null,
  city text not null,
  type text not null,
  focus text[] not null default '{}',
  founded int,
  summary text not null default '',
  story text not null default '',
  template text not null default 'newsprint',
  currency char(3) not null,
  mobile_money text[] not null default '{}',
  -- Payout details from the onboarding interview. Visible to the org's members and admins only.
  payout_details text,
  contact jsonb not null default '{}',
  interview_notes text,
  is_pilot boolean not null default false,
  status text not null default 'onboarding' check (status in ('onboarding', 'live', 'paused')),
  verified_on date not null default current_date,
  created_at timestamptz not null default now()
);

create table org_members (
  org_id uuid references organizations on delete cascade,
  user_id uuid references auth.users on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'editor')),
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);

create or replace function is_member(org uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from org_members where org_id = org and user_id = auth.uid());
$$;

-- ---------------------------------------------------------------- applications
create table applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  org_name text not null,
  country text not null,
  city text not null,
  org_type text not null,
  founded text,
  registration text,
  mission text not null,
  references_text text,
  links text,
  preferred_subdomain text,
  own_domain text,
  contact_name text not null,
  role text,
  email citext not null,
  phone text not null,
  needs text[] not null default '{}',
  heard text,
  decided_at timestamptz,
  decided_by uuid references auth.users,
  org_id uuid references organizations
);

create table application_notes (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications on delete cascade,
  author_id uuid references auth.users,
  author_name text not null default 'Admin',
  body text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- impact updates
create table impact_updates (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations on delete cascade,
  date date not null default current_date,
  title text not null check (char_length(title) between 3 and 120),
  body text not null check (char_length(body) <= 2000),
  photo_path text, -- Supabase Storage path, bucket "update-photos"
  created_by uuid references auth.users,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- donations
-- Written only by the payment provider's webhook (service key), never by browsers.
create table donations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations on delete cascade,
  provider text not null,              -- e.g. 'MTN Mobile Money', 'M-Pesa', 'Card'
  provider_ref text unique,            -- the provider's transaction id (stops double counting)
  amount_minor bigint not null check (amount_minor > 0),
  currency char(3) not null,
  project text not null default 'Where most needed',
  donor_name text,
  donor_email citext,
  anonymous boolean not null default false,
  recurring boolean not null default false,
  status text not null default 'succeeded' check (status in ('succeeded', 'refunded')),
  created_at timestamptz not null default now()
);
create index on donations (org_id, created_at desc);

-- ---------------------------------------------------------------- visits
-- One row per page view on a member site. No IP addresses or cookies are stored.
create table page_views (
  id bigint generated always as identity primary key,
  org_id uuid not null references organizations on delete cascade,
  path text not null default '/',
  source text,          -- referrer host, grouped (WhatsApp, Facebook, Google...)
  country char(2),      -- from the host's geo header
  visitor_hash text,    -- daily-rotating hash, to count unique visitors without tracking people
  created_at timestamptz not null default now()
);
create index on page_views (org_id, created_at desc);

create view visits_daily with (security_invoker = true) as
  select org_id, (created_at at time zone 'utc')::date as day,
         count(*) as views, count(distinct visitor_hash) as visitors
  from page_views group by 1, 2;

-- ---------------------------------------------------------------- row level security
alter table admins enable row level security;
alter table organizations enable row level security;
alter table org_members enable row level security;
alter table applications enable row level security;
alter table application_notes enable row level security;
alter table impact_updates enable row level security;
alter table donations enable row level security;
alter table page_views enable row level security;

create policy "admins see admins" on admins for select using (is_admin());

-- Organizations: the public sees live ones; members see their own; admins see all.
create policy "public reads live orgs" on organizations for select using (status = 'live');
create policy "members read own org" on organizations for select using (is_member(id));
create policy "members edit own org" on organizations for update using (is_member(id)) with check (is_member(id));
create policy "admins manage orgs" on organizations for all using (is_admin()) with check (is_admin());

create policy "members see own membership" on org_members for select using (user_id = auth.uid());
create policy "admins manage members" on org_members for all using (is_admin()) with check (is_admin());

-- Applications: anyone may submit a pending one; only admins can read or change them.
create policy "anyone can apply" on applications for insert to anon, authenticated
  with check (status = 'pending' and decided_at is null and org_id is null);
create policy "admins manage applications" on applications for all using (is_admin()) with check (is_admin());
create policy "admins manage notes" on application_notes for all using (is_admin()) with check (is_admin());

create policy "public reads updates of live orgs" on impact_updates for select
  using (exists (select 1 from organizations o where o.id = org_id and o.status = 'live'));
create policy "members manage own updates" on impact_updates for all using (is_member(org_id)) with check (is_member(org_id));
create policy "admins manage updates" on impact_updates for all using (is_admin()) with check (is_admin());

create policy "members read own donations" on donations for select using (is_member(org_id));
create policy "admins read donations" on donations for select using (is_admin());

create policy "members read own visits" on page_views for select using (is_member(org_id));
create policy "admins read visits" on page_views for select using (is_admin());

-- Members must not change who verified them or their status: keep those admin-only.
create or replace function protect_org_columns() returns trigger language plpgsql as $$
begin
  if not is_admin() and coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    new.status := old.status;
    new.verified_on := old.verified_on;
    new.slug := old.slug;
    new.subdomain := old.subdomain;
    -- A changed domain must be checked again by Haven before it serves their site.
    new.custom_domain_status := case
      when new.custom_domain is null then null
      when new.custom_domain is distinct from old.custom_domain then 'pending'
      else old.custom_domain_status end;
    new.is_pilot := old.is_pilot;
    new.interview_notes := old.interview_notes;
  end if;
  return new;
end $$;
create trigger organizations_protect before update on organizations
  for each row execute function protect_org_columns();

-- ================================================================ 0002_admin_roles_audit.sql
-- Haven team roles, admin oversight of every organization, and an activity log.
--   owner  : everything, including managing the Haven team
--   staff  : review applications, onboard and edit organizations
--   viewer : read-only access to everything (for example a board member or auditor)

alter table admins add column role text not null default 'staff' check (role in ('owner', 'staff', 'viewer'));
alter table admins add column name text;
alter table admins add column email citext;

create or replace function admin_role() returns text
language sql stable security definer set search_path = public as $$
  select role from admins where user_id = auth.uid();
$$;

-- is_admin() (any role) now means "can read"; can_edit() means "can change".
create or replace function can_edit() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(admin_role() in ('owner', 'staff'), false);
$$;

create or replace function is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(admin_role() = 'owner', false);
$$;

-- Replace the "admins can do everything" policies with read for all admins, write for owner/staff.
drop policy "admins manage orgs" on organizations;
create policy "admins read orgs" on organizations for select using (is_admin());
create policy "editors manage orgs" on organizations for all using (can_edit()) with check (can_edit());

drop policy "admins manage members" on org_members;
create policy "admins read members" on org_members for select using (is_admin());
create policy "editors manage members" on org_members for all using (can_edit()) with check (can_edit());

drop policy "admins manage applications" on applications;
create policy "admins read applications" on applications for select using (is_admin());
create policy "editors manage applications" on applications for update using (can_edit()) with check (can_edit());

drop policy "admins manage notes" on application_notes;
create policy "admins read notes" on application_notes for select using (is_admin());
create policy "editors write notes" on application_notes for insert with check (can_edit());

drop policy "admins manage updates" on impact_updates;
create policy "admins read updates" on impact_updates for select using (is_admin());
create policy "editors manage updates" on impact_updates for all using (can_edit()) with check (can_edit());

-- Admins can hide an update (for example a photo shared without permission) without deleting it.
alter table impact_updates add column hidden boolean not null default false;
alter table impact_updates add column hidden_reason text;
drop policy "public reads updates of live orgs" on impact_updates;
create policy "public reads updates of live orgs" on impact_updates for select
  using (not hidden and exists (select 1 from organizations o where o.id = org_id and o.status = 'live'));

-- The Haven team itself: everyone on it can see it; only owners change it.
drop policy "admins see admins" on admins;
create policy "admins see team" on admins for select using (is_admin());
create policy "owners manage team" on admins for all using (is_owner()) with check (is_owner());

-- ---------------------------------------------------------------- activity log
create table admin_audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor_id uuid references auth.users,
  actor_name text not null,
  action text not null,          -- e.g. 'approved application', 'edited details', 'hid update'
  org_id uuid references organizations on delete set null,
  target text,                   -- human-readable: org name, update title, email...
  details jsonb not null default '{}'
);
create index on admin_audit (org_id, at desc);
alter table admin_audit enable row level security;
create policy "admins read audit" on admin_audit for select using (is_admin());
create policy "editors write audit" on admin_audit for insert with check (can_edit() and actor_id = auth.uid());
-- No update or delete policy: the log can't be rewritten from the app.

-- Viewers are read-only: only owner/staff may change protected organization columns.
create or replace function protect_org_columns() returns trigger language plpgsql as $$
begin
  if not can_edit() and coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    new.status := old.status;
    new.verified_on := old.verified_on;
    new.slug := old.slug;
    new.subdomain := old.subdomain;
    -- A changed domain must be checked again by Haven before it serves their site.
    new.custom_domain_status := case
      when new.custom_domain is null then null
      when new.custom_domain is distinct from old.custom_domain then 'pending'
      else old.custom_domain_status end;
    new.is_pilot := old.is_pilot;
    new.interview_notes := old.interview_notes;
  end if;
  return new;
end $$;

-- ================================================================ 0003_roles_and_assignments.sql
-- Roles: organization (members, in org_members), and on the Haven team: owner, staff, volunteer.
--   owner     : everything. Gives the final yes or no, delegates approval of specific
--               organizations to staff, manages the team.
--   staff     : sees and edits every organization, prepares onboarding, assigns volunteers.
--               Approves only the applications the owner delegated to them.
--   volunteer : sees only the applications they're assigned to research. Notes, checks and
--               a recommendation. Never sees organizations' donations, supporters or visits.

-- The read-only role from 0002 is retired; anyone who had it becomes staff.
alter table admins drop constraint admins_role_check;
update admins set role = 'staff' where role = 'viewer';
alter table admins add constraint admins_role_check check (role in ('owner', 'staff', 'volunteer'));

-- is_admin() guards organizations, donations, supporters and visits: owner and staff only.
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(admin_role() in ('owner', 'staff'), false);
$$;

create or replace function is_team() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------- applications
alter table applications drop constraint applications_status_check;
alter table applications add constraint applications_status_check
  check (status in ('pending', 'awaiting_approval', 'approved', 'declined'));

alter table applications
  add column checks jsonb not null default '{}',           -- {"references": true, "registration": true, "call": false}
  add column recommendation_decision text check (recommendation_decision in ('approve', 'decline')),
  add column recommendation_by text,
  add column recommendation_by_id uuid references auth.users,
  add column recommendation_at timestamptz,
  add column recommendation_reason text,
  add column draft jsonb;                                   -- onboarding details prepared by staff

-- Who is on which application.
--   volunteer : researching it
--   approver  : a staff member the owner allowed to make the final decision on it
create table application_assignments (
  application_id uuid not null references applications on delete cascade,
  user_id uuid not null references admins (user_id) on delete cascade,
  kind text not null check (kind in ('volunteer', 'approver')),
  assigned_by uuid references auth.users,
  assigned_at timestamptz not null default now(),
  primary key (application_id, user_id, kind)
);
alter table application_assignments enable row level security;

create or replace function is_assigned(app uuid, k text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from application_assignments where application_id = app and user_id = auth.uid() and kind = k);
$$;

create or replace function can_see_application(app uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select is_admin() or (admin_role() = 'volunteer' and is_assigned(app, 'volunteer'));
$$;

create or replace function can_decide(app uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select is_owner() or (admin_role() = 'staff' and is_assigned(app, 'approver'));
$$;

-- Assignment rules, checked against the person being assigned.
create or replace function check_assignment() returns trigger language plpgsql as $$
declare
  target_role text := (select role from admins where user_id = new.user_id);
begin
  if new.kind = 'volunteer' and target_role <> 'volunteer' then raise exception 'Only volunteers are assigned to research'; end if;
  if new.kind = 'approver' and target_role <> 'staff' then raise exception 'Only staff can be given approval'; end if;
  return new;
end $$;
create trigger check_assignment before insert or update on application_assignments
  for each row execute function check_assignment();

create policy "see assignments" on application_assignments for select using (is_admin() or user_id = auth.uid());
create policy "owner delegates approval, staff assign volunteers" on application_assignments for insert
  with check (is_owner() or (kind = 'volunteer' and can_edit()));
create policy "owner or staff remove assignments" on application_assignments for delete
  using (is_owner() or (kind = 'volunteer' and can_edit()));

drop policy "admins read applications" on applications;
drop policy "editors manage applications" on applications;
create policy "team reads applications" on applications for select using (can_see_application(id));
create policy "team updates applications" on applications for update
  using (can_see_application(id)) with check (can_see_application(id));

drop policy "admins read notes" on application_notes;
drop policy "editors write notes" on application_notes;
create policy "team reads notes" on application_notes for select using (can_see_application(application_id));
create policy "team writes notes" on application_notes for insert
  with check (can_see_application(application_id) and author_id = auth.uid());

-- Only someone who can decide may approve or decline; only owner/staff write the onboarding draft.
create or replace function guard_application_decision() returns trigger language plpgsql as $$
begin
  if coalesce(auth.jwt() ->> 'role', '') = 'service_role' then return new; end if;
  if new.status in ('approved', 'declined') and new.status is distinct from old.status and not can_decide(old.id) then
    raise exception 'You cannot make the final decision on this application';
  end if;
  if old.status in ('approved', 'declined') and not is_owner() then
    raise exception 'This application has already been decided';
  end if;
  if not can_edit() then
    new.draft := old.draft;
    new.org_id := old.org_id;
    new.decided_at := old.decided_at;
    new.decided_by := old.decided_by;
  end if;
  return new;
end $$;
create trigger guard_application_decision before update on applications
  for each row execute function guard_application_decision();

-- ---------------------------------------------------------------- team and activity log
create policy "see own team row" on admins for select using (user_id = auth.uid());

drop policy "editors write audit" on admin_audit;
create policy "team writes audit" on admin_audit for insert with check (is_team() and actor_id = auth.uid());

-- ================================================================ 0004_storage.sql
-- Photo uploads for impact updates. Public bucket: photos appear on member websites.
-- Members may upload only into their own organization's folder (<org id>/<file>).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('update-photos', 'update-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "members upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'update-photos' and is_member(((storage.foldername(name))[1])::uuid));
create policy "members remove own photos" on storage.objects for delete to authenticated
  using (bucket_id = 'update-photos' and is_member(((storage.foldername(name))[1])::uuid));
create policy "staff manage photos" on storage.objects for all to authenticated
  using (bucket_id = 'update-photos' and can_edit()) with check (bucket_id = 'update-photos' and can_edit());

-- ================================================================ 0005_harden_functions.sql
-- Security tidy-up from Supabase's advisor:
-- 1. The role-check helpers move to a "private" schema. The website's API only exposes
--    "public", so nobody can call them directly over the internet any more. Row-level
--    rules keep using them as before (Postgres tracks them by id, not by name).
-- 2. Every function gets a fixed search_path, so it can't be tricked into running
--    a look-alike function from another schema.
create schema if not exists private;
grant usage on schema private to anon, authenticated, service_role;

alter function public.admin_role() set schema private;
alter function public.is_admin() set schema private;
alter function public.is_team() set schema private;
alter function public.can_edit() set schema private;
alter function public.is_owner() set schema private;
alter function public.is_member(uuid) set schema private;
alter function public.is_assigned(uuid, text) set schema private;
alter function public.can_see_application(uuid) set schema private;
alter function public.can_decide(uuid) set schema private;

-- Helpers call each other by name, so they look in private first.
alter function private.admin_role() set search_path = private, public;
alter function private.is_admin() set search_path = private, public;
alter function private.is_team() set search_path = private, public;
alter function private.can_edit() set search_path = private, public;
alter function private.is_owner() set search_path = private, public;
alter function private.is_member(uuid) set search_path = private, public;
alter function private.is_assigned(uuid, text) set search_path = private, public;
alter function private.can_see_application(uuid) set search_path = private, public;
alter function private.can_decide(uuid) set search_path = private, public;

alter function public.protect_org_columns() set search_path = private, public;
alter function public.check_assignment() set search_path = private, public;
alter function public.guard_application_decision() set search_path = private, public;

-- ================================================================ 0006_org_people_recovery.sql
-- Several people per organization, account recovery, and protected payout changes.
--
-- People: each organization can have up to 5 sign-ins, each with a title (President,
--   Secretary...). One is the "main" contact, who can add and remove the others.
-- Freeze: Haven staff can freeze an organization while they check a hacked account.
--   A frozen organization can still sign in and read, but cannot change anything.
-- Payout: members can't change payout details directly. They request a change, which
--   waits 48 hours (everyone is emailed) and then applies, unless someone cancels it.

-- ---------------------------------------------------------------- people
alter table org_members drop constraint if exists org_members_role_check;
update org_members set role = case when role = 'owner' then 'main' else 'member' end;
alter table org_members alter column role set default 'member';
alter table org_members add constraint org_members_role_check check (role in ('main', 'member'));
alter table org_members add column if not exists title text check (char_length(title) <= 60);
alter table org_members add column if not exists email citext;
alter table org_members add column if not exists added_by uuid references auth.users on delete set null;

-- Members see everyone at their own organization (names, titles, emails), not just themselves.
create policy "members see their organization's people" on org_members for select using (private.is_member(org_id));

create or replace function private.org_members_limit() returns trigger
language plpgsql set search_path = private, public as $$
begin
  if (select count(*) from org_members where org_id = new.org_id) >= 5 then
    raise exception 'An organization can have at most 5 people who sign in.' using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger org_members_limit before insert on org_members
  for each row execute function private.org_members_limit();

-- Never leave an organization without a main contact: promote the longest-standing person.
create or replace function private.org_members_keep_main() returns trigger
language plpgsql set search_path = private, public as $$
begin
  if not exists (select 1 from org_members where org_id = old.org_id and role = 'main') then
    update org_members set role = 'main'
    where (org_id, user_id) = (select org_id, user_id from org_members where org_id = old.org_id order by created_at limit 1);
  end if;
  return null;
end $$;
create trigger org_members_keep_main after delete or update of role on org_members
  for each row execute function private.org_members_keep_main();

-- ---------------------------------------------------------------- freeze and payout hold
alter table organizations add column if not exists frozen_at timestamptz;
alter table organizations add column if not exists frozen_reason text;
alter table organizations add column if not exists payout_pending text check (char_length(payout_pending) <= 500);
alter table organizations add column if not exists payout_pending_at timestamptz;
alter table organizations add column if not exists payout_pending_by uuid references auth.users on delete set null;

create or replace function private.is_frozen(org uuid) returns boolean
language sql stable security definer set search_path = private, public as $$
  select coalesce((select frozen_at is not null from organizations where id = org), false);
$$;

-- Members (not Haven staff, not the server or scheduled jobs) are limited to their own fields.
create or replace function public.protect_org_columns() returns trigger
language plpgsql set search_path = private, public as $$
begin
  if can_edit() or current_user not in ('authenticated', 'anon') then
    return new;
  end if;
  if old.frozen_at is not null then
    raise exception 'This organization is frozen while Haven checks its account. Contact Haven.' using errcode = 'insufficient_privilege';
  end if;
  new.status := old.status;
  new.verified_on := old.verified_on;
  new.slug := old.slug;
  new.subdomain := old.subdomain;
  -- A changed domain must be checked again by Haven before it serves their site.
  new.custom_domain_status := case
    when new.custom_domain is null then null
    when new.custom_domain is distinct from old.custom_domain then 'pending'
    else old.custom_domain_status end;
  new.is_pilot := old.is_pilot;
  new.interview_notes := old.interview_notes;
  new.frozen_at := old.frozen_at;
  new.frozen_reason := old.frozen_reason;
  -- Payout details only change through the 48-hour hold below.
  new.payout_details := old.payout_details;
  if new.payout_pending is distinct from old.payout_pending then
    new.payout_pending := nullif(btrim(new.payout_pending), '');
    new.payout_pending_at := case when new.payout_pending is null then null else now() end;
    new.payout_pending_by := case when new.payout_pending is null then null else auth.uid() end;
  else
    new.payout_pending_at := old.payout_pending_at;
    new.payout_pending_by := old.payout_pending_by;
  end if;
  return new;
end $$;

-- Applies payout changes that have waited 48 hours. Run hourly by pg_cron (below).
create or replace function private.apply_due_payouts() returns int
language plpgsql security definer set search_path = private, public as $$
declare n int;
begin
  update organizations
     set payout_details = payout_pending, payout_pending = null, payout_pending_at = null, payout_pending_by = null
   where payout_pending is not null and payout_pending_at <= now() - interval '48 hours' and frozen_at is null;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function private.apply_due_payouts() from public;

-- A frozen organization can't post, edit or delete updates.
drop policy "members manage own updates" on impact_updates;
create policy "members read own updates" on impact_updates for select using (private.is_member(org_id));
create policy "members write own updates" on impact_updates for insert
  with check (private.is_member(org_id) and not private.is_frozen(org_id));
create policy "members change own updates" on impact_updates for update
  using (private.is_member(org_id) and not private.is_frozen(org_id))
  with check (private.is_member(org_id) and not private.is_frozen(org_id));
create policy "members delete own updates" on impact_updates for delete
  using (private.is_member(org_id) and not private.is_frozen(org_id));

-- Hourly job. Skipped where pg_cron isn't available (local tests).
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('haven-apply-due-payouts', '7 * * * *', 'select private.apply_due_payouts()');
  end if;
end $$;

-- ================================================================ 0007_blog.sql
-- Blog: stories and news from Givehall, written by owners and staff.
create table if not exists blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]{3,90}$'),
  title text not null check (char_length(title) between 3 and 160),
  excerpt text not null default '' check (char_length(excerpt) <= 400),
  body text not null default '' check (char_length(body) <= 40000),
  cover_scene text not null default 'community',
  author_name text not null default 'The Givehall team',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists blog_posts_published on blog_posts (published_at desc) where status = 'published';
alter table blog_posts enable row level security;

create policy "anyone reads published posts" on blog_posts for select using (status = 'published' and published_at <= now());
create policy "team reads all posts" on blog_posts for select using (private.is_admin());
create policy "team writes posts" on blog_posts for all using (private.is_admin()) with check (private.is_admin());
