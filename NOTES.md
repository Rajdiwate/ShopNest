# Notes for the owner (30 Nov 2026)

The frontend was rebuilt and the API fixed while you were away. Nothing is committed: every
change is in the working tree, so `git status` / `git diff` shows all of it. The old Tailwind
client is deleted in the working tree but still in git history (`git checkout -- client` brings
it back).

Run instructions are in the README ("Run it locally"). Local setup used here: MongoDB 8 in Docker
(`ecommerce-mongo` container, Colima), seeded with `npm run seed`.

## Temporary assumptions to confirm

These were decided without you; each is easy to change.

1. **Store name "ShopNest".** One constant, `APP_NAME` in `client/src/lib/constants.ts`, plus
   the `<title>` in `client/index.html` and the seed/README text.
2. **Rupees, 18% GST, ₹99 shipping under ₹1,000.** In `server/utils/pricing.js` and the mirror
   `client/src/lib/pricing.ts`.
3. **Payments: Razorpay (test mode) or cash on delivery.** Added on your request (30 Nov). The
   old "Card (demo)" option is gone. Choices made without you:
   - The order is saved first, as "Awaiting payment", and the cart is emptied; then Razorpay
     Checkout opens. If the shopper closes it, the order stays in "My orders" with a "Pay"
     button (same Razorpay order, so no duplicates). Unpaid orders never expire.
   - An unpaid online order can't be shipped (the API refuses; the admin page explains why).
   - Cash on delivery is "Pending" and becomes "Paid" when the admin marks it delivered.
   - No webhook yet: a payment is confirmed by the signature Checkout returns, and an unpaid
     order is re-checked with Razorpay whenever it is opened (covers a closed browser tab).
   - No refunds or cancellations (there is no cancel status yet).
   - Without `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` in `server/.env`, checkout shows "Pay
     online" as unavailable and offers cash on delivery only.
4. **Visitors must sign in to use the cart.** The server cart needs an account, so "Add to cart"
   sends visitors to sign in and brings them back. No guest cart.
5. **Product images are URLs.** The admin product form takes image links; there is no product
   image upload endpoint. Avatars do upload (Cloudinary, or `server/media` locally).
