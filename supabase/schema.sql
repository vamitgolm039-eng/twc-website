-- The Worship Convocation: database setup (Phase 0/1)
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Row Level Security is ON for every table. The public website writes only through
-- server routes using the service role key, so anonymous browsers get NO direct access.
-- Admin/Editor policies are added in Phase 2.

create extension if not exists citext;

-- Event registrations
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event_slug text not null,
  name text not null,
  email citext not null,
  phone text not null,
  church text,
  source text,
  newsletter_consent boolean not null default false,
  status text not null default 'confirmed' check (status in ('pending_payment','confirmed','cancelled')),
  unique (event_slug, email)
);
create index if not exists registrations_event_idx on public.registrations (event_slug, created_at desc);

-- Newsletter subscribers
create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email citext not null unique,
  name text,
  source text,
  unsubscribed_at timestamptz
);

-- Admin inbox: contact messages now; feedback and volunteer sign-ups in Phase 3
create table if not exists public.inbox (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('contact','feedback','volunteer')),
  name text not null,
  email citext not null,
  phone text,
  subject text,
  message text,
  data jsonb,
  read boolean not null default false
);
create index if not exists inbox_kind_idx on public.inbox (kind, created_at desc);

alter table public.registrations enable row level security;
alter table public.subscribers enable row level security;
alter table public.inbox enable row level security;
-- No policies yet = no access for anon/authenticated users. Server routes use the service role.
