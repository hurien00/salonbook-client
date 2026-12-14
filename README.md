# SalonBook - Client

SalonBook is a role-based salon appointment booking platform. Customers browse services, request appointments, pay for confirmed bookings through Stripe, and manage their visits. Administrators manage services, appointments, users, and payment transactions.

- Client repository: <https://github.com/hurien00/salonbook-client>
- Server repository: <https://github.com/hurien00/salonbook-server>
- Live site: <https://salonbook-client-ten-iota.vercel.app>
- Live API: <https://salonbook-server-sable-omega.vercel.app>
- Local app: <http://localhost:3000>
- Local API: <http://localhost:5000>

> Deployment note: production URLs are environment-driven. Set `BETTER_AUTH_URL` to the deployed client URL and `API_PROXY_TARGET` to the deployed API URL. Every API call then flows through the same-origin `/server-api` rewrite, so Better Auth cookies work even when the API lives on another domain.

## Assignment 9 Submission

| Item | Value |
| --- | --- |
| Admin email | `admin@gmail.com` |
| Admin password | `Abcde1\` |
| Live site | <https://salonbook-client-ten-iota.vercel.app> |
| Client repository | <https://github.com/hurien00/salonbook-client> |
| Server repository | <https://github.com/hurien00/salonbook-server> |

## Tech Stack

- **Framework:** Next.js 16 (App Router) with React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **Auth:** Better Auth (email/password, Google OAuth, JWT plugin)
- **Database:** MongoDB (via Better Auth's Mongo adapter)
- **Payments:** Stripe Checkout (session created by the Express API)
- **Images:** ImgBB direct uploads
- **UI:** lucide-react icons, sonner toasts

## Features

### Public experience

- Home page with a hero banner, featured active services, database-driven service categories, and salon highlights.
- Browse services with search by name, category filtering, and price sorting.
- Service detail page with full information and an appointment request form (sign-in required).
- Custom 404 (`not-found.tsx`) and global error (`error.tsx`) boundaries.

### Authentication and roles

- Email/password sign up and sign in, plus Google OAuth.
- Passwords must be at least 6 characters and include one uppercase and one lowercase letter. The same rule is enforced by Better Auth on the server.
- Signup accepts a profile photo either as an ImgBB file upload **or** as an image URL.
- Public signup is always a customer; admin accounts are provisioned by the server seed script.
- After sign-in, admins are redirected to `/dashboard/admin` and customers to `/dashboard/customer`. An explicit internal `redirect` query parameter still wins, and Google OAuth returns through `/dashboard` so the role redirect always applies.
- `/dashboard` resolves the current role and forwards to the correct console.
- Dashboard layout blocks signed-out users, blocked accounts, and customers who try to open admin pages.
- Blocked accounts are rejected when the session is created, so they cannot sign in at all (not just get bounced from a dashboard).
- Navbar and dashboard sidebar read from `AuthContext`, so name/photo changes appear immediately after a profile update.

### Customer dashboard

- Overview statistics, appointment history, and cancellation of pending requests.
- Stripe Checkout for confirmed, unpaid appointments.
- Payment history page listing webhook-verified transactions.
- Profile editing with name, phone, and either an ImgBB image upload or an image URL.
- Payment success and cancel result pages.

### Admin console

- Statistics dashboard with retryable error state.
- Service management with creation, editing, deletion, a one-click active/inactive toggle, and ImgBB image uploads.
- A dedicated **Add Service** sidebar shortcut (`/dashboard/admin/services?action=new`) separate from **Manage Services**.
- Appointment confirmation and cancellation.
- User listing with block/unblock.
- Transactions table showing customer, service, appointment date, amount, **currency**, Stripe session id, status, and date.
- All destructive actions use a custom `ConfirmDialog` instead of native `confirm()`.

## Authentication Flow

1. Better Auth runs inside this Next.js app at `/api/auth`.
2. The JWT plugin returns a short-lived JWT (`set-auth-jwt`) with session responses and exposes `GET /api/auth/token`.
3. `lib/auth-token.ts` caches the JWT in memory only (never `localStorage`).
4. `lib/api.tsx` sends `Authorization: Bearer <jwt>` on every API request and retries once after refreshing on `401`.
5. The Express API verifies the JWT with the shared issuer, audience, and secret, then re-reads the user from MongoDB so role changes and blocks apply immediately.

The session cookie remains a same-origin fallback. In production, the `/server-api` rewrite keeps browser requests on the client origin, so cookies are not treated as third-party cookies.

## Environment Variables

Copy `.env.example` to `.env.local` (or `.env`) and fill in the values.

| Variable | Required | Description |
| --- | --- | --- |
| `BETTER_AUTH_URL` | Yes | Public origin of this app. |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | No | Public auth origin if auth is hosted separately. |
| `BETTER_AUTH_DB_URI` | Yes | MongoDB connection string shared with the API. |
| `BETTER_AUTH_SECRET` | Yes | Shared secret. Must match the server. |
| `JWT_ISSUER` | No | JWT `iss` claim. Default `salonbook`. |
| `JWT_AUDIENCE` | No | JWT `aud` claim. Default `salonbook-api`. |
| `JWT_EXPIRATION` | No | Access-token lifetime. Default `15m`. |
| `NEXT_PUBLIC_API_URL` | No | Absolute API URL. Leave empty to use the `/server-api` proxy. |
| `API_PROXY_TARGET` | No | API origin used by the Next.js rewrite. Default `http://localhost:5000`. |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Yes | ImgBB key for client-side image uploads. |
| `GOOGLE_CLIENT_ID` | Yes | Google OAuth client id. |
| `GOOGLE_CLIENT_SECRET` | Yes | Google OAuth client secret. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Yes | Stripe publishable key. |
| `STRIPE_SECRET_KEY` | No | Present for compatibility; Checkout sessions are created by the API. |

