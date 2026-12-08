-- The Worship Convocation: require two-step login at the database level. NOT RUN YET: on hold.
-- When TWC is ready:
--   1. Vercel → Settings → Environment Variables → add REQUIRE_TWO_STEP = true → Redeploy.
--   2. Every team member signs in once and sets up their authenticator app (they'll be shown a QR code).
--   3. Then run this file: Supabase Dashboard > SQL Editor > New query > paste > Run.
-- To undo, re-run the staff_role() function from 02_admin.sql.

-- ---------------------------------------------------------------------------
-- Two-step login is required for every staff permission
-- ---------------------------------------------------------------------------
-- staff_role() is used by every staff policy (is_staff / is_admin). It now returns nothing unless this
-- session has passed two-step login (Supabase marks that as aal2 in the login token).
create or replace function public.staff_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles
  where id = auth.uid()
    and coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
$$;

