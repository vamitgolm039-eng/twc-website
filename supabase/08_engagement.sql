-- 08: prayer wall, "who's coming" map, impact numbers, live mode, playlist, testimony videos.
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run. Safe to run again.

-- More admin-managed settings: impact numbers and the worship playlist (live mode uses "watch").
alter table public.site_settings drop constraint if exists site_settings_key_check;
alter table public.site_settings
  add constraint site_settings_key_check
  check (key in ('founder', 'team', 'watch', 'outreach', 'goal', 'impact', 'playlist'));

-- Where registrants are coming from (one of Ghana's 16 regions, or "Outside Ghana").
alter table public.registrations add column if not exists region text check (char_length(region) <= 40);

-- Testimonies can include a video link (YouTube, Instagram, TikTok, Google Drive...).
alter table public.testimonies add column if not exists video_url text check (char_length(video_url) <= 300);
grant select (video_url) on public.testimonies to anon;

-- ---------------------------------------------------------------------------
-- Prayer wall: requests appear only after a team member approves them.
-- ---------------------------------------------------------------------------
create table if not exists public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null default 'Anonymous' check (char_length(name) <= 60),
  body text not null check (char_length(body) between 10 and 500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'answered')),
  prayed_count int not null default 0
);
create index if not exists prayer_requests_status_idx on public.prayer_requests (status, created_at desc);
alter table public.prayer_requests enable row level security;

drop policy if exists "prayer: public read approved" on public.prayer_requests;
create policy "prayer: public read approved" on public.prayer_requests for select to anon using (status in ('approved', 'answered'));
drop policy if exists "prayer: staff read" on public.prayer_requests;
create policy "prayer: staff read" on public.prayer_requests for select to authenticated using (public.is_staff());
drop policy if exists "prayer: staff update" on public.prayer_requests;
create policy "prayer: staff update" on public.prayer_requests for update to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "prayer: admin delete" on public.prayer_requests;
create policy "prayer: admin delete" on public.prayer_requests for delete to authenticated using (public.is_admin());
-- New requests are inserted by the website's server (service role) after validation.

-- "I prayed" adds one, atomically. Only the website's server may call it.
create or replace function public.pray_for(request_id uuid)
returns int language sql security definer set search_path = public as $$
  update public.prayer_requests set prayed_count = prayed_count + 1
  where id = request_id and status in ('approved', 'answered')
  returning prayed_count;
$$;
revoke all on function public.pray_for(uuid) from public, anon, authenticated;
grant execute on function public.pray_for(uuid) to service_role;
