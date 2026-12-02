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
