-- The Worship Convocation: security (two-step login, form limits, activity log)
-- Run this AFTER 04_newsletter.sql: Supabase Dashboard > SQL Editor > New query > paste > Run.
-- It is safe to run more than once.
--
-- IMPORTANT: deploy the website update first, then run this file. After it runs, the database only
-- lets staff in once they have entered their two-step code, even if someone used their password elsewhere.

-- ---------------------------------------------------------------------------
-- 1. Two-step login is required for every staff permission
-- ---------------------------------------------------------------------------
-- staff_role() is used by every staff policy (is_staff / is_admin). It now returns nothing unless this
-- session has passed two-step login (Supabase marks that as aal2 in the login token).
create or replace function public.staff_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles
  where id = auth.uid()
    and coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
$$;

-- ---------------------------------------------------------------------------
-- 2. Form limits (stops people flooding the forms, the inbox or the email allowance)
-- ---------------------------------------------------------------------------
create table if not exists public.rate_limits (
  id bigint generated always as identity primary key,
  key text not null,             -- e.g. "contact:ip:<fingerprint>" (never a real IP or email)
  created_at timestamptz not null default now()
);
create index if not exists rate_limits_key_idx on public.rate_limits (key, created_at);
create index if not exists rate_limits_created_idx on public.rate_limits (created_at);
alter table public.rate_limits enable row level security;
-- No policies: only the website's server (service role) uses it, through the function below.

create or replace function public.rate_limit_hit(p_key text, p_max int, p_window int) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  n int;
begin
  delete from public.rate_limits where created_at < now() - interval '1 day';
  select count(*) into n from public.rate_limits
    where key = p_key and created_at > now() - make_interval(secs => p_window);
  if n >= p_max then
    return false;
  end if;
  insert into public.rate_limits (key) values (p_key);
  return true;
end $$;
revoke all on function public.rate_limit_hit(text, int, int) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, int, int) to service_role;

-- ---------------------------------------------------------------------------
-- 3. Activity log: who changed what, and when. Only admins can read it; nobody can edit or delete it.
-- ---------------------------------------------------------------------------
create table if not exists public.activity_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor_id uuid,
  actor_name text,
  action text not null,       -- "created", "updated", "deleted", "signed in", "downloaded"…
  area text not null,         -- "Events", "Gallery", "Team access"…
  target text,                -- what was changed, e.g. the event title
  details text                -- which fields changed
);
create index if not exists activity_log_created_idx on public.activity_log (created_at desc);
alter table public.activity_log enable row level security;

drop policy if exists "activity: admin read" on public.activity_log;
create policy "activity: admin read" on public.activity_log for select to authenticated using (public.is_admin());

-- Records changes made by signed-in staff. Website visitors (registrations, messages…) are not logged.
-- Trigger arguments: 1) the area name shown in the log, 2) optional: a single field whose changes alone aren't worth logging.
create or replace function public.log_activity() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  who text;
  rec jsonb;
  old_j jsonb;
  new_j jsonb;
  changed text;
  verb text;
begin
  if uid is null then
    return null;
  end if;
  select coalesce(nullif(full_name, ''), email) into who from public.profiles where id = uid;

  if tg_op = 'DELETE' then
    rec := to_jsonb(old);
    verb := 'deleted';
  elsif tg_op = 'INSERT' then
    rec := to_jsonb(new);
    verb := 'created';
  else
    old_j := to_jsonb(old) - 'updated_at';
    new_j := to_jsonb(new) - 'updated_at';
    rec := new_j;
    select string_agg(
             case when t.k in ('status', 'published', 'featured', 'role', 'registration_open')
                  then t.k || ': ' || coalesce(new_j ->> t.k, 'empty')
                  else t.k end,
             ', ' order by t.k)
      into changed
      from jsonb_object_keys(new_j) as t(k)
      where new_j -> t.k is distinct from old_j -> t.k;
    if changed is null then
      return null;
    end if;
    if tg_nargs > 1 and changed = tg_argv[1] then
      return null;
    end if;
    verb := 'updated';
  end if;

  insert into public.activity_log (actor_id, actor_name, action, area, target, details)
  values (
    uid, who, verb, tg_argv[0],
    left(coalesce(rec ->> 'title', rec ->> 'subject', rec ->> 'theme', rec ->> 'name', rec ->> 'full_name',
                  rec ->> 'message', rec ->> 'alt', rec ->> 'key', rec ->> 'email', rec ->> 'year', rec ->> 'id'), 140),
    changed
  );
  return null;
end $$;
revoke all on function public.log_activity() from public, anon, authenticated;

do $$
declare
  t record;
begin
  for t in
    select * from (values
      ('events', 'Events', null),
      ('editions', 'Editions', null),
      ('announcements', 'Announcements', null),
      ('site_settings', 'Site content', null),
      ('gallery_items', 'Gallery', null),
      ('testimonies', 'Testimonies', null),
      ('inbox', 'Inbox', 'read'),
      ('registrations', 'Registrations', null),
      ('newsletters', 'Newsletter', null)
    ) as v(tbl, area, ignore_field)
  loop
    execute format('drop trigger if exists %I on public.%I', t.tbl || '_activity', t.tbl);
    if t.ignore_field is null then
      execute format('create trigger %I after insert or update or delete on public.%I for each row execute function public.log_activity(%L)',
                     t.tbl || '_activity', t.tbl, t.area);
    else
      execute format('create trigger %I after insert or update or delete on public.%I for each row execute function public.log_activity(%L, %L)',
                     t.tbl || '_activity', t.tbl, t.area, t.ignore_field);
    end if;
  end loop;
end $$;
