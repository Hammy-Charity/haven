begin;
insert into auth.users (id, email) values
 ('00000000-0000-0000-0000-00000000000a','owner@x'),('00000000-0000-0000-0000-00000000000b','staff@x'),
 ('00000000-0000-0000-0000-00000000000c','staff2@x'),('00000000-0000-0000-0000-00000000000d','vol@x'),
 ('00000000-0000-0000-0000-00000000000e','vol2@x'),('00000000-0000-0000-0000-00000000000f','member@x');
insert into admins (user_id, role, name, email) values
 ('00000000-0000-0000-0000-00000000000a','owner','Owner','owner@x'),('00000000-0000-0000-0000-00000000000b','staff','Staff','staff@x'),
 ('00000000-0000-0000-0000-00000000000c','staff','Staff2','staff2@x'),('00000000-0000-0000-0000-00000000000d','volunteer','Vol','vol@x'),
 ('00000000-0000-0000-0000-00000000000e','volunteer','Vol2','vol2@x');
insert into organizations (id, slug, subdomain, name, short_name, country, country_code, city, type, summary, story, template, currency, contact, status)
values ('11111111-1111-1111-1111-111111111111','tumaini','tumaini','Tumaini','Tumaini','Kenya','KE','Kisumu','School','s','st','newsprint','KES','{}','onboarding');
insert into org_members (org_id, user_id, role) values ('11111111-1111-1111-1111-111111111111','00000000-0000-0000-0000-00000000000f','owner');
insert into donations (org_id, provider, amount_minor, currency, donor_email) values ('11111111-1111-1111-1111-111111111111','mpesa',5000,'KES','donor@x');
insert into applications (id, org_name, country, city, org_type, mission, contact_name, email, phone) values
 ('aaaaaaaa-0000-0000-0000-000000000001','App One','UG','Jinja','Home','m','c','a@x','1'),
 ('aaaaaaaa-0000-0000-0000-000000000002','App Two','TZ','Arusha','Group','m','c','b@x','2');
insert into application_assignments (application_id, user_id, kind) values
 ('aaaaaaaa-0000-0000-0000-000000000001','00000000-0000-0000-0000-00000000000d','volunteer'),
 ('aaaaaaaa-0000-0000-0000-000000000001','00000000-0000-0000-0000-00000000000b','approver');

create function pg_temp.t(who text, sql text) returns text language plpgsql as $f$
declare res text; s text;
begin
  begin
    if who = 'anon' then perform set_config('request.jwt.claims', '{"role":"anon"}', true); execute 'set local role anon';
    elsif who = 'service' then perform set_config('request.jwt.claims', '{"role":"service_role"}', true); execute 'set local role service_role';
    else perform set_config('request.jwt.claims', json_build_object('sub', who, 'role', 'authenticated')::text, true); execute 'set local role authenticated'; end if;
    declare parts text[] := string_to_array(sql, '; '); begin
      for i in 1 .. array_length(parts, 1) - 1 loop execute parts[i]; end loop;
      execute parts[array_length(parts, 1)] into res;
    end;
    raise exception 'rollback_test' using detail = coalesce(res, '');
  exception when others then
    if sqlerrm = 'rollback_test' then get stacked diagnostics res = pg_exception_detail; else res := 'ERROR'; end if;
  end;
  execute 'reset role';
  return res;
