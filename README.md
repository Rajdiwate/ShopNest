# ShopNest: MERN e-commerce

An online store: browse and search products, review them, keep a cart, check out and follow
orders, with an admin area for products, orders, users and reviews.

- `server/`: Express + MongoDB (Mongoose) API, JWT in httpOnly cookies.
- `client/`: React 19 + TypeScript, Vite, Material UI, Redux Toolkit (RTK Query), React Router,
  organised by atomic design (`atoms`, `molecules`, `organisms`, `templates`, `pages`).

## Run it locally

You need Node 20.19+ and MongoDB. The quickest MongoDB is Docker:

```bash
docker run -d --name ecommerce-mongo -p 27017:27017 mongo:8
```

API (port 8000):

```bash
cd server
cp .env.config .env     # then fill it in; see below
npm install
npm run seed            # demo users and 50 products (wipes users, products, carts and orders)
npm run dev
```

Minimal `server/.env` for local work:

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

Without SMTP settings the password-reset email is printed in the API console. Without
Cloudinary settings uploaded avatars are kept in `server/media` and served from `/media`.

Online payments use Razorpay. Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` from the Razorpay
dashboard (Test mode, Account & Settings, API keys) and restart the API. Without them, checkout
offers cash on delivery only. In test mode no money moves: choose Netbanking, pick any bank,
and click "Success" (or "Failure") on Razorpay's demo bank page. Checkout no longer offers a UPI
ID field, only a QR code. A new account caps one payment at ₹5 lakh, and Checkout rejects the
dummy mobile `9876543210` (it then asks for contact details again). Payment capture should be
automatic (the dashboard default); the API marks an order paid once Razorpay confirms it.

Web app (port 5173; it proxies `/api` and `/media` to the API):

```bash
cd client
npm install
npm run dev
```

Demo accounts after seeding: `user@example.com` / `User@12345` and `admin@example.com` /
`Admin@12345`.

### Checks

```bash
cd server
npm test                 # API tests (Jest + supertest); needs MongoDB, uses the ecommerce_test database

