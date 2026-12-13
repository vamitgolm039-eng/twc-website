-- 10: Prayer watch (24 hours of prayer before each convocation) and the "thank you" email after it.
-- Run this once in Supabase: SQL Editor > New query > paste > Run.

-- Records when each person got the thank-you email, so nobody gets it twice.
alter table public.registrations add column if not exists thanked_at timestamptz;

-- Prayer watch sign-ups: one row per person per 30-minute slot.
-- Only the website's server writes here (after checking the slot is real); visitors never touch the table directly.
create table if not exists public.prayer_watch (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event_slug text not null,
  slot_start timestamptz not null,
  name text not null check (char_length(name) between 2 and 40)
);
create unique index if not exists prayer_watch_once on public.prayer_watch (event_slug, slot_start, lower(name));
create index if not exists prayer_watch_event_idx on public.prayer_watch (event_slug, slot_start);
alter table public.prayer_watch enable row level security;

drop policy if exists "prayer_watch: staff read" on public.prayer_watch;
create policy "prayer_watch: staff read" on public.prayer_watch for select to authenticated using (public.is_staff());
drop policy if exists "prayer_watch: staff delete" on public.prayer_watch;
create policy "prayer_watch: staff delete" on public.prayer_watch for delete to authenticated using (public.is_staff());
