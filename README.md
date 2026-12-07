# Berille Publishers — Website

New website for Berille Publishers ("Discipleship Through Literature"), built by Jace Studio.

The full source was rebuilt from the original Base44 prototype so it can run and be hosted
independently.

## Run it on your computer

1. Install [Node.js](https://nodejs.org) (LTS version).
2. Create `.env.local` from `.env.example` (see **SUPABASE_SETUP.md**).
3. In this folder run:
   ```bash
   npm install
   npm run dev
   ```
4. Open http://localhost:5173

`npm run build` creates the production site in `dist/`.

## Structure
| Folder | What lives there |
|---|---|
| `src/pages/` | One file per page (Home, Bookstore, BookPage, Cart, Reader, Pricing, PrintPrices, Publish, ISBN, Contact, Dashboard, Login, Register…) |
| `src/components/` | Building blocks: `home/`, `layout/`, `pricing/`, `print/`, `publish/`, `reader/`, `store/`, `checkout/`, `isbn/`, and `ui/` (shadcn) |
| `src/lib/` | Brand details (`brand.js`), cart, pricing maths, print rates, reader pagination, auth helpers |
| `src/api/` | Backend client (currently the Base44 SDK) |
| `public/` | Logos and favicon |
| `supabase/` | `schema.sql` (tables + security rules) and `seed.sql` (books, print rates) |
| `data/base44-export/` | Book and PrintRate CSVs exported from Base44 (`scripts/make-seed.py` turns them into seed.sql) |
| `base44/` | Original Base44 data models (`entities/`) and server functions (`functions/`) — the reference for the new backend |

## Status / next steps
- [x] Full source reconstructed — builds cleanly
- [x] Base44 backend replaced by **Supabase** (`src/api/base44Client.js` is now a Supabase adapter) — see **SUPABASE_SETUP.md**
- [x] Books + print rates exported from Base44 → `supabase/seed.sql`
- [ ] Move `submitQuoteRequest` / `submitIsbnRequest` to **Cloudflare Pages Functions**
- [ ] Real M-Pesa / card checkout via **Pesapal** (the cart currently simulates payment)
- [ ] Host on **Cloudflare Pages**, connect berillepublishers.com