cd client
npm run typecheck && npm run lint
npm test                 # unit tests (Vitest)
npx playwright install chromium   # once
npm run test:e2e         # end-to-end (Playwright); needs MongoDB running and seeded
```

The end-to-end tests create users, orders and reviews; run `npm run seed` in `server/` to reset.

## Pricing

Prices are in rupees. Orders add 18% GST, and shipping is ₹99 below ₹1,000 (free from ₹1,000).
The server prices every order from the database; the client only shows the same numbers
beforehand (`server/utils/pricing.js`, `client/src/lib/pricing.ts`).

## API Reference

### Authentication & User Management Routes

#### 1. Register User

- **URL**: `/register`
- **Method**: `POST`
- **Description**: Registers a new user. The avatar can be uploaded as a part of the request.
- **Middleware**: `upload.fields([{ name: "avatar" }])`
- **Request Body**:
  - `name` (string) – required
  - `email` (string) – required
  - `password` (string) – required
  - `avatar` (file) – optional
- **Response**: JSON with user details and tokens

#### 2. Login User

- **URL**: `/login`
- **Method**: `POST`
- **Description**: Logs in a user and provides access and refresh tokens.
- **Request Body**:
  - `email` (string) – required
  - `password` (string) – required
- **Response**: JSON with user details and tokens

#### 3. Forgot Password

- **URL**: `/password/forgot`
- **Method**: `POST`
- **Description**: Sends a password reset link to the user's email.
- **Request Body**:
  - `email` (string) – required
- **Response**: JSON with message indicating email sent

#### 4. Reset Password

- **URL**: `/password/reset/:token`
- **Method**: `PUT`
- **Description**: Resets the user's password using a token.
- **Request Body**:
  - `password` (string) – required
  - `confirmPassword` (string) – required
- **Response**: JSON with message indicating success or failure

#### 5. Logout User

- **URL**: `/logout`
- **Method**: `GET`
- **Description**: Logs out the current user by invalidating their tokens.
- **Middleware**: `verifyJWT`
- **Response**: JSON with success message

#### 6. Refresh Access Token

- **URL**: `/refreshToken`
- **Method**: `POST`
- **Description**: Refreshes the user's access token.
- **Response**: JSON with a new access token

#### 7. Update Password

- **URL**: `/password/update`
- **Method**: `PUT`
- **Description**: Updates the current user's password.
- **Middleware**: `verifyJWT`
- **Request Body**:
  - `currentPassword` (string) – required
  - `newPassword` (string) – required
- **Response**: JSON with message indicating success or failure

#### 8. Get Current User

- **URL**: `/me`
- **Method**: `GET`
- **Description**: Retrieves details of the currently logged-in user.
- **Middleware**: `verifyJWT`
- **Response**: JSON with user details

#### 9. Update Profile

- **URL**: `/me/update`
- **Method**: `PUT`
- **Description**: Updates the current user's profile, including the avatar.
- **Middleware**: `verifyJWT`, `upload.fields([{ name: "avatar" }])`
- **Request Body** (optional):
  - `name` (string)
  - `email` (string)
  - `avatar` (file)
- **Response**: JSON with updated user details

---

### Admin Routes

#### 10. Get All Users

- **URL**: `/admin/users`
- **Method**: `GET`
- **Description**: Retrieves a list of all users. Only accessible by admins.
- **Middleware**: `verifyJWT`, `authorizeRoles("admin")`
- **Response**: JSON with list of users

#### 11. Get User Details

- **URL**: `/admin/user/:id`
- **Method**: `GET`
- **Description**: Retrieves details of a user by their ID. Only accessible by admins.
- **Middleware**: `verifyJWT`, `authorizeRoles("admin")`
- **Response**: JSON with user details

#### 12. Update User Role

- **URL**: `/admin/user/:id`
- **Method**: `PUT`
- **Description**: Updates the role of a user by their ID. Only accessible by admins.
- **Middleware**: `verifyJWT`, `authorizeRoles("admin")`
- **Request Body**:
  - `role` (string) – required
- **Response**: JSON with updated user details

#### 13. Delete User

- **URL**: `/admin/user/:id`
- **Method**: `DELETE`
- **Description**: Deletes a user by their ID. Only accessible by admins.
- **Middleware**: `verifyJWT`, `authorizeRoles("admin")`
- **Response**: JSON with success message

---

### Notes

- **Authentication Middleware (`verifyJWT`)**: This middleware is used to verify that a user is logged in by checking their JWT (JSON Web Token).
- **Authorization Middleware (`authorizeRoles`)**: This middleware checks that a user has the required roles (e.g., "admin") before granting access to the route.
- **File Upload Middleware (`upload.fields`)**: Used for uploading files like avatars. It handles multipart/form-data.



### Product Routes

#### 1. Get All Products

- **URL**: `/product`
- **Method**: `GET`
- **Description**: Retrieves a list of all products.
- **Response**: JSON with a list of products

#### 2. Create New Product (Admin)

- **URL**: `/admin/product/new`
- **Method**: `POST`
- **Description**: Creates a new product. Only accessible by admins.
- **Middleware**: `verifyJWT`, `authorizeRoles("admin")`
- **Request Body**:
  - `name` (string) – required
  - `price` (number) – required
  - `description` (string) – required
  - `images` (array) – optional
- **Response**: JSON with the created product details

#### 3. Update Product (Admin)

- **URL**: `/admin/product/:id`
- **Method**: `PUT`
- **Description**: Updates an existing product by its ID. Only accessible by admins.
- **Middleware**: `verifyJWT`, `authorizeRoles("admin")`
- **Request Body** (any fields that need to be updated):
  - `name` (string) – optional
  - `price` (number) – optional
  - `description` (string) – optional
  - `images` (array) – optional
- **Response**: JSON with updated product details

#### 4. Delete Product (Admin)

- **URL**: `/admin/product/:id`
- **Method**: `DELETE`
- **Description**: Deletes an existing product by its ID. Only accessible by admins.
- **Middleware**: `verifyJWT`, `authorizeRoles("admin")`
- **Response**: JSON with success message

#### 5. Get Product Details

- **URL**: `/product/:id`
- **Method**: `GET`
- **Description**: Retrieves details of a specific product by its ID.
- **Response**: JSON with product details

---

### Review Routes

#### 6. Create or Update a Review

- **URL**: `/review`
- **Method**: `PUT`
- **Description**: Allows an authenticated user to create or update a review for a product.
- **Middleware**: `verifyJWT`
- **Request Body**:
  - `productId` (string) – required
  - `rating` (number) – required
  - `comment` (string) – optional
- **Response**: JSON with success message

---

### Notes

- **Authentication Middleware (`verifyJWT`)**: This middleware is used to verify that a user is logged in by checking their JWT (JSON Web Token).
- **Authorization Middleware (`authorizeRoles`)**: This middleware checks that a user has the required roles (e.g., "admin") before granting access to the route.


### Cart Routes (signed in)

The cart always belongs to the signed-in user; names, prices and images come from the product.

- `POST /add-item` `{ productId, quantity }`: adds to the cart (stock is checked).
- `GET /get-cart`: the cart, or an empty one.
- `PUT /update-quantity` `{ productId, quantity }`: sets a line's quantity (stock is checked).
- `PUT /remove-item` `{ productId }`: removes a line.

### Order Routes

- `POST /order/new` `{ shippingInfo, orderItems: [{ product, quantity }], paymentMethod }`, where
  `paymentMethod` is `cod` or `razorpay`: the server prices the order, checks stock and empties
  the cart. A `razorpay` order is saved as `Awaiting payment` and the response adds `payment`
  (`keyId`, `razorpayOrderId`, `amount` in paise, `currency`) for Razorpay Checkout.
- `GET /orders/me`: your orders, newest first.
- `GET /order/:id`: one order (its owner or an admin).
- `GET /admin/orders` (admin): every order and the total amount.
- `PUT /admin/order/:id` `{ status }` (admin): `Processing` → `Shipped` → `Delivered`, forward
  only. Stock is taken when the order leaves `Processing`.
- `DELETE /admin/order/:id` (admin).

Payment statuses: `Pending` (cash on delivery; becomes `Paid` on delivery), `Awaiting payment`
(online order not paid yet; it can't be shipped) and `Paid`.

### Payment Routes

- `GET /payment/config`: `{ razorpay: { enabled } }`, whether online payment is offered.
- `POST /order/:id/pay` (owner): Checkout details to pay for an unpaid online order. If Razorpay
  already has the payment, the order is marked paid and no `payment` is returned.
- `POST /order/:id/pay/verify` (owner) `{ razorpay_order_id, razorpay_payment_id,
  razorpay_signature }`, as Checkout returns them: the server checks the signature (HMAC-SHA256
  with the key secret) and marks the order paid.
- `GET /order/:id` also checks Razorpay for an unpaid online order, in case the shopper paid but
  closed the page before the browser confirmed.

### Other

- `GET /categories`: the distinct product categories.
- `GET /product` also accepts `sort` (`newest`, `price_asc`, `price_desc`, `rating`), `limit`
  (up to 100) and filters such as `price[gte]`, `ratings[gte]`, `stock[lte]`, and returns
  `filteredProductsCount` and `resultsPerPage` for paging.
