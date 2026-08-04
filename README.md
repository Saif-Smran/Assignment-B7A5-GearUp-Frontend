# GearUp Frontend

GearUp is a Next.js frontend for a sports and outdoor equipment rental platform. It supports public browsing, customer checkout, provider inventory and order management, and admin moderation dashboards.

## Stack

- Next.js App Router (Next.js 16 / React 19)
- TypeScript
- Tailwind CSS
- Lucide React icons
- Sonner for toast notifications

## Features

- **Public Gear Catalog**: Public gear browsing with search, price filters, category tabs, and detailed item pages.
- **Customer Portal**: Cart management, rental window selection, Stripe checkout redirect flow, and profile access.
- **Provider Management**: Inventory creation/editing, gear listings overview, and order status update flow.
- **Admin Moderation**: Platform overview metrics, user status management (Active/Blocked), gear inventory audit, and global rental ledger.
- **Loading UI Fallbacks**: Suspense-backed loading screens (`loading.tsx`) with animated compass spinners and grid skeleton placeholders during server/client data fetching.
- **Dynamic Page & Header Titles**: Route-aware document `<title>` management (`%s | GearUp`) and real-time top navigation header title indicators.
- **Protected Routes & Security**: Auth guard middleware, local storage/cookie token sync, and role-based redirect protection.
- **Error Boundaries**: Global error fallback (`app/error.tsx`) and custom 404 page (`app/not-found.tsx`).

## Setup

Install dependencies:

```bash
pnpm install
```

Run the dev server:

```bash
pnpm dev
```

Build for production:

```bash
pnpm build
```

Run lint:

```bash
pnpm lint
```

## Environment Variables

Create a `.env.local` file and point the frontend at your backend API.

```bash
NEXT_PUBLIC_AUTH_API_BASE_URL=https://b7-a4.vercel.app
NEXT_PUBLIC_BACKEND_URL=https://b7-a4.vercel.app
```

## Important Routes

- `/` Public landing page
- `/browse` Gear catalog
- `/browse/[id]` Gear details
- `/login` and `/register` Auth pages
- `/me` Authenticated user profile
- `/dashboard` Customer dashboard & cart
- `/payment` Checkout redirect page
- `/payment/success` & `/payment/cancel` Payment status handlers
- `/dashboard/provider` Provider overview dashboard
- `/dashboard/provider/gear` Add / edit gear listing
- `/dashboard/provider/gear/listings` Provider gear inventory
- `/dashboard/provider/orders` Provider rental orders
- `/dashboard/admin` Admin overview dashboard
- `/dashboard/admin/users` User moderation
- `/dashboard/admin/gear` Gear catalog audit
- `/dashboard/admin/rentals` Global rental ledger

## Notes

- Authentication is stored in browser localStorage and mirrored into cookies so middleware can protect routes.
- Payment success and cancel pages are handled in the app router under `/payment/success` and `/payment/cancel`.
- Loading screens (`app/loading.tsx`, `app/(public)/loading.tsx`, `app/(auth)/loading.tsx`) ensure zero flicker while fetching data across Server and Client Components.
- Dynamic page title hooks (`useDynamicTitle`) and layout metadata templates keep tab titles and navbar indicators synchronized on every route navigation.