6. **Stock is taken when an order ships**, as the original code intended ("update stock only if
   the status is changed from processing->shipped"). Placing an order checks stock but does not
   reserve it, so two people can order the last unit; the admin sees it when shipping.
7. **Order statuses move forward only:** Processing → Shipped → Delivered. No cancel or refund.
8. **TypeScript for the client** (the server stays JavaScript). TypeScript is pinned to 6.x
   because typescript-eslint does not support 7 yet, as in Compass.
9. **Latest packages:** React 19, MUI 9, React Router 8, Redux Toolkit 2, Vite 8.
10. **Theme from Compass:** Tailwind orange as the main colour, neutral-100 page and neutral-50
    cards, the exact swap in dark mode, near-black text on orange, Geist font, follows the
    system with a toggle. MUI's own colour-scheme storage key (`mui-mode`) is used.
11. **Seed data** comes from the public DummyJSON catalogue (names, descriptions, images), with
    prices converted to rupees and grouped into 11 categories. `npm run seed` wipes users,
    products, carts and orders, and refuses to run with `NODE_ENV=production`.
12. **Admin rules:** the product form needs at least one image URL and a whole-number stock of
    0–9999; each order status move asks for confirmation; deleting an order does not return its
    stock; admins can't change their own role or delete themselves. Orders and users are
    filtered and paged in the browser (those endpoints return everything); products are paged
    on the server. Dashboard revenue is the API's `totalAmount`: every order, tax included,
    whatever its status, except online orders that were never paid.
13. **Auth pages:** after signing in or up, the person returns to where they were going
    (`?redirect=`). "Remove photo" only drops a newly chosen file; the API can't delete an
    existing avatar. The sign-in page doesn't list the demo accounts (removed at your request);
    they are in the README.
14. **"Remember me" hint:** cookies are httpOnly, so the client keeps a `shopnest-session` flag
    in localStorage to know whether to ask `/me` on load. Clearing site storage while cookies
    remain makes the app look signed out until you sign in again.

## API fixes (server/)

The frontend could not work end to end without these. Each is small and keeps the existing
routes.

- **Node 25 crash:** `jsonwebtoken` → `jws` → `jwa` → `buffer-equal-constant-time` reads
  `Buffer.SlowBuffer`, removed in Node 25, so the API could not start on this Mac. An npm
  `overrides` entry points that package at a 15-line shim in `server/shims/` (same API, built
  on `crypto.timingSafeEqual`). Drop it when `jwa` releases a fix.
- **Auth middleware:** a bad or expired token returned an unsent `ApiError`, so the request hung
  forever; it now answers 401 (which lets the client refresh the token).
- **`authorizeRoles` let non-admins through:** it called `next(error)` and then `next()`, so the
  admin handler still ran. It now returns after the error.
- **Token refresh never worked:** `generateTokens` was not awaited, so cookies were set to
  `undefined`.
- **Logout didn't revoke the refresh token:** `$set: { refreshToken: undefined }` is dropped by
  Mongoose; now `$unset`.
- **Cookies expired in 2083:** `maxAge` was given a `Date`; now milliseconds.
- **Secrets in responses:** login returned the refresh token and `GET /admin/users` returned
  password hashes. User responses now leave out password, tokens and reset fields.
- **Delete user** passed the id string as the filter (error); fixed, and an admin can't delete
  themself.
- **Update role** only sends the fields given and accepts only `user` / `admin`.
- **Cart controller rewritten** (same routes): `removeItem` had no `req/res/next`, prices were
  multiplied by quantity twice, totals weren't recalculated, and any cart id could be edited.
  It now works on the signed-in user's cart, reads names/prices/images from the product, checks
  stock and returns an empty cart instead of 404.
- **Orders:** the server trusted the client's prices; it now prices orders from the database,
  checks stock, validates items properly (the old `forEach(async)` check never waited), and
  empties the cart. `createdAt` defaulted to the server start time (`Date.now()` instead of
  `Date.now`). Anyone signed in could read any order; now only its owner or an admin. Status
  updates took stock on every change; now once, when leaving Processing.
- **Reviews:** any signed-in user could delete anyone's review; now only the author or an admin.
  Ratings must be 1–5 with a comment.
- **Products:** the response now includes `filteredProductsCount` (the old count ignored filters,
  so paging was wrong), plus `sort` and `limit` support and `GET /api/categories`.
- **Uploads:** multer wrote to `./server/media` relative to wherever the server started (broken
  when started from `server/`) and kept original names (collisions). Now an absolute path,
  unique names, images only, 2 MB max. Without Cloudinary credentials, uploads stay local and
  are served from `/media`.
- **Email:** without SMTP settings (and not in production), the reset link is printed in the API
  console instead of failing.
- **Payments (new):** `server/utils/razorpay.js` and `server/controller/paymentController.js`,
  routes `GET /payment/config`, `POST /order/:id/pay` and `POST /order/:id/pay/verify` (see the
  README). The order now stores `paymentInfo.method` and `razorpayOrderId`. Two old holes are
  closed: the browser sent its own `paymentInfo`, so it could mark an order "Paid"; and `paidAt`
  was set when the order was created. Now the server decides both.
- **New files:** `server/scripts/seed.js` (+ `seed-products.json`), `server/utils/pricing.js`,
  `server/__tests__/payments.test.js` (the first server tests). New scripts: `npm run seed`;
  `npm test` now has tests to run.

Known server issues left alone: `config.js` logs every secret but nothing imports it; `phoneNo`
and `pinCode` are stored as numbers (leading zeros are lost).

Forgot password works (checked 30 Nov in a real browser): the link lands on the reset page, the
new password signs in, the old one doesn't, and the link can't be reused. Without SMTP settings
the email (with the link) is printed in the API console; add `SMTP_MAIL` / `SMTP_PASSWORD` (a
Gmail app password) to send real emails.

## Frontend layout (client/src)

- `components/atoms`, `molecules`, `organisms`, `templates` (atomic design), with `shop/`,
  `account/` and `admin/` subfolders for feature-specific parts; `pages/` per area.
- `services/`: RTK Query API slices (`authApi`, `productsApi`, `cartApi`, `ordersApi`,
  `usersApi`). The base query refreshes the access token once on a 401 and retries.
- `features/`: Redux slices for auth state, toasts and checkout (saved to localStorage).
- `routes/`: the router (pages load lazily) and guards (`RequireAuth`, `RequireAdmin`,
  `GuestOnly`).

## MUI 9 gotchas found on the way

- System props are gone: `fontWeight={600}` or `mt={2}` on a component does nothing. Use `sx`.
- `color="text.secondary"` on `Typography`/`Link` is silently ignored. Use
  `color="textSecondary"` or `sx={{ color: 'text.secondary' }}`.
- Running two Vite dev servers on the same project shares `node_modules/.vite`, which can load
  Emotion twice and make some components fall back to MUI's default (blue) theme. Run one dev
  server; restart with `--force` if colours look wrong.

## Verification (all run on 30 Nov 2026, Node 25, MongoDB 8)

- `npm run typecheck`, `npm run lint`, `npm run build` in `client/`: pass.
- `npm test` in `client/`: 18 unit tests pass (pricing, redirects, query params, auth slice,
  quantity control, payment labels, saved checkout).
- `npm test` in `server/`: 10 API tests pass (Jest + supertest, real MongoDB `ecommerce_test`,
  Razorpay SDK faked): only a valid signature from the order's owner marks it paid, unpaid
  orders can't ship, paying later reuses the Razorpay order, a captured payment is picked up
  without the browser, a Razorpay error leaves no order behind, revenue skips unpaid orders,
  no keys means cash on delivery only, the browser can't mark an order paid.
- `npm run test:e2e`: 16 Playwright tests. With the Razorpay test keys, 15 pass (the "no keys"
  test skips); without keys, 14 pass and the 2 online tests skip. They also passed against a fake
  Razorpay SDK (pay online and get
  confirmed; close Checkout, then pay later from the order page). Razorpay's own window is
  stood in for in those tests; the real Checkout script was checked to load and open. The rest
  run against the real API and database: browse,
  search and filter; guest add-to-cart goes to sign-in and back; protected and admin routes;
  sign up, sign out, sign in, reload; wrong password; add to cart, change quantity, checkout,
  place order (server price checked), order history; cart updates and removal; write and edit
  a review; admin creates, edits and deletes a product; admin ships and delivers an order and
  stock drops exactly once; admin user list; 404 page.
- API checked with curl for each server fix (cart totals, stock limits, admin guard, token
  refresh, order pricing and ownership, logout revoking the refresh token).
- Screenshots checked in light, dark and phone widths for the shop, account and admin pages.
- The database was reseeded after the test runs, so it holds only the demo data.

Not done: a real Razorpay test payment (needs your test keys; see below); product image upload;
the main bundle is 228 kB gzipped (React, MUI, React Router, RTK), which is fine but could be
split into vendor chunks later.

## Next steps worth discussing

1. Commit this in small steps (suggested order: server fixes → seed → client foundation →
   shop → account → admin → tests and docs). Nothing is committed yet, as you asked.
2. Razorpay test keys are in `server/.env` (30 Nov). A real test payment was made through the
   actual Checkout (Netbanking, demo bank, "Success") and the order became Paid. Test this
   way: Checkout has no UPI ID field any more. Limits seen: ₹5 lakh per payment on this account
   (the API shows Razorpay's message and keeps the cart), and the dummy mobile `9876543210` is
   rejected by Checkout, so it asks for contact details again.
   Later: a Razorpay webhook (needs a public URL), refunds/cancel, expiring unpaid orders, and
   whether placing an order should reserve stock.
3. Product image upload through the existing multer/Cloudinary path.
4. More server tests (auth, cart, products), building on `server/__tests__/payments.test.js`.
