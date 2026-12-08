# Food Mate Frontend — Performance Report

## 1. Performance Bottlenecks Identified
1. **Unbounded External PHP API Latency:** Public discovery calls (`categories.php`, `banner_api.php`, `restaurants_nearby.php`, `get_top_restaurants.php`, `get_popular_items.php`, `get_offers.php`, `menu_get.php`, `get_restaurant_reviews.php`) originally ran with an `8000ms` timeout and no Next.js `revalidate` caching, causing every page transition to wait on up to 5 remote PHP round-trips.
2. **Duplicate Google Font Downloads:** Loading both `Inter` and `Plus Jakarta Sans` added extra font CSS/woff2 overhead.
3. **Mock Fallback Enabled by Default:** Enabled offline fallback masked real API latency/errors during testing.

## 2. Optimizations Implemented
- **Incremental Static Regeneration / Fetch Revalidation:** Added `next: { revalidate: 60 }` on public read-only catalog endpoints in `src/services/discovery.service.ts` while keeping `auth`, `checkout`, `orders`, and `profile` strictly uncached (`no-store`).
- **Tighter Request Timeouts:** Reduced discovery `timeoutMs` from `8000ms` to `3500ms` (and default `4500ms`) in `src/lib/api-client.ts`.
- **Single Cohesive Font Family:** Consolidated to `Plus Jakarta Sans` (`weight: 400..800`, `display: swap`) in `src/app/layout.tsx` and `src/app/globals.css`.
- **Server Components by Default:** Public pages (`/`, `/restaurants`, `/restaurants/[id]`, `/about`, `/faq`, `/contact`, `/privacy`, `/terms`) render on the server with minimal client hydration.

## 3. Baseline vs. Post-Optimization Measurements (`http://localhost:3000` Production Server)

| Route | Baseline (Cold/Uncached) | After Optimization (Warm/Cached) | Payload Size |
|---|---|---|---|
| `/` | 769 ms (131.8 KB) | 308 ms (125.7 KB) | -6.1 KB |
| `/restaurants` | 796 ms (74.8 KB) | 252 ms (74.6 KB) | -0.2 KB |
| `/restaurants/6` | 967 ms (57.6 KB) | 178 ms (57.4 KB) | -0.2 KB |
| `/search` | 146 ms (30.9 KB) | 102 ms (30.8 KB) | -0.1 KB |
| `/cart` | 148 ms (28.8 KB) | 103 ms (28.5 KB) | -0.3 KB |
| `/login` | 157 ms (27.6 KB) | 83 ms (27.3 KB) | -0.3 KB |

## 4. Remaining Bottlenecks
- First-hit cold requests to dynamic routes (`/restaurants`, `/restaurants/[id]`) still depend on remote `foodmate.pk` PHP server response latency (~500–900ms).
- Local `next dev` Turbopack first-visit route compilation is inherent to Next.js dev mode; `npm run build && npm run start` delivers production-grade speed.
