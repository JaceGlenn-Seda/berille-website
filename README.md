# Berille Publishers — Website

New website for Berille Publishers ("Discipleship Through Literature"), built by Jace Studio.

Rebuilt from the original Base44 prototype as a standalone app:
- **Frontend:** React + Vite + Tailwind (from the Base44 code)
- **Logins, database, file storage:** Supabase (free tier)
- **Payments & emails:** Cloudflare Pages Functions (Pesapal / M-Pesa)
- **Hosting:** Cloudflare Pages

## Structure
- `base44/entities/` — original Base44 data models (reference for the Supabase schema)
- `supabase/` — database setup (SQL)
- `src/` — the website
- `functions/` — server code (payments, emails)