The JWT variables and `BETTER_AUTH_SECRET` must be identical on the client and server.

## Local Setup

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/hurien00/salonbook-client.git
   cd salonbook-client
   npm install
   ```

2. Create the environment file:

   ```bash
   cp .env.example .env.local
   ```

   Set `BETTER_AUTH_DB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_IMGBB_API_KEY`, and the Google OAuth values. Use the same database and auth secret as the server.

3. Start the API first (from the server repository):

   ```bash
   npm run dev
   ```

4. Seed the admin account if you have not already:

   ```bash
   # in salonbook-server
   npm run seed:admin
   ```

5. Start the client:

   ```bash
   npm run dev
   ```

   Open <http://localhost:3000>.

## Evaluation Admin Credentials

| Field | Value |
| --- | --- |
| Email | `admin@gmail.com` |
| Password | `Abcde1\` |
| Role | `admin` |

Sign in at `/signin`. The app redirects admins to `/dashboard/admin`. The account already exists in the shared Atlas database and is also the default created by `npm run seed:admin` in the server repository when `ADMIN_EMAIL` / `ADMIN_PASSWORD` are unset. The seed script never overwrites an existing password; to reset it, update the credential directly through Better Auth or re-seed a fresh database.

## Main Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Home, featured services, dynamic categories. |
| `/services` | Public | Browse, search, filter, and sort services. |
| `/services/[id]` | Signed in | Service detail and appointment request form. Redirects signed-out visitors to `/signin`; inactive services are admin-only. |
| `/signin`, `/signup` | Public | Authentication. |
| `/dashboard` | Signed in | Role-based redirect to the correct console. |
| `/dashboard/customer` | Customer | Customer overview. |
| `/dashboard/customer/appointments` | Customer | Appointment history and cancellation. |
| `/dashboard/customer/transactions` | Customer | Payment/transaction history. |
| `/dashboard/customer/profile` | Customer | Profile editing and image upload. |
| `/dashboard/admin` | Admin | Admin statistics. |
| `/dashboard/admin/services` | Admin | Service CRUD. |
| `/dashboard/admin/appointments` | Admin | Confirm and cancel appointments. |
| `/dashboard/admin/users` | Admin | User list and block/unblock. |
| `/dashboard/admin/transactions` | Admin | Payment transactions including currency. |
| `/dashboard/admin/profile` | Admin | Admin profile editing. |
| `/payment/success`, `/payment/cancel` | Signed in | Checkout result pages. |
| `/unauthorized`, `/unauthenticated` | Public | Access-denied screens. |

## Project Structure

```
.
|-- app/
|   |-- (auth)/                # Sign in and sign up
|   |-- api/auth/[...all]/     # Better Auth handler
|   |-- dashboard/
|   |   |-- admin/             # Admin console
|   |   |-- customer/          # Customer console
|   |   |-- layout.tsx         # Session and role guard
|   |   `-- page.tsx           # Role-based redirect
|   |-- services/              # Public service pages
|   |-- payment/               # Checkout result pages
|   |-- error.tsx
|   |-- not-found.tsx
|   `-- layout.tsx
|-- components/                # Shared UI sections
|-- context/                   # Auth provider
|-- lib/
|   |-- api.tsx                # API client + ImgBB upload
|   |-- auth.ts                # Better Auth server config
|   |-- auth-client.ts         # Better Auth browser client
|   |-- auth-token.ts          # In-memory JWT cache
|   `-- utils.ts
|-- types/                     # Shared domain types
|-- next.config.ts             # /server-api rewrite
`-- .env.example
```

## Deployment

Both the client and the Express API are deployed on Vercel:

- Client: <https://salonbook-client-ten-iota.vercel.app>
- API: <https://salonbook-server-sable-omega.vercel.app>

The `/server-api` rewrite keeps browser requests same-origin even though the API is a separate Vercel project.

### 1. Deploy the API first

Follow the deployment notes in the [server README](https://github.com/hurien00/salonbook-server#deployment-notes). The server exports the Express app, so Vercel detects it automatically. Note the production origin, for example `https://salonbook-server-sable-omega.vercel.app`.

