-- The Worship Convocation: Phase 2 (admin dashboard)
-- Run this AFTER schema.sql: Supabase Dashboard > SQL Editor > New query > paste > Run.
-- It is safe to run more than once.
--
-- Roles
--   admin  : everything, including team access, deleting events and changing registrations.
--   editor : manages content (events, editions, announcements, site content) and can view registrations.
-- Anyone signed in WITHOUT a row in public.profiles has no access to anything.

-- ---------------------------------------------------------------------------
-- Staff profiles and role helpers
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  email citext not null,
  full_name text,
  role text not null check (role in ('admin', 'editor'))
);
alter table public.profiles enable row level security;

create or replace function public.staff_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.staff_role() in ('admin', 'editor'), false)
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.staff_role() = 'admin', false)
$$;
revoke all on function public.staff_role(), public.is_staff(), public.is_admin() from public;
grant execute on function public.staff_role(), public.is_staff(), public.is_admin() to anon, authenticated;

drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
-- Adding/removing staff happens on the server with the service role, after checking the caller is an admin.

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

-- ---------------------------------------------------------------------------
-- Events (the next convocation and any other upcoming events)
-- ---------------------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  theme text not null default '',
  scripture text not null default '',
  tagline text,
  description text not null default '',
  starts_at timestamptz,            -- null = date not announced yet
  ends_at timestamptz,
  time_label text not null default '',
  venue text not null default '',
  venue_map_query text not null default '',
  ministers text[] not null default '{}',
  fee numeric(10, 2) check (fee is null or fee >= 0),   -- GHS; null = free
  registration_open boolean not null default true,
  published boolean not null default false,
  flyer text
);
drop trigger if exists events_touch on public.events;
create trigger events_touch before update on public.events for each row execute function public.touch_updated_at();
alter table public.events enable row level security;

drop policy if exists "events: public read published" on public.events;
create policy "events: public read published" on public.events for select to anon, authenticated using (published or public.is_staff());
drop policy if exists "events: staff insert" on public.events;
create policy "events: staff insert" on public.events for insert to authenticated with check (public.is_staff());
drop policy if exists "events: staff update" on public.events;
create policy "events: staff update" on public.events for update to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "events: admin delete" on public.events;
create policy "events: admin delete" on public.events for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Editions (past and current convocations)
-- ---------------------------------------------------------------------------
create table if not exists public.editions (
  year int primary key check (year between 2020 and 2100),
  updated_at timestamptz not null default now(),
  number int not null,
  theme text not null,
  scripture text not null default '',
  tagline text,
  date date not null,
  time_label text not null default '',
  venue text not null default '',
  summary text not null default '',
  flyer text not null default '',
  ministers text[] not null default '{}',
  also_ministering text[] not null default '{}',
  minister_photos jsonb not null default '{}',   -- { "Minister name": "image url" }
  highlights text[] not null default '{}',
  videos jsonb not null default '[]',            -- [{ title, src, poster }]
  youtube text[] not null default '{}',          -- YouTube video IDs
  published boolean not null default true
);
drop trigger if exists editions_touch on public.editions;
create trigger editions_touch before update on public.editions for each row execute function public.touch_updated_at();
alter table public.editions enable row level security;

drop policy if exists "editions: public read published" on public.editions;
create policy "editions: public read published" on public.editions for select to anon, authenticated using (published or public.is_staff());
drop policy if exists "editions: staff insert" on public.editions;
create policy "editions: staff insert" on public.editions for insert to authenticated with check (public.is_staff());
drop policy if exists "editions: staff update" on public.editions;
create policy "editions: staff update" on public.editions for update to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "editions: admin delete" on public.editions;
create policy "editions: admin delete" on public.editions for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Announcements (gold banner at the top of every page)
-- ---------------------------------------------------------------------------
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  message text not null check (char_length(message) <= 200),
  link_url text,
  link_label text,
  starts_at timestamptz,   -- null = immediately
  ends_at timestamptz,     -- null = until switched off
  published boolean not null default true
);
alter table public.announcements enable row level security;

drop policy if exists "announcements: public read published" on public.announcements;
create policy "announcements: public read published" on public.announcements for select to anon, authenticated using (published or public.is_staff());
drop policy if exists "announcements: staff write" on public.announcements;
create policy "announcements: staff write" on public.announcements for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- Site content (founder's story, team heads, featured YouTube video)
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
  key text primary key check (key in ('founder', 'team', 'watch')),
  value jsonb not null,
  updated_at timestamptz not null default now()
);
drop trigger if exists site_settings_touch on public.site_settings;
create trigger site_settings_touch before update on public.site_settings for each row execute function public.touch_updated_at();
alter table public.site_settings enable row level security;

drop policy if exists "site_settings: public read" on public.site_settings;
create policy "site_settings: public read" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "site_settings: staff write" on public.site_settings;
create policy "site_settings: staff write" on public.site_settings for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- Existing tables from schema.sql: staff access
-- ---------------------------------------------------------------------------
drop policy if exists "registrations: staff read" on public.registrations;
create policy "registrations: staff read" on public.registrations for select to authenticated using (public.is_staff());
drop policy if exists "registrations: admin update" on public.registrations;
create policy "registrations: admin update" on public.registrations for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "registrations: admin delete" on public.registrations;
create policy "registrations: admin delete" on public.registrations for delete to authenticated using (public.is_admin());

drop policy if exists "subscribers: staff read" on public.subscribers;
create policy "subscribers: staff read" on public.subscribers for select to authenticated using (public.is_staff());

drop policy if exists "inbox: staff read" on public.inbox;
create policy "inbox: staff read" on public.inbox for select to authenticated using (public.is_staff());

-- ---------------------------------------------------------------------------
-- Media uploads (flyers, minister and team photos). Public to view; only staff can upload.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media: staff upload" on storage.objects;
create policy "media: staff upload" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_staff());
drop policy if exists "media: staff update" on storage.objects;
create policy "media: staff update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_staff());
drop policy if exists "media: staff delete" on storage.objects;
create policy "media: staff delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_staff());

-- ---------------------------------------------------------------------------
-- First admin. Before running this file, create the user in
-- Authentication > Users > Add user (tick "Auto Confirm User").
-- Change the email below if the first admin uses a different address.
-- ---------------------------------------------------------------------------
insert into public.profiles (id, email, full_name, role)
select id, email, 'TWC Admin', 'admin' from auth.users where email = 'theworshipconvocation@gmail.com'
on conflict (id) do update set role = 'admin';
