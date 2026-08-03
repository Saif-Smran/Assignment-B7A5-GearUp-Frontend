# GearUp Frontend

GearUp is a Next.js frontend for a sports and outdoor equipment rental platform. It supports public browsing, customer checkout, provider inventory and order management, and admin moderation dashboards.

## Stack

- Next.js App Router
- React 19
- TypeScript
- Tailwind CSS
- Sonner for toast notifications

## Features

- Public gear browsing with search, filters, and detail pages
- Customer cart, payment redirect flow, and profile access
- Provider inventory and order management screens
- Admin overview, user management, and moderation pages
- Protected routes using middleware and role-aware navigation
- Global error fallback and a custom 404 page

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
- `/dashboard` Customer cart
- `/payment` Checkout redirect page
- `/dashboard/provider` Provider dashboard
- `/dashboard/admin` Admin dashboard

## Notes

- Authentication is stored in browser localStorage and mirrored into cookies so middleware can protect routes.
- Payment success and cancel pages are handled in the app router under `/payment/success` and `/payment/cancel`.
- If a backend response is missing a field that a page expects, the app will show the custom error fallback instead of crashing the route.
