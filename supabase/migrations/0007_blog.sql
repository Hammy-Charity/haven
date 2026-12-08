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
