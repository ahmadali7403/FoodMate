# FoodMate Customer Web App (`foodmate.pk`)

FoodMate is a customer-facing Pakistani food delivery web application built with **Next.js 16 (App Router, JavaScript/JSX)**, **Tailwind CSS v4**, **Zustand (persisted)**, **TanStack Query**, **react-hook-form + Zod**, **lucide-react**, and **@react-google-maps/api**.

## Quick Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Environment Variables (`.env.local`)

```env
NEXT_PUBLIC_API_BASE=https://foodmate.pk/fooddashboard/Panda_API/API
NEXT_PUBLIC_USE_MOCK=true
NEXT_PUBLIC_GOOGLE_MAPS_KEY=
```

- **`NEXT_PUBLIC_USE_MOCK=true`** (default in dev): All requests route through `/src/mocks/router.js` backed by `localStorage` (`foodmate_mock_db`). A floating **Mock Controls** panel appears in the bottom-left corner to simulate empty areas, slow network, network errors, and order status transitions.
- **`NEXT_PUBLIC_USE_MOCK=false`**: Routes all API calls via `/src/lib/api/http.js` to `NEXT_PUBLIC_API_BASE` with `Authorization: Bearer <token>`.
- **`NEXT_PUBLIC_GOOGLE_MAPS_KEY`**: Optional Google Maps JS + Places API key. When empty, interactive coordinate-pin and locality-picker fallbacks are used automatically.

## Demo Credentials (Mock Mode)

- **Email**: `ali.khan@email.com`
- **Password**: `123456`

## Architecture & Business Rules

1. **Layered Data Architecture**: UI pages and components never import `/mocks` or call `fetch` directly. All calls go through `/src/lib/api/*` via TanStack Query hooks in `/src/lib/hooks/*`, normalized by `/src/lib/api/mappers.js`.
2. **Server-Computed Totals**: Discounts, 10% tax, delivery fees, and `final_amount` are never computed in the UI; `/checkout` displays quotes returned by `calculate_checkout.php` and `add_orders.php`. Cart totals prior to checkout are labeled **Estimated**.
3. **Payment**: **Cash on Delivery** only.
4. **Customer-Only**: No vendor, rider, or admin dashboards.
5. **Single-Restaurant Cart**: Adding an item from a different kitchen triggers a `"Clear previous cart?"` confirmation modal.

## Assumptions

- Area launch waitlist (`/`) and support messages (`/contact`) are persisted in `localStorage` (`foodmate_launch_waitlist`, `foodmate_contact_messages`) until dedicated PHP endpoints are added.
- Order receipt download/print uses print-optimized `@media print` CSS (`window.print()`).

## Endpoints Unverified Against Live PHP Backend

All endpoints in [`docs/API_MAP.md`](docs/API_MAP.md) currently have `Verified Against Real API = No`, including undocumented shapes (`wishlist.php`, `get_restaurant_reviews.php`, `add_restaurant_review.php`, `chat.php`, `search.php`, `get_vouchers.php`, `track_order.php`). Adjustments for live response variance are isolated inside `/src/lib/api/mappers.js`.
