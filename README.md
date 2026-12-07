# Berille Publishers — Website

New website for Berille Publishers ("Discipleship Through Literature"), built by Jace Studio.

The full source was rebuilt from the original Base44 prototype so it can run and be hosted
independently.

## Run it on your computer

1. Install [Node.js](https://nodejs.org) (LTS version).
2. In this folder run:
   ```bash
   npm install
   npm run dev
   ```
3. Open http://localhost:5173

`npm run build` creates the production site in `dist/`.

## Structure
| Folder | What lives there |
|---|---|
| `src/pages/` | One file per page (Home, Bookstore, BookPage, Cart, Reader, Pricing, PrintPrices, Publish, ISBN, Contact, Dashboard, Login, Register…) |
| `src/components/` | Building blocks: `home/`, `layout/`, `pricing/`, `print/`, `publish/`, `reader/`, `store/`, `checkout/`, `isbn/`, and `ui/` (shadcn) |
| `src/lib/` | Brand details (`brand.js`), cart, pricing maths, print rates, reader pagination, auth helpers |
| `src/api/` | Backend client (currently the Base44 SDK) |
| `public/` | Logos and favicon |
| `base44/` | Original Base44 data models (`entities/`) and server functions (`functions/`) — the reference for the new backend |

## Status / next steps
- [x] Full source reconstructed — builds cleanly
- [ ] Swap the Base44 backend for **Supabase** (logins, database, file storage)
- [ ] Move `submitQuoteRequest` / `submitIsbnRequest` to **Cloudflare Pages Functions**
- [ ] Real M-Pesa / card checkout via **Pesapal** (the cart currently simulates payment)
- [ ] Host on **Cloudflare Pages**, connect berillepublishers.com
