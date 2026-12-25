# ORVEXA COLLECTIBLES

A luxury black-and-gold die-cast car e-commerce storefront, pre-order system, admin dashboard, and built-in site health monitor built with **React 19 + Vite**, **Node.js + Express 5**, and **Firebase Auth + Cloud Firestore** (deployed on **Google Cloud Run**).

**Live Storefront:** https://orvexa-collectibles.cloud.run  
**Health Check Endpoint:** `GET /api/health/check`

> Note: Orvexa Collectibles is an independent die-cast retailer and is not officially affiliated with Hot Wheels, Mattel, Mini GT, Bburago, Matchbox, or any vehicle manufacturer.

## Features

- **Storefront (Black & Gold Luxury Theme)**
  - Responsive homepage with hero showcase, unobstructed 3×2 featured category grid, brand spotlights, new arrivals, best sellers, and upcoming pre-orders.
  - Full shop catalog (`/shop`) with search, sorting, and filters (brand, category, price range, stock status, new arrivals).
  - Uncropped product and pre-order photography (`object-fit: contain`) with formatted descriptions (`FormattedText`) and clean below-image badges.
  - Individual product pages (`/product/:slug`), shopping cart (`/cart`), and India-friendly checkout (`/checkout`) with PIN code, Cash on Delivery, UPI/WhatsApp ordering, and Razorpay-ready hooks.
  - Pre-Orders system (`/pre-orders`, `/pre-order/:slug`) supporting free-text ETA, advance payment, pay-on-arrival balance, auto-calculated totals, and atomic slot reservations (`ORX-PO-...`).
  - Order & pre-order tracking (`/track-order`), WhatsApp quick ordering / floating support button, and policy/info pages (About, Contact, Shipping, Returns & Refunds, FAQ).

- **Private Admin Dashboard (`/admin`)**
  - Hidden from public navigation; protected by **Firebase Auth (Google Sign-In)** and verified server-side via `firebase-admin/auth`.
  - No-code management for Products, Pre-Orders (Listings + Reservations), Categories, Orders (auto-restoring stock on cancel), Customer Inquiries, and Store Settings.
  - Client-side image compression (scales by longest edge) stored in Firestore `media` documents and served via `/api/media/:id`.

- **Built-in Site Health & Auto-Fixer**
  - Runs automatically on startup and can be triggered from **Admin → Site Health** or externally every 5 minutes via `GET /api/health/check` (compatible with UptimeRobot / Better Stack).
  - Monitors Firestore connectivity/latency and performs throttled background checks and safe self-healing on catalog/category defaults.
  - Note: There are no Python files or separate bot scripts — all backend logic and health automation run inside `server.js`.

## Tech Stack

- **Frontend:** React 19, Vite 6, React Router 7, `lucide-react`, Firebase Web SDK 11
- **Backend:** Node.js 22, Express 5, `compression`, `firebase-admin` 13
- **Database & Auth:** Cloud Firestore Enterprise (`orvexa-db`) + Firebase Auth (Google Sign-In)
- **Hosting:** Google Cloud Run (`asia-south1`)

## Project Structure

```text
.
├── server.js                    # Express 5 API, SSR SPA fallback, pre-orders, orders, Site Health & Auto-Fixer
├── index.html                   # App shell, metadata, and hexagonal gold O favicon
├── vite.config.js               # Vite build configuration
├── package.json                 # Runtime deps (production) & Vite/React deps (dev)
├── firestore.rules              # Locked-down Firestore security rules (admin-only reads, no client writes)
├── firebase-blueprint.json      # Firestore collection schema blueprint
├── firebase-applet-config.json  # Public Firebase Web App client config
├── .firebaserc                  # Firebase project alias configuration
├── .gcloudignore                # Root-anchored exclusions for slim Cloud Run --no-build deploys
├── public/images/               # Storefront hero, showcase, and category studio images
└── src/
    ├── App.jsx                  # Route definitions
    ├── main.jsx                 # Entry point
    ├── components/              # Layout, ProductCard, PreOrderCard, FormattedText, PageMeta
    ├── context/                 # AuthContext, CartContext, StoreContext
    ├── lib/                     # Firebase init, INR/WhatsApp formatters, image compressor
    ├── pages/                   # Storefront, Pre-Orders, Checkout, Tracking, Policies, AdminPage
    └── styles/design-system.css # Black & gold luxury design tokens and responsive layout rules
```

## Local Development

```bash
npm install
npm run build
npm run start
```

For frontend hot-reload during development:

```bash
npm run dev
```

Syntax-check the server:

```bash
npm run check
```

## Optional Environment Variables

- `PORT` — Server port (defaults to `8080`).
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` — Enables live Razorpay online payments during checkout when both are set. (Never commit secrets to Git.)

## Deployment Notes (Cloud Run `--no-build`)

Runtime dependencies live in `dependencies` and frontend build tools live in `devDependencies` so the runtime upload stays slim. Before deploying with `--no-build`, build `dist/` and install production dependencies only:

```bash
npm install
npm run build
rm -rf node_modules
npm install --omit=dev
```
