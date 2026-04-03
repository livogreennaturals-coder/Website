# Livogreen — Health Food Brand E-Commerce Website

## Project Overview

A complete, modern e-commerce website for **Livogreen** — an Indian health food brand
specializing in Moringa powders, healthy snacks, seeds, and dehydrated fruit snacks.

Built as a pnpm monorepo with two main services:
- **Frontend** (`artifacts/livogreen`) — React + Vite website
- **Backend** (`artifacts/api-server`) — Express API server (order management + email)

---

## Complete File Structure Map

```text
workspace/
│
├── artifacts/
│   │
│   ├── livogreen/                         ← Frontend Website (React + Vite)
│   │   ├── index.html                     ← HTML entry point
│   │   ├── vite.config.ts                 ← Vite build config (@assets alias, BASE_URL)
│   │   ├── package.json                   ← Frontend dependencies
│   │   │
│   │   └── src/
│   │       ├── main.tsx                   ← App entry point (mounts React into index.html)
│   │       ├── App.tsx                    ← Root component: URL router + global providers
│   │       ├── index.css                  ← Global styles (Tailwind + brand colors)
│   │       │
│   │       ├── pages/                     ← One file per page/route
│   │       │   ├── HomePage.tsx           ← Main landing page (hero + sections)
│   │       │   ├── ProductsPage.tsx       ← All products with category filter & search
│   │       │   ├── ProductDetailPage.tsx  ← Single product detail with reviews
│   │       │   ├── CheckoutPage.tsx       ← 3-step checkout (shipping, payment, review)
│   │       │   ├── ContactPage.tsx        ← Contact form + store info
│   │       │   └── not-found.tsx          ← 404 error page
│   │       │
│   │       ├── components/
│   │       │   ├── layout/
│   │       │   │   ├── Navbar.tsx         ← Sticky header with logo, nav links, cart icon
│   │       │   │   └── Footer.tsx         ← 4-column footer (brand, links, categories, contact)
│   │       │   │
│   │       │   ├── home/
│   │       │   │   └── HeroSlider.tsx     ← Auto-playing image carousel (5 slides)
│   │       │   │
│   │       │   ├── shop/
│   │       │   │   ├── ProductCard.tsx    ← Product card with price, rating, Add/Buy buttons
│   │       │   │   └── CartDrawer.tsx     ← Sliding cart panel (right side)
│   │       │   │
│   │       │   └── ui/                    ← shadcn/ui components (Button, Input, Dialog, etc.)
│   │       │
│   │       ├── context/
│   │       │   └── CartContext.tsx        ← Global shopping cart state (localStorage persisted)
│   │       │
│   │       ├── data/
│   │       │   └── products.ts            ← ALL product data (20 products, prices, images, sizes)
│   │       │
│   │       ├── hooks/
│   │       │   ├── use-toast.ts           ← Toast notification system
│   │       │   └── use-mobile.tsx         ← Mobile screen detection hook
│   │       │
│   │       └── lib/
│   │           └── utils.ts               ← cn() helper for combining Tailwind classes
│   │
│   └── api-server/                        ← Backend API Server (Express)
│       ├── package.json                   ← Backend dependencies (includes nodemailer)
│       ├── build.mjs                      ← esbuild production bundler config
│       │
│       └── src/
│           ├── index.ts                   ← Server entry point (reads PORT, starts Express)
│           ├── app.ts                     ← Express app setup (CORS, JSON parsing, routes)
│           │
│           ├── routes/
│           │   ├── index.ts               ← Registers all route modules
│           │   ├── health.ts              ← GET /api/health (health check)
│           │   └── orders.ts              ← POST /api/orders (place order + send email)
│           │                                 GET  /api/orders (list all saved orders)
│           │
│           └── lib/
│               ├── logger.ts              ← Pino structured logger setup
│               ├── emailService.ts        ← Nodemailer: sends order email to store owner
│               └── orderStore.ts          ← Saves orders to data/orders.json file
│
├── lib/                                   ← Shared libraries
│   ├── api-spec/                          ← OpenAPI spec + Orval codegen config
│   ├── api-client-react/                  ← Generated React Query hooks + fetch client
│   ├── api-zod/                           ← Generated Zod schemas from OpenAPI
│   └── db/                               ← Drizzle ORM schema + PostgreSQL connection
│
├── attached_assets/                       ← All product and hero images (PNG files)
│   ├── hero-moringa.png                   ← Hero slide 1
│   ├── hero-seeds.png                     ← Hero slide 2
│   ├── hero-chips.png                     ← Hero slide 3
│   ├── hero-kurkure.png                   ← Hero slide 4
│   ├── hero-lifestyle.png                 ← Hero slide 5
│   ├── product-moringa.png
│   ├── product-makhana.png
│   ├── product-choco-bar.png
│   ├── dehy-dragon-fruit.png              ← Dehydrated Fruit Snacks (AI generated)
│   ├── dehy-mango.png
│   ├── dehy-kiwi.png
│   ├── dehy-pineapple.png
│   └── dehy-apple-cinnamon.png
│
├── scripts/                               ← Utility scripts
├── pnpm-workspace.yaml                    ← pnpm workspace config
├── tsconfig.base.json                     ← Shared TypeScript config
└── replit.md                              ← This file (project documentation)
```

