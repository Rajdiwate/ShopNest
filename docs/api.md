# ShopNest API reference

The ShopNest API is an Express app on port 8000. Every route in this document sits under `/api`:
`GET /product` is `http://localhost:8000/api/product`, or `/api/product` through the web app's
dev server.

## Basics

**Signing in.** The sign-in routes set two httpOnly cookies: a short-lived `accessToken` and a
longer-lived `refreshToken`. The tokens last `ACCESS_TOKEN_EXPIRY` and `REFRESH_TOKEN_EXPIRY`,
and the cookies last `COOKIE_EXPIRE` days. A client without cookies can send the access token as
`Authorization: Bearer <token>`.

**Expired access token.** Routes that need sign-in answer 401. Call `POST /refreshToken` once,
then retry; the web app does this for you.

**Access**, as used in the tables:

- **Public:** no sign-in needed.
- **Signed in:** a valid access token, or 401.
- **Owner:** signed in as the shopper who placed the order. Anyone else gets 404, so they can't
  tell the order exists.
- **Admin:** signed in with the role `admin`. Other roles get 403.

**Responses** are JSON with `success: true` and the fields named in each table. Errors look like
`{ "success": false, "message": "Order not found" }`, with a 4xx or 5xx status.

**Request bodies** are JSON, except routes with an `avatar` file, which take
`multipart/form-data`. An avatar must be an image of at most 2 MB; any other file is ignored.

## Accounts

| Route | Access | Body | Returns |
| --- | --- | --- | --- |
| `POST /register` | Public | `name`, `email`, `password`, optional `avatar` file | 201, `user`, signed in |
| `POST /login` | Public | `email`, `password` | `user`, signed in |
| `GET /logout` | Signed in | | `message`; cookies cleared |
| `POST /refreshToken` | Refresh token | the cookie, or `refreshToken` in the body | `message`; new tokens |
| `POST /password/forgot` | Public | `email` | `message`; reset email sent |
| `PUT /password/reset/:token` | Public | `password`, `confirmPassword` | `user`, signed in |
| `PUT /password/update` | Signed in | `oldPassword`, `newPassword`, `confirmPassword` | `user`, new tokens |
| `GET /me` | Signed in | | `user` |
| `PUT /me/update` | Signed in | optional `name`, `email`, `avatar` file | `user` |

- A `user` has `_id`, `name`, `email`, `role` (`user` or `admin`), `avatar` (`{ public_id, url }`,
  when set), `createdAt` and `updatedAt`. Password hashes, tokens and reset data are never sent.
- Names are 2–30 characters and passwords at least 8. An email can have only one account.
- Each refresh replaces both tokens, so a refresh token works once. Signing out revokes it.
- The reset link is `<Origin>/password/reset/<token>`, built from the request's `Origin` header.
  It works once and expires after 15 minutes.
- Without SMTP settings (outside production), the reset email is printed in the API console
  instead of being sent.
- A new `avatar` replaces the old one.

## Admin: users

| Route | Access | Body | Returns |
| --- | --- | --- | --- |
| `GET /admin/users` | Admin | | `users`, newest first |
| `GET /admin/user/:id` | Admin | | `user` |
| `PUT /admin/user/:id` | Admin | any of `name`, `email`, `role` | `user` |
| `DELETE /admin/user/:id` | Admin | | `message` |

- `role` must be `user` or `admin`.
- An admin can't delete their own account. The API does let an admin change their own role; only
  the web app blocks that.
- Deleting a user deletes their avatar too, but keeps their orders and reviews.

## Products

| Route | Access | Body or query | Returns |
| --- | --- | --- | --- |
| `GET /product` | Public | query below | `products`, `productCount`, `filteredProductsCount`, `resultsPerPage` |
| `GET /categories` | Public | | `categories`, sorted A–Z |
| `GET /product/:id` | Public | | `product`, with its reviews |
| `POST /admin/product/new` | Admin | product fields | 201, `product` |
| `PUT /admin/product/:id` | Admin | any product fields | `product` |
| `DELETE /admin/product/:id` | Admin | | `message` |

The query for `GET /product` is optional throughout:

- `keyword`: products whose name contains it, ignoring case.
- Any product field filters by exact value, or by range with `[gt]`, `[gte]`, `[lt]` and `[lte]`.
  For example `category=Laptops`, `price[gte]=500&price[lte]=2000`, `ratings[gte]=4` or
  `stock[lte]=0`.
- `sort`: `newest` (the default), `price_asc`, `price_desc` or `rating`.
- `page` (from 1) and `limit` (12 by default, at most 100).

`productCount` counts every product and `filteredProductsCount` counts the matches, for paging.
Products in the list leave out `reviews`.

A product has `name`, `description`, `price` (in rupees), `category`, `stock` (1 by default) and
`images` (`[{ public_id, url }]`). The API adds `ratings` (the average), `numOfReviews`,
`reviews`, `user` (the admin who created it), `createdAt` and `updatedAt`. Images are links:
there is no upload route for product images.

## Reviews

| Route | Access | Body | Returns |
| --- | --- | --- | --- |
| `PUT /review` | Signed in | `productId`, `ratings` (1–5), `comment` | `product` |
| `GET /reviews?id=<productId>` | Public | | `reviews` |
| `DELETE /reviews?productId=<productId>&id=<reviewId>` | The review's author, or an admin | | `success` only |

- Each user has one review per product. Sending another one updates it.
- The request names the rating `ratings`, but a stored review is
  `{ _id, user, name, rating, comment }`.
- Every change recalculates the product's average `ratings` and its `numOfReviews`.
- Anyone else who tries to delete a review gets 403.

## Cart

Every cart route needs sign-in and works on the caller's own cart. Each one returns `cart`.

