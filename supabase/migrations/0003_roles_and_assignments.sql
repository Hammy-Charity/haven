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
