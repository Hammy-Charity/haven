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