| Route | Body | What it does |
| --- | --- | --- |
| `GET /get-cart` | | The cart, or an empty one (`_id: null`) |
| `POST /add-item` | `productId`, `quantity` | Adds `quantity` to what is already in the cart |
| `PUT /update-quantity` | `productId`, `quantity` | Sets the quantity of a line |
| `PUT /remove-item` | `productId` | Removes a line |

- A `cart` is `{ products: [{ productId, name, image, price, stock, quantity }], totalPrice }`.
  `totalPrice` covers the items only, before GST and shipping.
- Names, prices and images come from the product, never from the request.
- Quantities are whole numbers from 1, and a line can't hold more than the product's stock.

## Orders

| Route | Access | Body | Returns |
| --- | --- | --- | --- |
| `POST /order/new` | Signed in | see below | 201, `order`, plus `payment` for an online order |
| `GET /orders/me` | Signed in | | `orders`, newest first |
| `GET /order/:id` | Owner or admin | | `order` |
| `GET /admin/orders` | Admin | | `orders` (newest first), `totalAmount` |
| `PUT /admin/order/:id` | Admin | `status` | `order` |
| `DELETE /admin/order/:id` | Admin | | `success` only |

The body for `POST /order/new`:

```json
{
  "shippingInfo": {
    "address": "12 MG Road", "city": "Pune", "state": "Maharashtra",
    "country": "India", "pinCode": 411001, "phoneNo": 9812345678
  },
  "orderItems": [{ "product": "<product id>", "quantity": 2 }],
  "paymentMethod": "razorpay"
}
```

- The server reads each item's name, price and image from the database, and ignores any prices
  in the request.
- It prices the order: 18% GST on the items, plus ₹99 shipping when the items come to less than
  ₹1,000.
- It checks stock but doesn't reserve it. Stock is taken once, when an admin moves the order out
  of `Processing`.
- `paymentMethod` is `cod` (the default) or `razorpay`. Placing an order empties the cart.
- A `razorpay` order is saved as `Awaiting payment`, and the response adds `payment` (see
  [Payments](#payments)). If Razorpay refuses, nothing is saved and the API answers 502. Without
  Razorpay keys, it answers 400.
- `pinCode` and `phoneNo` are stored as numbers, so leading zeros are lost.

An `order` has:

- `shippingInfo`, `user` and `orderItems` (`[{ product, name, price, image, quantity }]`);
- `paymentInfo` (`{ method, id, status, razorpayOrderId }`) and `paidAt`;
- `itemsPrice`, `taxPrice`, `shippingPrice` and `totalPrice`;
- `orderStatus`, `deliveredAt` and `createdAt`.

Rules for the other routes:

- `orderStatus` moves forward only: `Processing` → `Shipped` → `Delivered`. An unpaid online
  order can't move.
- Delivering an order sets `deliveredAt`, and marks a cash-on-delivery order paid.
- `GET /order/:id` and `GET /admin/orders` include the shopper's `name` and `email` under `user`.
  `user` is `null` if the account was deleted.
- `totalAmount` adds up the `totalPrice` of every order except online orders that were never paid.
- Deleting an order doesn't return its stock.

## Payments

| Route | Access | Body | Returns |
| --- | --- | --- | --- |
| `GET /payment/config` | Public | | `razorpay: { enabled }` |
| `POST /order/:id/pay` | Owner | | `order`, plus `payment` while unpaid |
| `POST /order/:id/pay/verify` | Owner | `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature` | `order` |

`payment` is `{ keyId, razorpayOrderId, amount, currency }`. `amount` is in paise and `currency`
is `INR`. The browser passes these to Razorpay Checkout. `keyId` is the public key id; the key
secret never leaves the server.

`paymentInfo.status` is one of:

| Status | Meaning |
| --- | --- |
| `Pending` | Cash on delivery. It becomes `Paid` when the order is delivered. |
| `Awaiting payment` | An online order that isn't paid yet. It can't be shipped. |
| `Paid` | The money is in. `paidAt` is set. |

```mermaid
stateDiagram-v2
  state "Awaiting payment" as Awaiting
  [*] --> Pending: cod
  [*] --> Awaiting: razorpay
  Pending --> Paid: order delivered
  Awaiting --> Paid: signature verified, or Razorpay reports it paid
```

An online payment, including a shopper who closes Checkout and pays later:

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as API
  participant R as Razorpay
  B->>A: POST /order/new (razorpay)
  A->>R: create a Razorpay order for the total
  A-->>B: order (Awaiting payment) and payment
  B->>R: open Checkout with payment
  alt shopper pays
    R-->>B: payment id and signature
    B->>A: POST /order/:id/pay/verify
    A-->>B: order (Paid)
  else shopper closes Checkout
    Note over B,A: The order stays Awaiting payment
    B->>A: later, POST /order/:id/pay
    A->>R: already paid?
    A-->>B: the same payment, so Checkout opens again
  end
```

- `/pay` and `/pay/verify` work on online orders only. A cash-on-delivery order gets 400.
- `/pay` reuses the order's Razorpay order, so paying later never creates a second one.
  If Razorpay already holds a captured payment, the order is marked paid and `payment` is left
  out.
- `/pay/verify` marks the order paid only when `razorpay_order_id` is the order's own and
  `razorpay_signature` is the HMAC-SHA256 of `<razorpay_order_id>|<razorpay_payment_id>`, keyed
  with the key secret. The order then stores the payment id in `paymentInfo.id`.
- Calling `/pay/verify` on an order that is already paid just returns the order.
- There is no webhook yet. Instead, the API asks Razorpay about an unpaid online order whenever
  it is opened (`GET /order/:id` or `/pay`). That catches a shopper who paid but closed the page
  before the browser confirmed.
