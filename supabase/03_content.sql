-- The Worship Convocation: Phase 3 (gallery, testimonies, inbox)
-- Run this AFTER 02_admin.sql: Supabase Dashboard > SQL Editor > New query > paste > Run.
-- It is safe to run more than once.

-- ---------------------------------------------------------------------------
-- Gallery (photos, short videos and YouTube clips)
-- ---------------------------------------------------------------------------
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  sort int not null default 0,                -- lower shows first
  tag text not null check (tag ~ '^(\d{4}|journey|outreach)$'),   -- an edition year, "journey" or "outreach"
  type text not null check (type in ('image', 'video', 'youtube')),
  src text not null,                          -- image, video file, or YouTube cover image
  poster text,                                -- cover image for videos
  youtube_id text check (youtube_id is null or youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  alt text not null default '',
  w int not null default 4 check (w > 0),
  h int not null default 3 check (h > 0),
  featured boolean not null default false,    -- shown on the Home page
  published boolean not null default true
);
create index if not exists gallery_items_order_idx on public.gallery_items (sort, created_at);
alter table public.gallery_items enable row level security;

drop policy if exists "gallery: public read published" on public.gallery_items;
create policy "gallery: public read published" on public.gallery_items for select to anon, authenticated using (published or public.is_staff());
drop policy if exists "gallery: staff insert" on public.gallery_items;
create policy "gallery: staff insert" on public.gallery_items for insert to authenticated with check (public.is_staff());
drop policy if exists "gallery: staff update" on public.gallery_items;
create policy "gallery: staff update" on public.gallery_items for update to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "gallery: staff delete" on public.gallery_items;
create policy "gallery: staff delete" on public.gallery_items for delete to authenticated using (public.is_staff());

-- ---------------------------------------------------------------------------
-- Testimonies: submitted on the website, shown only after a team member approves them
-- ---------------------------------------------------------------------------
create table if not exists public.testimonies (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email citext not null,
  edition_year int,
  body text not null check (char_length(body) <= 3000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  featured boolean not null default false
);
create index if not exists testimonies_status_idx on public.testimonies (status, created_at desc);
alter table public.testimonies enable row level security;

-- Visitors may read approved testimonies, but never the email column.
revoke select on public.testimonies from anon;
grant select (id, created_at, name, edition_year, body, status, featured) on public.testimonies to anon;

drop policy if exists "testimonies: public read approved" on public.testimonies;
create policy "testimonies: public read approved" on public.testimonies for select to anon using (status = 'approved');
drop policy if exists "testimonies: staff read" on public.testimonies;
create policy "testimonies: staff read" on public.testimonies for select to authenticated using (public.is_staff());
drop policy if exists "testimonies: staff update" on public.testimonies;
create policy "testimonies: staff update" on public.testimonies for update to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "testimonies: admin delete" on public.testimonies;
create policy "testimonies: admin delete" on public.testimonies for delete to authenticated using (public.is_admin());
-- New testimonies are inserted by the website's server (service role) after validation.

-- ---------------------------------------------------------------------------
-- Inbox (contact, feedback, volunteers): staff can mark messages read, admins can delete
-- ---------------------------------------------------------------------------
drop policy if exists "inbox: staff update" on public.inbox;
create policy "inbox: staff update" on public.inbox for update to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "inbox: admin delete" on public.inbox;
create policy "inbox: admin delete" on public.inbox for delete to authenticated using (public.is_admin());
