# GearUp API Integration & Endpoints Reference

This document maps all frontend pages, components, and client services in **GearUp** to their corresponding backend endpoints, HTTP methods, authorization requirements, payload contracts, loading states, and dynamic title handlers.

---

## 1. Environment & API Configuration

| Variable | Target Backend | Default URL | Description |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_AUTH_API_BASE_URL` | Auth Microservice | `https://b7-a4.vercel.app` | Base URL for user authentication, registration, session management, and profile endpoints. |
| `NEXT_PUBLIC_BACKEND_URL` | Main Gear & Operations Backend | `https://b7-a4.vercel.app` | Base URL for gear catalog, rental creation, payment intent processing, provider dashboard, and admin APIs. |

---

## 2. API Endpoint to Frontend Component Mapping

| Domain | Backend Endpoint | Method | Frontend Component / Page | File Location | Purpose & Function |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Auth** | `/api/auth/login` | `POST` | `LoginPage` | [`app/(auth)/login/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/login/page.tsx) | Authenticates user credentials, writes token session to localStorage & cookies. |
| **Auth** | `/api/auth/register` | `POST` | `RegisterPage` | [`app/(auth)/register/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/register/page.tsx) | Registers a new Customer or Provider account. |
| **Auth** | `/api/auth/refresh-token` | `POST` | `MePage` / `auth.ts` | [`app/(auth)/me/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/me/page.tsx) | Obtains a fresh access token using a valid refresh token. |
| **Auth** | `/api/auth/me` | `GET` | `MePage`, `Navbar` | [`app/(auth)/me/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/me/page.tsx) | Fetches current user profile details using Bearer token authentication. |
| **Auth** | `/api/auth/me` | `PUT` | `MePage` | [`app/(auth)/me/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/me/page.tsx) | Updates user profile information (Name, Email, Phone). |
| **Gear** | `/api/gear` | `GET` | `BrowsePage`, `BrowseCatalog`, `GearCard` | [`app/(public)/browse/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(public)/browse/page.tsx) | Fetches public gear catalog with optional search, price, and category filters. |
| **Gear** | `/api/gear/[id]` | `GET` | `GearDetailPage` | [`app/(public)/browse/[id]/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(public)/browse/[id]/page.tsx) | Fetches single gear item details, stock availability, and customer reviews. |
| **Gear** | `/api/gear/categories` | `GET` | `BrowseCatalog` | [`app/(public)/_components/browse-catalog.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(public)/_components/browse-catalog.tsx) | Fetches active gear categories for catalog filter navigation. |
| **Rentals** | `/api/rentals` | `POST` | `PaymentPage` | [`app/(auth)/payment/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/payment/page.tsx) | Creates a rental order from items in the customer's cart. |
| **Rentals** | `/api/rentals/user/[userId]` | `GET` | `CustomerDashboardPage` | [`app/(auth)/dashboard/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/dashboard/page.tsx) | Retrieves all rental orders placed by the customer. |
| **Payments** | `/api/payments/create` | `POST` | `PaymentPage` | [`app/(auth)/payment/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/payment/page.tsx) | Creates a Stripe checkout payment intent and returns the checkout redirect URL. |
| **Provider** | `/api/provider/gear` | `GET` | `ProviderListingsPage` | [`app/(auth)/dashboard/provider/gear/listings/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/dashboard/provider/gear/listings/page.tsx) | Retrieves inventory items owned by the authenticated Provider. |
| **Provider** | `/api/provider/gear` | `POST` | `ProviderGearPage` | [`app/(auth)/dashboard/provider/gear/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/dashboard/provider/gear/page.tsx) | Creates a new gear listing for the provider's inventory. |
| **Provider** | `/api/provider/gear/[id]` | `PUT` | `ProviderGearPage` | [`app/(auth)/dashboard/provider/gear/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/dashboard/provider/gear/page.tsx) | Updates an existing gear listing owned by the provider. |
| **Provider** | `/api/provider/gear/[id]` | `DELETE` | `ProviderListingsPage` | [`app/(auth)/dashboard/provider/gear/listings/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/dashboard/provider/gear/listings/page.tsx) | Deletes a gear listing from the provider's inventory. |
| **Provider** | `/api/provider/orders` | `GET` | `ProviderOrdersPage` | [`app/(auth)/dashboard/provider/orders/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/dashboard/provider/orders/page.tsx) | Retrieves rental orders associated with the provider's items. |
| **Provider** | `/api/provider/orders/[id]` | `PATCH` | `ProviderOrdersPage` | [`app/(auth)/dashboard/provider/orders/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/dashboard/provider/orders/page.tsx) | Updates fulfillment status of an order (`CONFIRMED`, `PICKED_UP`, etc.). |
| **Admin** | `/api/admin/users` | `GET` | `AdminUsersPage` | [`app/(auth)/dashboard/admin/users/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/dashboard/admin/users/page.tsx) | Retrieves all user accounts in the platform registry for moderation. |
| **Admin** | `/api/admin/users/[id]` | `PATCH` | `AdminUsersPage` | [`app/(auth)/dashboard/admin/users/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/dashboard/admin/users/page.tsx) | Moderates account status (`ACTIVE` / `BLOCKED`). |
| **Admin** | `/api/admin/gear` | `GET` | `AdminGearPage` | [`app/(auth)/dashboard/admin/gear/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/dashboard/admin/gear/page.tsx) | Retrieves overall platform gear catalog inventory and review metrics. |
| **Admin** | `/api/admin/rentals` | `GET` | `AdminRentalsPage` | [`app/(auth)/dashboard/admin/rentals/page.tsx`](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/dashboard/admin/rentals/page.tsx) | Retrieves the global rental ledger across all customers and providers. |

