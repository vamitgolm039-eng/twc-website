-- 07: lets the admin manage the outreach list (Events page) and the outreach goal tracker.
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
alter table public.site_settings drop constraint if exists site_settings_key_check;
alter table public.site_settings
  add constraint site_settings_key_check check (key in ('founder', 'team', 'watch', 'outreach', 'goal'));
