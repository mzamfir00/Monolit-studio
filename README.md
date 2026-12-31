# Burin

Multi-branch luxury engraving storefront (Romanian, RON, card-only payments) and the owner's workshop portal for three Gravograph M20 machines. The full product specification lives in [CLAUDE.md](./CLAUDE.md).

| Section     | Route        | Identity                                                                         |
| ----------- | ------------ | -------------------------------------------------------------------------------- |
| Burin (hub) | `/`          | Cormorant Garamond + Plus Jakarta Sans · ivory, imperial green, brushed brass    |
| Animale     | `/pet`       | Fraunces + Plus Jakarta Sans · warm sand, forest green, terracotta               |
| Bijuterii   | `/jewelry`   | Bodoni Moda + Inter · pure ivory, champagne gold                                 |
| EDC & Bar   | `/vault`     | Space Grotesk + JetBrains Mono · charcoal obsidian, aged copper                  |
| Business    | `/corporate` | Archivo Expanded + IBM Plex Mono · travertine, architectural navy, satin brass   |
| Tablouri    | `/art`       | Forum + Hanken Grotesk · midnight gallery blue, lamplit brass, cream wall labels |

The logo is in `assets/logo` as SVG outlines (symbol, wordmark, and the two together), ready for print, packaging and engraving.

## Stack

Next.js 15 (App Router, TypeScript) · Tailwind CSS 4 · Lucide · Zustand 5 · Prisma 7 on PostgreSQL · Auth.js 5.

## Getting started

```bash
npm install
```

```bash
cp .env.example .env
```

