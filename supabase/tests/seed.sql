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
insert into org_members (org_id, user_id, role) values ('11111111-1111-1111-1111-111111111111','00000000-0000-0000-0000-00000000000f','main');
insert into auth.users (id, email) values ('00000000-0000-0000-0000-000000000001','member2@x');
insert into donations (org_id, provider, amount_minor, currency, donor_email) values ('11111111-1111-1111-1111-111111111111','mpesa',5000,'KES','donor@x');
insert into applications (id, org_name, country, city, org_type, mission, contact_name, email, phone) values
 ('aaaaaaaa-0000-0000-0000-000000000001','App One','UG','Jinja','Home','m','c','a@x','1'),
 ('aaaaaaaa-0000-0000-0000-000000000002','App Two','TZ','Arusha','Group','m','c','b@x','2');
insert into application_assignments (application_id, user_id, kind) values
 ('aaaaaaaa-0000-0000-0000-000000000001','00000000-0000-0000-0000-00000000000d','volunteer'),
 ('aaaaaaaa-0000-0000-0000-000000000001','00000000-0000-0000-0000-00000000000b','approver');