### 2. Import the client into Vercel

1. Push this repository to GitHub, then in Vercel choose **Add New > Project** and import the repo. Vercel auto-detects Next.js (`npm run build`).
2. Add the environment variables below for the **Production** environment (and Preview if you use it).
3. Deploy, then open the generated URL.
4. In **Project Settings > Deployment Protection**, disable Vercel Authentication (SSO) so the site is publicly reachable.

| Variable | Value |
| --- | --- |
| `BETTER_AUTH_URL` | Deployed client origin, e.g. `https://salonbook-client-ten-iota.vercel.app` |
| `BETTER_AUTH_DB_URI` | Atlas connection string, identical to the API |
| `BETTER_AUTH_SECRET` | Same long random secret as the API |
| `JWT_ISSUER` | `salonbook` |
| `JWT_AUDIENCE` | `salonbook-api` |
| `JWT_EXPIRATION` | `15m` |
| `NEXT_PUBLIC_IMGBB_API_KEY` | ImgBB API key |
| `GOOGLE_CLIENT_ID` | Google OAuth client id |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `API_PROXY_TARGET` | Deployed API origin, e.g. `https://salonbook-server-sable-omega.vercel.app` |

Do not set `NEXT_PUBLIC_API_URL` unless you want direct cross-origin API calls; leaving it empty uses the same-origin proxy.

> `API_PROXY_TARGET` is read by `next.config.ts` at build time, so set it before the first deployment (or redeploy after changing it). `BETTER_AUTH_URL` is read at runtime; redeploy after changing it.

### 3. Finish the third-party callbacks

- In **Google Cloud Console → APIs & Services → Credentials**, edit the OAuth 2.0 Web client and add these **Authorized redirect URIs**:
  - `http://localhost:3000/api/auth/callback/google`
  - `https://salonbook-client-ten-iota.vercel.app/api/auth/callback/google`

  Add the matching **Authorized JavaScript origins** (`http://localhost:3000` and the deployed origin). Without these, Google returns `Error 400: redirect_uri_mismatch` and the "Continue with Google" buttons cannot complete sign-in. If the OAuth consent screen is in **Testing**, add test users or publish the app.
- Register `https://salonbook-server-sable-omega.vercel.app/webhooks/stripe` (or `/api/webhooks/stripe`) in Stripe for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, and `checkout.session.expired`, then set `STRIPE_WEBHOOK_SECRET` on the API project.
- Checkout success and cancel URLs are created by the API and point back to `/payment/success` and `/payment/cancel`.
- The evaluation admin account already exists in the shared Atlas database. To re-seed it, run `npm run seed:admin` in the server repository (see the server README).

### 4. Post-deploy checklist

1. `/api/health` on the API host returns `{"status":"ok"}`.
2. Sign up as a customer, reload the dashboard, and confirm the session persists.
3. Sign in as the admin and load `/dashboard/admin`.
4. Create a service with an ImgBB image, book it as a customer, confirm it as the admin, and pay with a Stripe test card (`4242 4242 4242 4242`). The payment status must change only after Stripe delivers the webhook.

### Why the proxy matters

`next.config.ts` rewrites `/server-api/:path*` to `API_PROXY_TARGET`. The browser only ever talks to the client origin, so Better Auth's session cookie is first-party and survives modern third-party cookie restrictions. API authentication still uses the JWT Bearer token, which works independently of cookies.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server. |
| `npm run build` | Production build. |
| `npm start` | Serve the production build. |
| `npm run lint` | Run ESLint. |
| `npm run typecheck` | Run `tsc --noEmit`. |
| `npm run format` | Format with Prettier. |