The catalogue lives in PostgreSQL, so point `DATABASE_URL` in `.env` at your database before running the app, then create the schema and load the 44 starter products (three silver pieces start hidden until you set their price from a supplier's quote):

```bash
npm run db:migrate
```

```bash
npm run db:seed
```

## Scripts

| Script                               | Purpose                                                     |
| ------------------------------------ | ----------------------------------------------------------- |
| `npm run dev`                        | Development server on http://localhost:3000                 |
| `npm run build` / `npm start`        | Production build / serve                                    |
| `npm run lint` · `npm run typecheck` | ESLint · TypeScript                                         |
| `npm run db:migrate`                 | Apply Prisma migrations (dev)                               |
| `npm run db:deploy`                  | Apply migrations in production                              |
| `npm run db:seed`                    | Add missing starter products (`-- --reset` overwrites them) |
| `npm run db:studio`                  | Prisma Studio                                               |
| `npm run admin:credentials -- "…"`   | Print the owner password hash and auth secret               |

## Personalization configurator

Every product page (`/[branch]/produs/[slug]`) runs the step-by-step engraving configurator: finish, front / back, typeface, text lines limited by the blank's real engraving area, a vector symbol library, an optional sketch upload and the velvet gift box. The live SVG preview and the RON total update as you type, and configured pieces from every branch go into the persisted Universal Cart.

Sketch uploads (up to 4 MB) are stored privately in PostgreSQL and can only be downloaded from the workshop portal.

## Checkout and payments

`/checkout` collects contact, billing (persoană fizică or juridică with CUI and Reg. Com.) and shipping details, re-prices the cart on the server and takes payment by card only.

- **Without Stripe keys** (`npm run dev`), use **Simulează plata (dezvoltare)**: the order is saved as `PAID_NEW`, each piece is assigned to its M20 machine and you land on `/comanda/[orderNumber]`, where another button walks the order through the workshop stages. Under `npm start`, set `PAYMENT_SIMULATION=true` to get the same button.
- **With Stripe**, set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in `.env`, then forward webhooks locally:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Checkout and order pages need PostgreSQL (`npm run db:migrate` and `npm run db:seed` first).

Checkout also offers:

- **Two delivery methods**: courier to the door (25 RON) or a Sameday easybox (18 RON), both free from 500 RON. The easybox picker searches lockers by county and locality; the server confirms the chosen locker with the courier and ships to its address.
- **Atelier accessories** offered in the cart (titanium split ring next to pet tags, metal care kit, magnetic gift box). They are priced on the server like everything else and, not being personalised, stay returnable for 14 days.
- **Verifică CUI** for companies: fills the company name, Reg. Com. and registered address from ANAF's public register.
- The mandatory confirmation that personalised pieces are exempt from the right of withdrawal (art. 16 lit. c, O.U.G. 34/2014).

## After payment: invoices, e-mails, AWB

Every paid order (Stripe webhook, success page or payment simulation) gets, right after the response:

1. **A fiscal invoice** through `src/lib/invoicing` — SmartBill Cloud when `SMARTBILL_*` is set, otherwise a test PDF marked "fără valoare fiscală". The PDF is downloadable from the admin, from **Comenzile mele** and from the tracking link (`/api/factura/[număr]?cheie=…`).
2. **The confirmation e-mail** (receipt, every engraving, symbol, invoice link), then _Piesa ta a intrat în atelier_ when the order reaches its M20, _a plecat din atelier_ with the AWB, and _Cum se simte noua piesă …?_ about nine days after shipping. Templates are React Email components in `src/emails/`; without Resend they are written to the server log, and the admin can preview each one.
3. **The AWB**, from the packaging station in the admin: **Generează AWB** creates it through `src/lib/courier` (Sameday when `SAMEDAY_*` is set, test AWBs otherwise), **Imprimă eticheta AWB** prints the 100 × 150 mm label, and **Predat curierului** marks the order shipped. An AWB from another courier can still be typed in by hand.

Each of these runs once per order, whatever path confirms the payment. A daily job (`/api/cron/zilnic`, scheduled in `vercel.json`, protected by `CRON_SECRET`) sends the due review requests and catches up any invoice or confirmation that did not go out. Test orders (payment simulation) never produce fiscal invoices or real AWBs. The reverse also holds: once `STRIPE_SECRET_KEY` is a live key, paying customers never get test documents. Without SmartBill the order waits for its invoice, without Sameday the easybox option is hidden and AWBs are typed in by hand, and without Resend e-mails are not marked as sent.

Every external service has a mock mode, so staging works with no keys at all: `INVOICING_MOCK_MODE`, `ANAF_MOCK_MODE`, `COURIER_MOCK_MODE` (see `.env.example`). The SmartBill, Sameday and ANAF adapters follow each provider's published API but could not be exercised from the development container; try them with real credentials (Sameday has a demo environment) before relying on them.

## Customer accounts

Customers can create an account at `/autentificare` (or tick "Vreau să creez un cont…" at checkout). `/contul-meu` lists their paid orders with the engraving of every piece and the workshop stage, and stores their default delivery address, which prefills checkout. Ordering without an account still works.

Password reset links are e-mailed through [Resend](https://resend.com): set `RESEND_API_KEY` and `EMAIL_FROM` (an address on a domain verified in Resend). Under `npm run dev` without them, the reset link is shown on screen instead.

## Workshop portal (`/admin`)

Owner-only. Create the credentials once and paste the two printed lines, plus your e-mail, into `.env`:

```bash
npm run admin:credentials -- "o parolă de cel puțin 12 caractere"
```

```dotenv
ADMIN_EMAIL="atelier@exemplu.ro"
```

Then sign in at `/admin/login`.

- **Panou** — revenue per atelier, the load on each M20 by workshop stage, urgent orders and blanks running low.
- **Producție M20** — the queue as a board, one column per stage, filterable by machine and stage. Each piece shows its text in the chosen font, can be moved to another M20, and has **Descarcă SVG (mm) · Față / Verso**: a Gravostyle-ready file whose `width`/`height` are the blank's engraving area in millimetres, with a cyan guide outline of the blank, the vector symbol and the centred text. Pictures from Tablouri have one file per plate, numbered as they sit on the board, plus the title plate. **Fișă tehnică de atelier** opens the printable job sheet.
- **Comenzi** — search, PF/PJ billing and shipping details (easybox included), accessories, the status history, the AWB tools, the invoice (download or retry) and the four customer e-mails with their send times, a preview and a manual send.
- **Clienți** — registered customer accounts with their number of paid orders, lifetime spend and sign-up date.
- **Produse** — add, edit, duplicate, hide or delete products: prices, stock (also editable inline in the list), finishes, volume tiers and the M20 parameters (blank SKU, material, engraving area and depth, machine, diamond or rotary, tool). Changes appear in the shop immediately. Products that were already ordered can only be hidden.

## Deploy to Vercel

The repository deploys to [Vercel](https://vercel.com) with a [Neon](https://neon.tech) PostgreSQL database. Every push to the production branch redeploys; each build applies new database migrations, then loads the 44 starter products into an empty database or applies the newest catalogue batch, once, to a live one. Products you edited or deleted stay that way.

1. In Vercel, **Add New → Project** and import this GitHub repository. Keep the detected settings (`vercel.json` sets the build command and the Frankfurt region) and deploy. The first build skips the database steps because none is connected yet.
2. In the project, open **Storage → Create Database → Neon**, choose the **Frankfurt (eu-central-1)** region and connect it to the project. This adds `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.
3. In **Settings → Environment Variables**, add `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` and `AUTH_SECRET` (from `npm run admin:credentials`) and a random `CRON_SECRET`. Until Stripe is set up, also add `PAYMENT_SIMULATION` = `true` to test orders without real payments. Add the `COMPANY_*` identity before going public: the footer, legal pages, invoices and e-mails show "de completat" markers until then.
4. **Deployments → ⋯ → Redeploy**. The site is then live at the project's `.vercel.app` address, and the workshop portal at `/admin`.

Canonical URLs, the sitemap and share images use the Vercel production domain automatically. When you add your own domain, set `NEXT_PUBLIC_SITE_URL` (for example `https://maison-gravure.ro`) and redeploy, then submit `https://<domain>/sitemap.xml` in Google Search Console.

Before taking real orders, remove `PAYMENT_SIMULATION` and add `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`, with a Stripe webhook pointing at `https://<domain>/api/stripe/webhook` (events `checkout.session.completed` and `checkout.session.expired`). Then add `RESEND_API_KEY` + `EMAIL_FROM`, `SMARTBILL_*` and `SAMEDAY_*` so e-mails, invoices and AWBs become real. The legal pages (`/termeni-si-conditii`, `/politica-retur`, `/politica-confidentialitate`) are drafts built from the shop's actual rules: have them reviewed by a lawyer.

## How the theme system works

Each atelier is a set of `--b-*` CSS variables under `[data-branch="…"]` in `src/app/globals.css`. Tailwind utilities such as `bg-bg`, `text-ink`, `bg-accent`, `font-display` and `rounded-branch` read those variables, so any element re-themes itself by setting `data-branch`. The page shell sets it for the whole page; product cards, cart badges and the umbrella's atelier preview set it on themselves to keep their own identity inside another atelier's page.
