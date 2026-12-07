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
