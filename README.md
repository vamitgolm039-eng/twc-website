# The Worship Convocation website

Next.js (App Router) + TypeScript + Tailwind CSS, hosted on Netlify, with Supabase, Paystack and Brevo.

## Where content lives (until the admin dashboard in Phase 2)

| What | File |
| --- | --- |
| Contact details, socials, bank/MoMo, vision & mission, team, founder, partners | `src/data/site.ts` |
| Past editions (theme, ministers, venue, videos) | `src/data/editions.ts` |
| Upcoming event (shows on Home countdown + /events) | `src/data/events.ts` |
| Gallery photos & videos | `src/data/gallery.ts` + `public/images/gallery/…` |

Search the project for **TODO** to find everything that still needs your input.

## Run it on your computer

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

## Supabase (one-time)

1. Supabase dashboard → your project → **SQL Editor** → New query.
2. Paste the contents of `supabase/schema.sql` and click **Run**.
3. **Project Settings → API**: copy the Project URL, the `anon` key and the `service_role` key into Netlify (below).

## Netlify (one-time)

1. Netlify → **Add new site → Import an existing project → GitHub** → choose this repository.
2. Build settings are read from `netlify.toml` (build command `npm run build`). Click **Deploy**.
3. **Site configuration → Environment variables → Add a variable**, and add every name from `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`, `PAYSTACK_SECRET_KEY` (test keys for now)
   - `BREVO_API_KEY`
   - `NEXT_PUBLIC_SITE_URL` = your Netlify address, e.g. `https://theworshipconvocation.netlify.app`
   - `CONTACT_EMAIL` = `theworshipconvocation@gmail.com`
4. **Deploys → Trigger deploy → Deploy site** so the new variables are used.

Every push to the `main` branch on GitHub redeploys the site automatically.

## Brevo: so emails don't land in spam

1. Brevo → **Senders, Domains & Dedicated IPs → Senders** → add `theworshipconvocation@gmail.com` and click the verification link Brevo emails you.
2. Brevo → **SMTP & API → API Keys** → generate a key and put it in `BREVO_API_KEY` on Netlify.
3. Note: Gmail addresses can't be authenticated with DKIM/DMARC by Brevo, so some emails may still go to spam.
   **When you have your own domain** (e.g. `theworshipconvocation.org`), add it under **Domains**, add the DNS records Brevo shows you
   (DKIM, DMARC, Brevo code), and change the sender in `src/lib/email.ts` to e.g. `hello@theworshipconvocation.org`.

## Media

Photos were extracted one by one from the 2026 sponsorship proposal and flyers. Videos are the 2026 promo clips, compressed for the web.
In Phase 3, new uploads go to Supabase Storage through the admin dashboard instead of this repository.
