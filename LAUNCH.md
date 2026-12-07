# Berille launch checklist

Live test site: https://berille-website.jaceglen105.workers.dev
Cloudflare account: 1e70f34d06070894bf5b0903da20ca23 · Supabase project: ydiyofxvzdlfjowwqbbk

## Done
- [x] Site rebuilt off Base44, hosted as a Cloudflare Worker (`wrangler.jsonc`, deploys on every push to main)
- [x] Supabase database: books, print rates, security rules (`supabase/schema.sql`, `supabase/seed.sql`)
- [x] Print rates checked against the office poster (Bond 100gsm still "price on request")
- [x] Cloudflare DNS ready: Google MX + TXT copied; old-site A/AAAA/www records set to DNS only
- [x] Old WordPress site backed up (.wpress, in Google Drive)
- [x] Resend API key saved as a Secret in the Worker (`RESEND_API_KEY`)
- [x] Karl asked to turn DNSSEC off and save nameservers nicolas/opal.ns.cloudflare.com

## Now, while waiting for Karl
- [ ] Change the WordPress admin password
- [ ] Google login: Google Cloud project "Berille Website" → consent screen (External, no logo) →
      Web client with redirect URI `https://ydiyofxvzdlfjowwqbbk.supabase.co/auth/v1/callback` →
      Publish app → paste Client ID + secret in Supabase → Auth → Providers → Google
- [ ] Then set `VITE_GOOGLE_LOGIN=true` in `.env.production` (Claude) so the button shows

## When Cloudflare says "Active"
- [ ] Worker → Settings → Domains & Routes → add custom domains `berillepublishers.com` and `www.berillepublishers.com`
      (delete the old Hostinger A/AAAA/www records first if Cloudflare asks)
- [ ] Resend → Domains → add berillepublishers.com → auto-configure with Cloudflare → Verify
- [ ] Worker variable `MAIL_FROM` = `Berille Publishers <hello@berillepublishers.com>`
- [ ] Supabase → Auth → URL Configuration: Site URL `https://berillepublishers.com`; redirect URLs
      `https://berillepublishers.com/**`, `https://www.berillepublishers.com/**`,
      `https://berille-website.jaceglen105.workers.dev/**`, `http://localhost:5173/**`
- [ ] Supabase → Auth → Emails → SMTP: Resend (host smtp.resend.com, port 465, user `resend`,
      password = a Resend API key, sender hello@berillepublishers.com) so sign-up codes reach everyone
- [ ] Supabase → Auth → Email templates → Confirm signup must include `{{ .Token }}`
- [ ] Google Cloud client: add `https://www.berillepublishers.com` to JavaScript origins
- [ ] Sign up on the live site, then in SQL: `update public.profiles set role = 'admin' where email = 'jaceglen105@gmail.com';`
- [ ] Test: quote form, ISBN form (office + customer emails arrive), login, bookstore, reader

## Then: invoice payment 2 (USD 150, "when Phase 1 is live")

## After launch (Phase 1 leftovers and Phase 2)
- [ ] Merchandise store (Warren: images + prices)
- [ ] Pesapal M-Pesa/card checkout (Warren: open Pesapal account in Berille's name)
- [ ] Remove made-up ratings, sample reviews and testimonials
- [ ] Replace demo books with real ones from Warren; delete the 9 fake drafts
- [ ] Download hero/section images from media.base44.com into /public
- [ ] Confirm sticker/banner units (per piece or per m²) and Bond 100gsm price
- [ ] Launch posters and videos
