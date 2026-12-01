# ShopNest

An online store built on the MERN stack. Shoppers browse and search the catalogue, review
products, keep a cart, and pay online with Razorpay or with cash on delivery. Admins run the
store from their own area of the app: products, orders, users and reviews.

**Live demo:** https://client-zeta-ten-91.vercel.app. The web app is on Vercel and the API on
Render's free plan, which sleeps when idle, so the first load can take up to a minute. Payments
run in Razorpay test mode.

## Features

- **Shop:** search, filters for category, price and rating, sorting, and product pages with reviews.
- **Cart and checkout:** each account has a cart stored on the server. GST and shipping are shown
  before you place the order.
- **Payments:** Razorpay Checkout (test mode) or cash on delivery. If you close Checkout, you can
  pay for the order later from its page.
- **Account:** sign up with an optional photo, password reset by email, profile and password
  changes, and order history.
- **Admin:** a dashboard with revenue, product management, order status updates
  (Processing → Shipped → Delivered), user roles and review moderation.
- **Light and dark themes**, following the system setting, with a toggle.

## How it fits together

```mermaid
flowchart LR
  B["Browser"] --> W["Web app<br/>React, Vite :5173"]
  W -- "/api and /media" --> A["API<br/>Express :8000"]
  A --> M[("MongoDB")]
  A --> R["Razorpay"]
  A --> C["Cloudinary"]
  A --> S["SMTP"]
  B -. "Checkout window" .-> R
```

- `client/`: React 19, TypeScript, Vite, Material UI, Redux Toolkit (RTK Query) and React Router,
  organised by atomic design.
- `server/`: Express and MongoDB (Mongoose). Sign-in uses JWTs in httpOnly cookies.
- Razorpay, Cloudinary and SMTP are optional when running locally. Each has a local fallback
  (see [Environment variables](#environment-variables)).

## Run it locally

You need Node 20.19+ or 22.12+, and MongoDB. The quickest MongoDB is Docker:

```bash
docker run -d --name ecommerce-mongo -p 27017:27017 mongo:8
```

Start the API (port 8000):

```bash
cd server
cp .env.config .env     # then fill it in; see below
npm install
npm run seed            # demo users and 50 products (wipes users, products, carts and orders)
npm run dev
```

Start the web app (port 5173) in a second terminal, then open http://localhost:5173:

```bash
cd client
npm install
npm run dev
```

The dev server forwards `/api` and `/media` to the API, so the browser stays on one origin and
the cookies just work. Set `API_PROXY_TARGET` to point it at an API somewhere else.

### Demo accounts

`npm run seed` creates these. It refuses to run when `NODE_ENV=production`.

| Email | Password | Role |
| --- | --- | --- |
| `admin@example.com` | `Admin@12345` | admin |
| `user@example.com` | `User@12345` | shopper |
| `asha@example.com` | `Asha@12345` | shopper who wrote the seed reviews |

## Environment variables

The API reads `server/.env`; `server/.env.config` lists every variable. A minimal local file:

```
PORT=8000
CORS_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017
ACCESS_TOKEN_SECRET=<random string>
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_SECRET=<another random string>
REFRESH_TOKEN_EXPIRY=7d
COOKIE_EXPIRE=7
```

`MONGODB_URI` has no database name: the API uses `ecommerce` and the tests use
`ecommerce_test`. `COOKIE_EXPIRE` is in days.

The rest are optional:

| Variables | Without them |
| --- | --- |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Checkout offers cash on delivery only. |
| `SMTP_SERVICE`, `SMTP_MAIL`, `SMTP_PASSWORD` | The password-reset email is printed in the API console (outside production). |
| `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_SECRET` | Avatars are saved in `server/media` and served from `/media`. |

## Testing payments

1. In the Razorpay dashboard, switch to Test mode, open Account & Settings → API keys, put both
   keys in `server/.env`, and restart the API.
2. At checkout, choose to pay online. In Razorpay's window choose Netbanking, pick any bank, and
   click "Success" (or "Failure") on the demo bank page. No money moves in test mode.

Things to know about the test account:

- Checkout shows a UPI QR code but no field for a UPI ID, so Netbanking is the easiest test.
- A new account caps one payment at ₹5 lakh. The API shows Razorpay's message and keeps the cart.
- Checkout rejects the dummy mobile `9876543210` and asks for contact details again.
- Leave payment capture on automatic (the dashboard default). The API marks an order paid once
  Razorpay confirms it.

## Pricing

Prices are in rupees. An order adds 18% GST on the items, plus ₹99 shipping when the items come
to less than ₹1,000. The server prices every order from the database. The web app shows the same
sums beforehand (`server/utils/pricing.js`, `client/src/lib/pricing.ts`).

## Tests and checks

```bash
cd server
npm test                          # API tests (Jest + supertest)

cd client
npm run typecheck && npm run lint
npm test                          # unit tests (Vitest)
npx playwright install chromium   # once
npm run test:e2e                  # end-to-end tests (Playwright)
```

- The API tests need MongoDB running. They wipe `ecommerce_test` before and after, and fake the
  Razorpay SDK.
- The end-to-end tests drive the real app and need MongoDB running and seeded. They start the
  API and the web app if those aren't already running.
- Which payment tests run depends on whether Razorpay keys are set.
- The end-to-end tests add users, orders and reviews, so run `npm run seed` afterwards to reset.

## Project layout

```
client/
  src/components/   atoms, molecules, organisms and templates (atomic design)
  src/pages/        shop, auth, account and admin pages
  src/services/     RTK Query API slices
  src/features/     Redux slices (auth, toasts, checkout)
  e2e/              Playwright tests
server/
  routes/  controller/  models/  middleware/  utils/
  scripts/seed.js   demo data
  __tests__/        API tests
docs/api.md         API reference
```

## API

Every route is under `/api`. See [docs/api.md](docs/api.md) for each route, who may call it, and
what it takes and returns.
