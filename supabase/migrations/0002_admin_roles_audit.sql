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
