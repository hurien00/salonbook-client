# SalonBook — Client Side

SalonBook is a role-based salon appointment booking platform where customers can browse salon services, filter and search offerings, request appointments, manage bookings, and pay for confirmed appointments via Stripe, while administrators manage services, appointments, registered users, and payment transactions[cite: 1, 2, 3].


## Important Features

- **Public Salon Discovery:** Responsive Home page (banner, featured active services, service categories, and an additional custom section) and Browse Services page with search by service name, category filtering, and sorting by price[cite: 7, 8, 9, 20].
- **Authentication & Role Access:** Sign Up, Sign In, and Google OAuth flows using Better Auth, with role-based redirection and route protection for Customers and Admins[cite: 10, 11].
- **Service Details & Booking:** Dynamic `/services/[id]` page showing service details and an appointment request form (date, predefined time slot, and optional message) for authenticated customers on active services[cite: 9, 16, 17].
- **Customer Dashboard:** Overview statistics, appointment history with cancel option for pending requests, Stripe Checkout flow for confirmed appointments, payment status/history, and profile management[cite: 12, 13, 17, 18].
- **Admin Dashboard:** Overview metrics, full service CRUD and active/inactive status toggle with image upload, appointment confirmation/cancellation, user blocking/unblocking, transaction monitoring, and profile management[cite: 13, 14, 15, 16, 18].
- **UX & Feedback:** Responsive layout across desktop, tablet, and mobile, loading states, error handling, and toast notifications[cite: 18, 19].

## Technology Stack

- **Framework & Language:** Next.js, TypeScript / JavaScript[cite: 2, 3]
- **Authentication:** Better Auth (including Google OAuth)[cite: 3, 10, 11]
- **Payments:** Stripe Checkout[cite: 2, 17]
- **Image Hosting:** ImgBB[cite: 3]
- **API Communication:** REST API[cite: 2, 3]

## Authentication (Better Auth JWT)

The Next.js app hosts Better Auth with the `jwt()` plugin. Signed-in browsers can fetch a short-lived JWT from `GET /api/auth/token`; `lib/auth-client.ts` caches it in memory and `lib/api.tsx` sends it to the Express API as `Authorization: Bearer <token>`. The API also accepts the session cookie as a fallback. Tokens are refreshed once automatically after a `401`.

Set these variables in `.env` (the same JWT values must be used by the server):

| Variable | Default | Purpose |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | — | Shared Better Auth signing secret |
| `BETTER_AUTH_URL` | `http://localhost:3000` | Public auth server origin |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | — | Optional; set when the auth server is on a different origin than the app |
| `BETTER_AUTH_DB_URI` | — | MongoDB URI for Better Auth (`salonbookdb`) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | — | Google OAuth credentials |
| `JWT_ISSUER` | `salonbook` | JWT `iss` claim |
| `JWT_AUDIENCE` | `salonbook-api` | JWT `aud` claim |
| `JWT_EXPIRATION` | `15m` | Access-token lifetime |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000` | Express API base URL |
| `NEXT_PUBLIC_IMGBB_API_KEY` | — | ImgBB image uploads |
| `STRIPE_SECRET_KEY` | — | Stripe Checkout |

## Installation Instructions

1. Clone the client repository:
   ```bash
   git clone YOUR_CLIENT_REPO_URL
   cd <client-project-folder>

# Next.js template

This is a Next.js template with shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```