---

## 3. Detailed Endpoint Contracts

### 3.1 Authentication Services (`lib/auth.ts`)

#### Login User
- **Endpoint**: `POST /api/auth/login`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "securepassword"
  }
  ```
- **Response**: `AuthSession` envelope containing `user` details and `accessToken` / `refreshToken`.

#### Register User
- **Endpoint**: `POST /api/auth/register`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "securepassword",
    "phone": "+1234567890",
    "role": "CUSTOMER" // or "PROVIDER"
  }
  ```

#### Fetch Current User Profile
- **Endpoint**: `GET /api/auth/me`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Response**: `AuthUser` object containing ID, Name, Email, Role, Status, and Phone.

#### Update User Profile
- **Endpoint**: `PUT /api/auth/me`
- **Headers**: `Authorization: Bearer <accessToken>`, `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+1234567890"
  }
  ```

---

### 3.2 Public Gear Services (`lib/gear.ts`)

#### List Gear Catalog
- **Endpoint**: `GET /api/gear`
- **Query Parameters**: `category`, `minPrice`, `maxPrice`, `brand`, `name`
- **Response**: Array of `GearItem` objects.

#### Get Single Gear Item
- **Endpoint**: `GET /api/gear/[id]`
- **Response**: `GearItem` object with images, pricing, available quantity, and reviews.

---

### 3.3 Orders & Payments Services (`lib/payments.ts`)

#### Create Rental Order
- **Endpoint**: `POST /api/rentals`
- **Headers**: `Authorization: Bearer <accessToken>`, `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "items": [
      {
        "gearItemId": "gear-123",
        "quantity": 1,
        "startDate": "2026-08-10",
        "endDate": "2026-08-15"
      }
    ]
  }
  ```

#### Create Payment Intent
- **Endpoint**: `POST /api/payments/create`
- **Headers**: `Authorization: Bearer <accessToken>`, `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "rentalOrderId": "order-456",
    "provider": "STRIPE"
  }
  ```
- **Response**: `{ checkoutUrl: "https://checkout.stripe.com/c/pay/...", checkoutSessionId: "cs_123" }`

