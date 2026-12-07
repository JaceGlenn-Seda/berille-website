# Going live on Cloudflare (berillepublishers.com)

## 1. Back up the old WordPress site first
The old site still runs on Hostinger until the domain is switched.
wp-admin → All-in-One WP Migration → Export → File → download the .wpress file and keep it safe.
Then change the WordPress password (Users → Profile).

## 2. DNS in Cloudflare (before Karl saves the nameservers)
Cloudflare → berillepublishers.com → DNS → Records must include:

| Type | Name | Content | Proxy |
|---|---|---|---|
| MX | @ | smtp.google.com (priority 1) | DNS only |
| TXT | @ | google-site-verification=cpkolVNyL7_Z-CDGVFmAypWuARH51eoOBnTzjNos-bI | DNS only |
| CNAME | @ | berillepublishers.com.cdn.hstgr.net | DNS only |
| CNAME | www | www.berillepublishers.com.cdn.hstgr.net | DNS only |

The MX record keeps the @berillepublishers.com Google email working. The two CNAMEs keep the old
site up until step 4. Then tell Karl to save the nameserver change.

## 3. Cloudflare Worker (project berille-website)
Settings live in `wrangler.jsonc` and `.env.production`, so every push to main redeploys automatically.
Only secret to add: Worker → Settings → Variables and secrets → `RESEND_API_KEY` (type Secret), plus `MAIL_FROM` once the domain is verified in Resend.

## 3b. Older Pages notes (not used)
Workers & Pages → Create → Pages → Connect to Git → `berille-website`
- Framework preset: **Vite** · Build command: `npm run build` · Output directory: `dist`
- Variables and secrets (Production):
  - `VITE_SUPABASE_URL` = https://ydiyofxvzdlfjowwqbbk.supabase.co
  - `VITE_SUPABASE_ANON_KEY` = the publishable key
  - `RESEND_API_KEY` = (secret) from resend.com
  - `MAIL_FROM` = `Berille Publishers <hello@berillepublishers.com>` (after the domain is verified in Resend)
  - `OFFICE_EMAIL` = where form emails go (default berillepublisherslimited@gmail.com)
- Save and Deploy → test on `berille-website.pages.dev`

## 4. Switch the domain
Pages project → Custom domains → add `berillepublishers.com` and `www.berillepublishers.com`.
Cloudflare replaces the two Hostinger CNAMEs. The MX record is untouched, so email keeps working.

## 5. After the switch
- Supabase → Authentication → URL Configuration: Site URL `https://berillepublishers.com`,
  redirect URLs `https://berillepublishers.com/**` and `https://*.pages.dev/**`
- Resend → Domains → add berillepublishers.com → click "Auto configure" with Cloudflare (or copy its records).
  Its records live on the `send.` subdomain and don't touch the Google MX.
