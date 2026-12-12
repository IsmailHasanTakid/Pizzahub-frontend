<div align="center">

# 🍕 PizzaHub

### Pizza Ordering & Delivery Platform

Discover local pizza shops, browse their menus and place orders. Restaurants manage their own menus and orders, and admins keep the platform safe.

[**Live Site**](https://YOUR-LIVE-SITE.vercel.app) · [**Client Repo**](https://github.com/YOUR-USERNAME/pizzahub-client) · [**Server Repo**](https://github.com/YOUR-USERNAME/pizzahub-server)

</div>

---

## Table of Contents

- [About the Project](#about-the-project)
- [Live Demo and Test Access](#live-demo-and-test-access)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Creating an Admin Account](#creating-an-admin-account)
- [Stripe Setup and Webhook Flow](#stripe-setup-and-webhook-flow)
- [Challenge Requirements: Implementation Notes](#challenge-requirements-implementation-notes)
- [API Overview](#api-overview)
- [Security](#security)
- [Deployment](#deployment)

---

## About the Project

PizzaHub is a role-based web application with three kinds of users:

| Role | What they can do |
|---|---|
| **Customer** | Browse, search and filter menu items, view item details, place orders with a delivery date and address, track order status, cancel pending orders, save favorites and leave reviews |
| **Vendor (Restaurant)** | Create a restaurant profile, add, update and delete menu items, accept or reject customer orders, and manage a Free or Premium subscription |
| **Admin** | Manage users, review and moderate menu items, and monitor platform transactions |

Vendors on the **Free** plan can keep up to **3 active menu items**. Vendors who upgrade to **Premium** get unlimited items, a Premium badge and featured placement on the homepage.

---

## Live Demo and Test Access

| | |
|---|---|
| **Live site** | https://pizzahub-takid.vercel.app/ |
| **Stripe test card** | `4242 4242 4242 4242`, any future expiry date, any CVC |

> Use the Stripe test card on the vendor **Subscription** page to try the Premium upgrade flow.

---

## Key Features

### Authentication and Authorization
- Email and password registration plus **Google OAuth**, powered by **Better Auth**
- Sign up with a **Customer** or **Vendor** role. Admin accounts can never be created through public registration
- Password rules: at least 6 characters, one uppercase and one lowercase letter (checked on the client and on the server)
- **JWT** verification on the Express API, with role-based middleware for Admin, Vendor and Customer
- Blocked users are rejected on every protected request
- Route protection with the Next.js **proxy**: unauthenticated visitors go to Sign In, and users cannot open another role's dashboard by changing the URL

### Public Pages
- **Home:** animated hero, featured menu items (Premium vendors first), category cards, how it works, why choose us, FAQ, vendor call to action and footer
- **Browse Menu:** search by name, filter by category and location, sort by price, pagination, loading and empty states
- **Item Details:** image gallery, description, price, vendor information and an order form (login required)

### Customer Dashboard
- Overview with order statistics
- My Orders with order details and cancellation of pending orders
- Favorites, saved addresses and profile settings

### Vendor Dashboard
- Overview: total and active items, pending and accepted orders, current plan
- My Menu Items (create, read, update, delete) with approval status
- Add Menu Item with image upload (ImgBB)
- Customer Orders: accept or reject pending orders
- Reviews and Subscription (Stripe Checkout)

### Admin Dashboard
- Overview with statistics cards and charts
- Manage Users: search, filter by role, view details, block and unblock
- Manage Menu Items: approve, reject, activate, deactivate and delete
- Transactions: read-only payment history (admins cannot edit payment records)

### Payments (Stripe)
- Stripe Checkout is used for **vendor subscriptions**
- Premium is activated **only after a verified Stripe webhook event**, never from the success redirect

### Optional Features Implemented
- Reviews and ratings for menu items
- Favorites (wishlist) for customers

### UI and UX
- Warm red, orange and cream pizza theme, fully responsive on mobile, tablet and desktop
- Smooth **Framer Motion** animations
- Toast notifications (no browser `alert()`), loading skeletons, custom 404 and error pages

---

## Technology Stack

### Client
| Package | Purpose |
|---|---|
| `next` (App Router), `react`, `typescript` | Framework and language |
| `tailwindcss` | Styling |
| `better-auth`, `@better-auth/mongo-adapter` | Authentication, sessions and JWT |
| `mongodb` | Database driver for the auth collections |
| `framer-motion` | Animations |
| `lucide-react` | Icons |
| `react-toastify` | Toast notifications |
| `recharts` | Admin dashboard charts |

### Server
| Package | Purpose |
|---|---|
| `express` | REST API |
| `mongodb` | Database driver |
| `jose` | JWT verification against the Better Auth JWKS endpoint |
| `stripe` | Checkout sessions and webhooks |
| `multer` | Image upload handling |
| `cors`, `dotenv` | Cross-origin settings and environment variables |

### Services
MongoDB Atlas · Stripe · Google OAuth · ImgBB (image hosting) · Vercel

> Check each `package.json` for the exact versions.

---

## Project Structure

```
pizzahub-client/
├── src/
│   ├── app/
│   │   ├── (public pages)         home, menu, menu/[id], sign-in, sign-up
│   │   ├── admin/                 dashboard, users, menu-items, transactions, settings
│   │   ├── vendor/                dashboard, menu, orders, reviews, subscription, settings
│   │   ├── customer/              dashboard, orders, favorites, addresses, settings
│   │   ├── payment/               success, cancel
│   │   ├── api/auth/[...all]/     Better Auth route handler
│   │   └── not-found.tsx, error.tsx, loading.tsx
│   ├── components/                navbar, home sections, footer
│   ├── lib/                       auth, auth-client, api helper, mongodb, roleHome
│   └── proxy.ts                   route protection

pizzahub-server/
├── config/                        database connection
├── controllers/                   admin, orders, menu, profile, subscription, stripe webhook ...
├── middleware/                    verifyToken, verifyRole, upload, error handler
├── routes/                        admin, public menu, orders, subscription, profile ...
├── scripts/                       makeAdmin.js
└── index.js                       Express app
```

---

## Getting Started

### Prerequisites
- Node.js 20 or newer
- A MongoDB Atlas database
- A Stripe account (test mode)
- A Google OAuth client
- An ImgBB API key
- [Stripe CLI](https://stripe.com/docs/stripe-cli) (for testing webhooks locally)

### 1. Clone the repositories

```bash
git clone https://github.com/IsmailHasanTakid/Pizzahub-backend
git clone https://github.com/IsmailHasanTakid/Pizzahub-frontend
```

### 2. Run the server

```bash
cd pizzahub-backend
npm install
cp .env.example .env      # then fill in your own values
npm run dev               # starts on http://localhost:5000
```

### 3. Run the client

```bash
cd pizzahub-frontend
npm install
cp .env.example .env.local   # then fill in your own values
npm run dev                  # starts on http://localhost:3000
```

### 4. Forward Stripe webhooks (local only)

```bash
stripe login
stripe listen --forward-to localhost:5000/api/stripe/webhook
```

Copy the `whsec_...` value it prints into `STRIPE_WEBHOOK_SECRET` in the server `.env`, then restart the server.

---

## Environment Variables

> Never commit `.env` files. Only the variable **names** are listed here.

### Client (`.env.local`)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_APP_URL` | Public URL of the client (also used as the Better Auth base URL and JWT issuer) |
| `NEXT_PUBLIC_API_URL` | Public URL of the Express server |
| `BETTER_AUTH_SECRET` | Secret used by Better Auth |
| `MONGODB_URL` | MongoDB connection string |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `IMGBB_API_KEY` | ImgBB API key (used by the server-side upload route) |

### Server (`.env`)

| Variable | Description |
|---|---|
| `PORT` | Server port (default 5000) |
| `CLIENT_URL` | URL of the client. Used for CORS, as the JWT issuer and for the JWKS URL |
| `MONGODB_URL` | MongoDB connection string (use the same database name as the client) |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_PRICE_ID` | Stripe price ID of the Premium plan |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `IMGBB_API_KEY` | ImgBB API key (menu item images) |

> `CLIENT_URL` must be a single URL without a trailing slash and must match `NEXT_PUBLIC_APP_URL` exactly, otherwise JWT verification fails.

---

## Creating an Admin Account

Admin accounts cannot be created from the public sign-up form. To promote an existing user:

1. Sign up normally with the email you want to use.
2. From the server folder run:

```bash
node scripts/makeAdmin.js admin@example.com
```

3. Log out and log in again so the new role is picked up.

---

## Stripe Setup and Webhook Flow

1. The vendor clicks **Upgrade to Premium**. The server creates a Stripe Checkout Session with the vendor ID in its metadata.
2. The vendor pays on the Stripe page and is redirected to the **Payment Success** page.
3. The success page does **not** activate anything. It only polls the server to see whether the webhook has been processed.
4. Stripe calls `POST /api/stripe/webhook`. The server verifies the signature and then, in this order:
   - saves the payment in the `transactions` collection (idempotent by `stripeSessionId`)
   - sets `subscriptionPlan: "premium"` and `subscriptionExpiresAt` on the vendor
5. Premium is treated as active only while `subscriptionExpiresAt` is in the future.

**Webhook events handled:** `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired`, `checkout.session.async_payment_failed`.

---

## Challenge Requirements: Implementation Notes

### 1. Advanced Search and Sorting

The public menu is served by `GET /api/public/menu` and supports these query parameters:

| Parameter | Example | Behavior |
|---|---|---|
| `search` | `search=margherita` | Case-insensitive match on the item name (input is regex-escaped) |
| `category` | `category=Meat%20Lovers` | Exact match on one of the six allowed categories |
| `location` | `location=dhaka` | Case-insensitive match on the location |
| `sort` | `sort=price_asc` | `newest` (default), `oldest`, `price_asc`, `price_desc` |
| `page`, `limit` | `page=2&limit=12` | Pagination (limit is capped at 50) |

Only items with `status: "approved"` that are not hidden by an admin are returned. Non-string query values are rejected with `400` to block operator injection.

**Example**

```
GET /api/public/menu?search=pizza&category=Classic%20Pizzas&sort=price_desc&page=1&limit=12
```

On the client, the category lives in the URL (`/menu?category=...`), so links from the homepage, footer and browser reloads all keep the filter. Search and location are debounced by 300 ms.

### 2. JWT Verification Middleware

**Flow**

1. The client calls `authClient.token()` (Better Auth JWT plugin) and sends the token as `Authorization: Bearer <token>`.
2. `verifyToken` (Express middleware):
   1. Rejects requests without a `Bearer` token with **401**.
   2. Verifies the signature against the client's JWKS endpoint (`/api/auth/jwks`) using `jose`, and checks the `issuer`.
   3. Rejects invalid or expired tokens with **401**.
   4. Loads the user from the database, so the **current role and blocked status** are always used (not the values inside the token).
   5. Rejects blocked users with **403**.
3. `verifyRole("admin" | "vendor" | "customer")` allows the request only for the listed roles, otherwise **403**.
4. Controllers also verify resource ownership before any update or delete.

```js
// Example: admin-only router
router.use(verifyToken);
router.use(verifyRole("admin"));
```

---

## API Overview

| Area | Base path | Access |
|---|---|---|
| Public menu | `/api/public/menu` (`/`, `/categories`, `/featured`, `/:id`) | Public |
| Menu management | `/api/menu` | Vendor |
| Orders | `/api/orders`, `/api/vendor/orders` | Customer, Vendor |
| Favorites, addresses, reviews | `/api/favorites`, `/api/addresses`, `/api/reviews` | Authenticated |
| Profile | `/api/profile` (`/me`, `/image`) | Authenticated |
| Subscription | `/api/subscription` (`/checkout`, `/me`, `/session/:id`) | Vendor |
| Stripe webhook | `/api/stripe/webhook` | Stripe only (signature verified) |
| Admin | `/api/admin` (`/stats`, `/users`, `/menu-items`, `/transactions`, `/orders`, `/activity-logs`) | Admin |

Status codes: `401` for missing or invalid authentication and `403` for insufficient permission.

---

## Security

- Secrets are loaded from environment variables. `.env` files are git-ignored
- Server-side role checks on every protected endpoint (hiding links in the UI is never relied on)
- User IDs and roles sent by the client are never trusted
- `role`, `isBlocked` and subscription fields cannot be changed through profile updates
- Premium access is granted only by a signature-verified Stripe webhook
- Admins cannot edit payment records
- Request input is validated on the server, and search input is regex-escaped

---

## Deployment

- **Client and server:** Vercel (two separate projects)
- Add every variable from [Environment Variables](#environment-variables) in the Vercel project settings, then **redeploy**
- Stripe: create a webhook endpoint at `https://YOUR-SERVER-URL/api/stripe/webhook` with the four events listed above, and use its signing secret as `STRIPE_WEBHOOK_SECRET`
- Google Cloud Console: add `https://YOUR-CLIENT-URL/api/auth/callback/google` to the **Authorized redirect URIs**
- MongoDB Atlas: allow network access from Vercel (`0.0.0.0/0`)

---

## Notes

- Accounts created with **Google** are Customer accounts by default. To register as a Vendor, sign up with email and choose the Vendor role. *(Edit this line if Google vendor sign-up works in your build.)*

---

<div align="center">

Built by **Ismail Hasan Takid** · CSE, Dhaka International University

</div>