end $f$;
create temp table r (n int, name text, got text, expect text);
insert into r select 0, $q$volunteer sees only assigned application$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000d$q$, $q$select count(*)::text from applications where true$q$), $q$1$q$;
insert into r select 1, $q$unassigned volunteer sees no applications$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000e$q$, $q$select count(*)::text from applications where true$q$), $q$0$q$;
insert into r select 2, $q$volunteer can't see organizations$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000d$q$, $q$select count(*)::text from organizations where true$q$), $q$0$q$;
insert into r select 3, $q$volunteer can't see donations$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000d$q$, $q$select count(*)::text from donations where true$q$), $q$0$q$;
insert into r select 4, $q$volunteer can't see other team members' rows$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000d$q$, $q$select count(*)::text from admins where true$q$), $q$1$q$;
insert into r select 5, $q$volunteer adds note to assigned app$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000d$q$, $q$insert into application_notes (application_id, author_id, author_name, body) values ('aaaaaaaa-0000-0000-0000-000000000001','00000000-0000-0000-0000-00000000000d','Vol','ok'); select 1$q$), $q$1$q$;
insert into r select 6, $q$volunteer can't note an unassigned app$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000d$q$, $q$insert into application_notes (application_id, author_id, author_name, body) values ('aaaaaaaa-0000-0000-0000-000000000002','00000000-0000-0000-0000-00000000000d','Vol','x')$q$), $q$ERROR$q$;
insert into r select 7, $q$volunteer recommends on assigned app$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000d$q$, $q$with u as (update applications set status='awaiting_approval', recommendation_decision='approve' where id='aaaaaaaa-0000-0000-0000-000000000001' returning 1) select count(*)::text from u$q$), $q$1$q$;
insert into r select 8, $q$volunteer can't approve$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000d$q$, $q$with u as (update applications set status='approved' where id='aaaaaaaa-0000-0000-0000-000000000001' returning 1) select count(*)::text from u$q$), $q$ERROR$q$;
insert into r select 9, $q$volunteer's draft is ignored$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000d$q$, $q$with u as (update applications set draft='{"x":1}' where id='aaaaaaaa-0000-0000-0000-000000000001' returning 1) select count(*)::text from u; select coalesce(draft::text,'none') from applications where id='aaaaaaaa-0000-0000-0000-000000000001'$q$), $q$none$q$;
insert into r select 10, $q$volunteer can't assign volunteers$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000d$q$, $q$insert into application_assignments (application_id,user_id,kind) values ('aaaaaaaa-0000-0000-0000-000000000002','00000000-0000-0000-0000-00000000000e','volunteer')$q$), $q$ERROR$q$;
insert into r select 11, $q$volunteer writes audit entry$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000d$q$, $q$insert into admin_audit (actor_id, actor_name, action) values ('00000000-0000-0000-0000-00000000000d','Vol','noted'); select 1$q$), $q$1$q$;
insert into r select 12, $q$volunteer can't read audit$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000d$q$, $q$select count(*)::text from admin_audit where true$q$), $q$0$q$;
insert into r select 13, $q$staff see all applications$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000b$q$, $q$select count(*)::text from applications where true$q$), $q$2$q$;
insert into r select 14, $q$staff see organizations$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000b$q$, $q$select count(*)::text from organizations where true$q$), $q$1$q$;
insert into r select 15, $q$staff see donations$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000b$q$, $q$select count(*)::text from donations where true$q$), $q$1$q$;
insert into r select 16, $q$staff approve a delegated application$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000b$q$, $q$with u as (update applications set status='approved' where id='aaaaaaaa-0000-0000-0000-000000000001' returning 1) select count(*)::text from u$q$), $q$1$q$;
insert into r select 17, $q$staff can't approve one not delegated$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000b$q$, $q$with u as (update applications set status='approved' where id='aaaaaaaa-0000-0000-0000-000000000002' returning 1) select count(*)::text from u$q$), $q$ERROR$q$;
insert into r select 18, $q$other staff can't approve the delegated one$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000c$q$, $q$with u as (update applications set status='declined' where id='aaaaaaaa-0000-0000-0000-000000000001' returning 1) select count(*)::text from u$q$), $q$ERROR$q$;
insert into r select 19, $q$staff assign a volunteer$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000b$q$, $q$insert into application_assignments (application_id,user_id,kind) values ('aaaaaaaa-0000-0000-0000-000000000002','00000000-0000-0000-0000-00000000000e','volunteer'); select 1$q$), $q$1$q$;
insert into r select 20, $q$staff can't delegate approval$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000b$q$, $q$insert into application_assignments (application_id,user_id,kind) values ('aaaaaaaa-0000-0000-0000-000000000002','00000000-0000-0000-0000-00000000000c','approver')$q$), $q$ERROR$q$;
insert into r select 21, $q$staff can't be assigned as a volunteer$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000a$q$, $q$insert into application_assignments (application_id,user_id,kind) values ('aaaaaaaa-0000-0000-0000-000000000002','00000000-0000-0000-0000-00000000000b','volunteer')$q$), $q$ERROR$q$;
insert into r select 22, $q$volunteer can't be made an approver$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000a$q$, $q$insert into application_assignments (application_id,user_id,kind) values ('aaaaaaaa-0000-0000-0000-000000000002','00000000-0000-0000-0000-00000000000d','approver')$q$), $q$ERROR$q$;
insert into r select 23, $q$staff can't change team roles$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000b$q$, $q$with u as (update admins set role='owner' where user_id='00000000-0000-0000-0000-00000000000b' returning 1) select count(*)::text from u$q$), $q$0$q$;
insert into r select 24, $q$staff edit an organization$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000b$q$, $q$with u as (update organizations set summary='new' where id='11111111-1111-1111-1111-111111111111' returning 1) select count(*)::text from u$q$), $q$1$q$;
insert into r select 25, $q$owner approves anything$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000a$q$, $q$with u as (update applications set status='approved' where id='aaaaaaaa-0000-0000-0000-000000000002' returning 1) select count(*)::text from u$q$), $q$1$q$;
insert into r select 26, $q$owner delegates approval$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000a$q$, $q$insert into application_assignments (application_id,user_id,kind) values ('aaaaaaaa-0000-0000-0000-000000000002','00000000-0000-0000-0000-00000000000c','approver'); select 1$q$), $q$1$q$;
insert into r select 27, $q$owner changes a role$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000a$q$, $q$with u as (update admins set role='staff' where user_id='00000000-0000-0000-0000-00000000000e' returning 1) select count(*)::text from u$q$), $q$1$q$;
insert into r select 28, $q$member sees own organization$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000f$q$, $q$select count(*)::text from organizations where true$q$), $q$1$q$;
insert into r select 29, $q$member sees own donations$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000f$q$, $q$select count(*)::text from donations where true$q$), $q$1$q$;
insert into r select 30, $q$member can't see applications$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000f$q$, $q$select count(*)::text from applications where true$q$), $q$0$q$;
insert into r select 31, $q$member can't publish own site$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000f$q$, $q$with u as (update organizations set status='live' where id='11111111-1111-1111-1111-111111111111' returning 1) select count(*)::text from u; select status from organizations where id='11111111-1111-1111-1111-111111111111'$q$), $q$onboarding$q$;
insert into r select 32, $q$member's domain change resets to pending$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000f$q$, $q$with u as (update organizations set custom_domain='a.org', custom_domain_status='active' where id='11111111-1111-1111-1111-111111111111' returning 1) select count(*)::text from u; select custom_domain_status from organizations where id='11111111-1111-1111-1111-111111111111'$q$), $q$pending$q$;
insert into r select 33, $q$member uploads photo to own folder$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000f$q$, $q$insert into storage.objects (bucket_id,name) values ('update-photos','11111111-1111-1111-1111-111111111111/1.jpg'); select 1$q$), $q$1$q$;
insert into r select 34, $q$member can't upload to another folder$q$, pg_temp.t($q$00000000-0000-0000-0000-00000000000f$q$, $q$insert into storage.objects (bucket_id,name) values ('update-photos','22222222-2222-2222-2222-222222222222/1.jpg')$q$), $q$ERROR$q$;
insert into r select 35, $q$anyone can apply$q$, pg_temp.t($q$anon$q$, $q$insert into applications (org_name,country,city,org_type,mission,contact_name,email,phone) values ('N','K','C','T','m','c','e@x','1'); select 1$q$), $q$1$q$;
insert into r select 36, $q$an application can't arrive pre-approved$q$, pg_temp.t($q$anon$q$, $q$insert into applications (org_name,country,city,org_type,mission,contact_name,email,phone,status) values ('N','K','C','T','m','c','e@x','1','approved')$q$), $q$ERROR$q$;
insert into r select 37, $q$public can't read applications$q$, pg_temp.t($q$anon$q$, $q$select count(*)::text from applications where true$q$), $q$0$q$;
insert into r select 38, $q$public can't see an organization that isn't live$q$, pg_temp.t($q$anon$q$, $q$select count(*)::text from organizations where true$q$), $q$0$q$;
insert into r select 39, $q$server (service role) can approve$q$, pg_temp.t($q$service$q$, $q$with u as (update applications set status='approved' where id='aaaaaaaa-0000-0000-0000-000000000002' returning 1) select count(*)::text from u$q$), $q$1$q$;
do $d$ begin raise exception 'RESULTS %', (select string_agg(case when got = expect then 'PASS ' else 'FAIL ' end || name || case when got = expect then '' else ' got=' || coalesce(got,'null') || ' expect=' || expect end, ' | ' order by n) from r); end $d$;