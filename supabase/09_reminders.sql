-- 09: Reminder emails before each convocation.
-- Run this once in Supabase: SQL Editor > New query > paste > Run.
-- It only adds two columns that record when each person was reminded, so nobody gets the same reminder twice.

alter table public.registrations add column if not exists reminded_week_at timestamptz;
alter table public.registrations add column if not exists reminded_day_at timestamptz;
