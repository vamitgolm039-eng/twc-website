# Launch checklist: The Worship Convocation website

Tick these off before announcing the website. Most take a few minutes.

## 1. Supabase
- [ ] All five SQL files have been run, in order: `schema.sql`, `02_admin.sql`, `03_content.sql`, `04_newsletter.sql`, `05_security.sql`.
- [ ] Later: switch on two-step login for the dashboard (see README), then run `06_two_step.sql`.
- [ ] Two-step login is on for the Vercel, Supabase, GitHub, Brevo and Gmail accounts.
- [ ] Vercel: the secret keys are marked **Sensitive**.
- [ ] **Authentication → Sign In / Providers → Email**: "Allow new users to sign up" is **off**.
- [ ] **Authentication → URL Configuration**: Site URL is the live address; `https://<live address>/auth/callback` is in Redirect URLs.
- [ ] **Authentication → Users**: only TWC team members are listed. Remove any test accounts.
- [ ] Every team member has their own login (Admin → Team access). Nobody shares a password.
- [ ] The free plan pauses a project after a week with no visits. Once the site is live, visitors keep it awake; if it ever pauses, open the Supabase dashboard and click **Restore**.
- [ ] Download your data now and then: Admin → Registrations → Download CSV, and Admin → Newsletter → Download the list.

## 2. Vercel
- [ ] All variables from `.env.example` are set under **Project → Settings → Environment Variables**.
- [ ] `NEXT_PUBLIC_SITE_URL` is the final live address (update it if you add a custom domain, then redeploy).
- [ ] **Settings → Deployment Protection**: make sure the live (production) address is open to the public.
- [ ] Optional: **Settings → Domains → Add** (e.g. `theworshipconvocation.org`). Vercel gives you free HTTPS.

## 3. Email (Brevo)
- [ ] The sender `theworshipconvocation@gmail.com` is verified under **Senders, Domains & Dedicated IPs → Senders**.
- [ ] Send yourself a test from Admin → Newsletter and check it on your phone, and in the spam folder.
- [ ] The free plan sends **300 emails a day**. Upgrade before emailing a list larger than that.
- [ ] When you have your own domain: add it in Brevo, add the DNS records Brevo shows (DKIM, DMARC), and change the sender
      address in Vercel's `CONTACT_EMAIL` to an address on that domain. This keeps newsletters out of spam.

## 4. Content
- [ ] Admin → Events: the next convocation is added (as a draft until details are final), or the site shows "details coming soon".
- [ ] Admin → Site content: founder's story, team heads and photos, when ready.
- [ ] Admin → Gallery: tick up to 8 favourite photos for the Home page.
- [ ] Read the Privacy Policy, Terms and Refund Policy (footer links). They are a good starting point but **have them checked
      by someone with legal knowledge**, especially the "how long we keep it" section of the Privacy Policy.
- [ ] Contact page: replace the map (currently Oyarifa) if you have an office or meeting place. Ask the developer; it's one line.

## 5. Google
- [ ] Add the site to **Google Search Console** (search.google.com/search-console): verify it, then submit
      `https://<live address>/sitemap.xml`.
- [ ] Create or claim a **Google Business Profile** for The Worship Convocation, linking to the website.
- [ ] Put the website link in the bio of Instagram, TikTok, YouTube and Facebook.

## 6. Final test on a phone
- [ ] Register for the next event and receive the confirmation email.
- [ ] Subscribe to the newsletter from the footer.
- [ ] Send a message from the Contact page and see it in Admin → Inbox.
- [ ] Open the Gallery and play a video.

## Later (on hold)
- Online giving, initiatives and paid registration with **Paystack** (Phase 4).
- **Shop** (Phase 5): decide whether orders are delivered, picked up at the convocation, or both.
