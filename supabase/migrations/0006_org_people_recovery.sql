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
