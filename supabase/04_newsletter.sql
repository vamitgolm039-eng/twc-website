-- The Worship Convocation: Phase 6 (newsletter emails)
-- Run this AFTER 03_content.sql: Supabase Dashboard > SQL Editor > New query > paste > Run.
-- It is safe to run more than once.

-- A private, per-subscriber code for the one-click unsubscribe link in every email.
alter table public.subscribers add column if not exists unsubscribe_token uuid not null default gen_random_uuid();
create unique index if not exists subscribers_unsubscribe_token_idx on public.subscribers (unsubscribe_token);

-- Every newsletter written in the dashboard: drafts and sent emails.
create table if not exists public.newsletters (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  subject text not null check (char_length(subject) <= 150),
  preheader text check (preheader is null or char_length(preheader) <= 150),
  body text not null check (char_length(body) <= 20000),
  button_label text,
  button_url text,
  status text not null default 'draft' check (status in ('draft', 'sending', 'sent', 'failed')),
  created_by uuid references auth.users (id) on delete set null,
  sent_at timestamptz,
  sent_by_name text,
  recipients int,
  error text
);
drop trigger if exists newsletters_touch on public.newsletters;
create trigger newsletters_touch before update on public.newsletters for each row execute function public.touch_updated_at();
alter table public.newsletters enable row level security;

drop policy if exists "newsletters: staff read" on public.newsletters;
create policy "newsletters: staff read" on public.newsletters for select to authenticated using (public.is_staff());
drop policy if exists "newsletters: staff insert" on public.newsletters;
create policy "newsletters: staff insert" on public.newsletters for insert to authenticated with check (public.is_staff());
drop policy if exists "newsletters: staff update" on public.newsletters;
create policy "newsletters: staff update" on public.newsletters for update to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "newsletters: admin delete" on public.newsletters;
create policy "newsletters: admin delete" on public.newsletters for delete to authenticated using (public.is_admin());
-- Sending to all subscribers is checked on the server (admins only) and uses the service role.