---

### 3.4 Provider Inventory & Orders (`lib/provider.ts`)

#### Create / Update Provider Gear
- **Endpoints**: `POST /api/provider/gear` | `PUT /api/provider/gear/[id]`
- **Headers**: `Authorization: Bearer <accessToken>`, `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "name": "Mountain Bike Pro",
    "description": "High performance full-suspension bike",
    "brand": "Trek",
    "category": "CYCLING",
    "pricePerDay": 45,
    "quantityTotal": 3,
    "images": ["https://example.com/bike.jpg"]
  }
  ```

#### Update Provider Order Status
- **Endpoint**: `PATCH /api/provider/orders/[id]`
- **Headers**: `Authorization: Bearer <accessToken>`, `Content-Type: application/json`
- **Request Body**: `{ "status": "CONFIRMED" }` (or `PICKED_UP`, `RETURNED`, `CANCELLED`)

---

### 3.5 Admin Moderation Services (`lib/admin.ts`)

#### Update User Status
- **Endpoint**: `PATCH /api/admin/users/[id]`
- **Headers**: `Authorization: Bearer <accessToken>`, `Content-Type: application/json`
- **Request Body**: `{ "status": "BLOCKED" }` (or `ACTIVE`)

---

## 4. UI Error Handling Architecture

GearUp uses a multi-layered, user-friendly error handling design system:

1. **Toast Notifications (`sonner`)**:
   - Every API error (network failures, 4xx/5xx status codes, auth rejections) triggers an immediate high-chroma `toast.error(message)` notification in the top-right corner.
   - Successful actions trigger `toast.success(message)`.

2. **Structured Inline Form Errors**:
   - Form field validation errors (Zod / custom rules) highlight specific inputs with high-contrast red borders, field-level error text in `label-caps` font, and container shake animations (`animate-auth-shake`).

3. **Global & Route Error Boundaries (`app/error.tsx`)**:
   - Catches unexpected runtime or rendering errors.
   - Renders a clean fallback UI with "Try again" (reset trigger) and "Go home" navigation buttons.

4. **Custom 404 Page (`app/not-found.tsx`)**:
   - Handles missing gear items or bad route URLs gracefully without crashing application state.

---

## 5. Loading Fallbacks & Dynamic Page Title Subsystem

### 5.1 Loading Fallbacks (`loading.tsx`)
- **Global Fallback ([app/loading.tsx](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/loading.tsx))**: Automatically rendered by Next.js Suspense during initial page load or route transition. Features a centered backdrop glass container, animated compass logo spinner, and pulse shimmer line.
- **Public Route Fallback ([app/(public)/loading.tsx](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(public)/loading.tsx))**: Displays a grid skeleton layout matching the gear catalog card structure.
- **Auth Route Fallback ([app/(auth)/loading.tsx](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/(auth)/loading.tsx))**: Displays a specialized loading state while resolving authentication sessions and profile data.
- **Reusable Loading Components ([components/shared/loading-spinner.tsx](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/components/shared/loading-spinner.tsx))**: Exposes `LoadingSpinner`, `LoadingPageFallback`, and `LoadingGridSkeleton` for client component fetching states.

### 5.2 Dynamic Title Management (`components/shared/dynamic-header.tsx`)
- **Browser `<title>` Metadata**: Configured at root layout ([app/layout.tsx](file:///d:/NEXT%20LEVEL%20WEB%20DEVELOPMENT/Assignment/b7a5/app/layout.tsx)) with title template `%s | GearUp`.
- **Dynamic Title Hook (`useDynamicTitle`)**: Used in client components to update `document.title` on mount/route transition (e.g. `Log In | GearUp`, `Customer Dashboard | GearUp`, `User Management | GearUp`).
- **Dynamic Header Badge (`DynamicHeaderTitle`)**: Displays a real-time route location badge inside the top navigation header bar next to the GearUp logo.
