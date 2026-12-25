# The Worship Convocation website

Before launch, work through [docs/LAUNCH-CHECKLIST.md](docs/LAUNCH-CHECKLIST.md).

Next.js (App Router) + TypeScript + Tailwind CSS, hosted on Vercel, with Supabase, Paystack and Brevo.

## Where content lives

Most content is edited in the **admin dashboard** at `/admin` (sign in with a team account):

| What | Where |
| --- | --- |
| Next/upcoming events (Home countdown, /events, registration) | Admin → **Events** |
| Who registered, CSV download | Admin → **Registrations** |
| Past editions: ministers + photos, highlights, YouTube, flyer | Admin → **Editions** |
| Gold banner at the top of every page | Admin → **Announcements** |
| Founder's story, team heads + photos, featured video on Home | Admin → **Site content** |
| Gallery photos + YouTube clips, which photos show on Home | Admin → **Gallery** |
| Testimonies: written, audio and video (approve before they appear), WhatsApp screenshots (admins only) | Admin → **Testimonies** |
| Contact messages, partnership enquiries, volunteers, feedback | Admin → **Inbox** |
| Newsletter emails to subscribers (admins send) | Admin → **Newsletter** |
| Who can sign in (Admin / Editor) | Admin → **Team access** (admins only) |

Still in code (rarely changes): contact details, socials, bank/MoMo, vision & mission and partners in `src/data/site.ts`;
`src/data/editions.ts` and `src/data/gallery.ts` hold the starter editions and gallery that are copied into the database the
first time someone opens Admin → Editions / Gallery.

### Roles

- **Admin**: everything, including Team access, deleting events/editions, and cancelling or deleting registrations.
- **Editor**: events, editions, announcements and site content; can view and download registrations.

Permissions are enforced in the database (Row Level Security), not just hidden in the dashboard.

## Run it on your computer

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

## Supabase (one-time)

1. Supabase dashboard → your project → **SQL Editor** → New query.
2. Paste the contents of `supabase/schema.sql` and click **Run**.
3. **Authentication → Users → Add user → Create new user**: email `theworshipconvocation@gmail.com`, a strong password,
   tick **Auto Confirm User**. (This is the first admin. To use a different email, change it at the bottom of `02_admin.sql`.)
4. **SQL Editor** → New query → paste `supabase/02_admin.sql` → **Run**. This creates the admin tables, the `media` storage
   bucket, the security rules, and makes the user from step 3 an admin.
5. **Authentication → URL Configuration**: set **Site URL** to your live address (e.g. your `….vercel.app` address) and add
   `https://YOUR-SITE.netlify.app/auth/callback` (and `http://localhost:3000/auth/callback`) under **Redirect URLs**,
   so password-reset links work.
6. **Project Settings → API**: copy the Project URL, the `anon` key and the `service_role` key into Vercel (below).

7. **SQL Editor** → paste `supabase/03_content.sql` → **Run** (gallery, testimonies, inbox).
   Then the same for `supabase/04_newsletter.sql` (newsletter emails and unsubscribe links),
   and `supabase/05_security.sql` (form limits, activity log).

   **Two-step login (built, switched off for now):** to switch it on, add `REQUIRE_TWO_STEP=true` in Vercel and redeploy;
   everyone sets up an authenticator app at their next sign-in; then run `supabase/06_two_step.sql`. Once on, every team member signs in with their password and a 6-digit code from an authenticator app
   (Google or Microsoft Authenticator); they scan a QR code the first time. If someone loses their phone, an admin
   clicks **Reset two-step** under Team access. If the only admin loses theirs: Supabase → Authentication → Users →
   open the user → remove the MFA factor.
8. **Authentication → Sign In / Providers → Email**: turn off **Allow new users to sign up**. Team members are added from
   Admin → Team access instead, so nobody else can create an account.

All SQL files are safe to run again.

## Vercel (one-time)

1. Vercel → **Add New… → Project** → import this GitHub repository. Vercel detects Next.js automatically. Click **Deploy**.
2. **Project → Settings → Environment Variables**: add every name from `.env.example` (tick Production and Preview):
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`, `PAYSTACK_SECRET_KEY` (only when online giving is switched on)
   - `BREVO_API_KEY`
   - `NEXT_PUBLIC_SITE_URL` = the live address, e.g. `https://your-project.vercel.app` (no slash at the end). Emails, unsubscribe
     links, password-reset links and the sitemap all use it.
   - `CONTACT_EMAIL` = `theworshipconvocation@gmail.com`
3. **Deployments** → the latest one → **⋯ → Redeploy**, so the new variables are used.

Every push to the `main` branch on GitHub redeploys the site automatically. (`netlify.toml` is only used if the site is ever moved to Netlify.)

## Brevo: so emails don't land in spam

1. Brevo → **Senders, Domains & Dedicated IPs → Senders** → add `theworshipconvocation@gmail.com` and click the verification link Brevo emails you.
2. Brevo → **SMTP & API → API Keys** → generate a key and put it in `BREVO_API_KEY` on Vercel.
3. Note: Gmail addresses can't be authenticated with DKIM/DMARC by Brevo, so some emails may still go to spam.
   **When you have your own domain** (e.g. `theworshipconvocation.org`), add it under **Domains**, add the DNS records Brevo shows you
   (DKIM, DMARC, Brevo code), and change the sender in `src/lib/email.ts` to e.g. `hello@theworshipconvocation.org`.

## Media

Photos were extracted one by one from the 2026 sponsorship proposal and flyers. Videos are the 2026 promo clips, compressed for the web.
Images uploaded in the admin dashboard (flyers, minister and team photos) go to Supabase Storage (bucket `media`), not this repository.