---

## Product Categories (20 products total)

| Category | Count | Key Products |
|---|---|---|
| Moringa Powders | 5 | Moringa Powder, Flavored Moringa, Protein Blend |
| Healthy Snacks | 4 | Moringa Chips, Moringa Kurkure, Makhana |
| Other Supplements | 3 | Ashwagandha, Giloy, Triphala |
| Seeds | 3 | Mixed Seeds, Flax Seeds, Chia Seeds |
| Healthy Treats | 2 | Moringa Chocolate Bar, Moringa Energy Balls |
| Dehydrated Fruit Snacks | 5 | Dragon Fruit, Mango, Kiwi, Pineapple, Apple Cinnamon |

All product data is in: `artifacts/livogreen/src/data/products.ts`

---

## Backend API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/health` | Health check — returns 200 OK |
| `POST` | `/api/orders` | Place an order → saves to JSON + sends email |
| `GET` | `/api/orders` | List all saved orders |

Orders are stored in: `artifacts/api-server/data/orders.json`

---

## Email Notification Setup

When a customer places an order, the backend automatically sends a full order summary
email to **bharatsingh.1232365@gmail.com** using Nodemailer + Gmail SMTP.

Required secrets (set in Replit Secrets):
- `EMAIL_USER` — The Gmail address that sends the emails (e.g. livogreen@gmail.com)
- `EMAIL_PASS` — Gmail App Password (generate at myaccount.google.com/apppasswords)

Email code: `artifacts/api-server/src/lib/emailService.ts`

---

## Key Technical Details

- **Frontend URL routing**: wouter library (not React Router)
- **Cart state**: React Context + localStorage persistence
- **Animations**: Framer Motion
- **Hero Carousel**: embla-carousel-react (auto-advances every 4s)
- **Styling**: Tailwind CSS v4 + shadcn/ui components
- **Brand font**: Poppins (Google Fonts)
- **Image imports**: Via `@assets/` Vite alias → `attached_assets/` folder
- **State/City dropdowns**: Searchable, with 30+ Indian states and their major cities
- **PIN Code validation**: 6-digit only, real-time validation

---

## Environment Variables & Secrets

| Key | Type | Purpose |
|---|---|---|
| `EMAIL_USER` | Secret | Gmail sender address for order emails |
| `EMAIL_PASS` | Secret | Gmail App Password for SMTP auth |
| `SESSION_SECRET` | Secret | Express session signing key |
| `DATABASE_URL` | Runtime | PostgreSQL connection (Replit managed) |
| `PORT` | Runtime | Port for each service (Replit managed) |

---

## How to Add a New Product

1. Open `artifacts/livogreen/src/data/products.ts`
2. Copy an existing product object
3. Assign a new unique `id` (next number in sequence)
4. Set the `category` to one of the 6 valid categories
5. Add the product image to `attached_assets/` and import it at the top of the file
6. Save — the product appears automatically on the Products page and is filterable

## How to Add a New Page

1. Create a new file in `artifacts/livogreen/src/pages/MyNewPage.tsx`
2. Add a comment at the top explaining what the page does
3. Export a named function component from it
4. Register the route in `artifacts/livogreen/src/App.tsx`
