# Food Mate Frontend — Bug Audit Report

## Overview
Full-stack frontend audit of the **Food Mate** customer website (`Next.js 16.4.6` App Router + TypeScript + Tailwind CSS v4) against the live **Core PHP + PDO (`Panda_API`)** backend.

---

## Issues Discovered & Fixed

### 1. Duplicate React Key Warning (`Encountered two children with the same key, '9'`)
- **Root Cause:** Live `GET /restaurants_nearby.php` returns duplicate restaurant rows (`id: 9` "Foodiora" and `id: 16` "my restaurant" appear twice in the JSON array), likely from a SQL `JOIN` without `DISTINCT` or `GROUP BY r.id`.
- **Fix:** Preserved all returned restaurants and their original `restaurant.id` business identifiers without dropping items or mutating IDs. Added deterministic, occurrence-scoped React keys (`restaurant-${id}` / `restaurant-${id}-dup-${count}`) in `RestaurantListingClient.tsx`, `src/app/page.tsx`, and `SearchClient.tsx`.

### 2. Raw JSON / Crash on Restaurant Opening Hours (`restaurant.hours`)
- **Root Cause:** Live `Panda_API` returns `hours` as a per-day object (either `{ monday: "09:00-23:00||open" }` or `{ monday: { closed: false, ranges: " " } }`) rather than a plain string. Rendering `{restaurant.hours}` directly in JSX caused React object-rendering errors / raw JSON display.
- **Fix:** Created `src/lib/hours.ts` (`formatOpeningHours`) to safely parse string, JSON-string, and per-day object formats into readable 12-hour schedules (e.g., `Monday: 09:00 AM to 11:00 PM`, `Closed`, or `Open (hours not specified)`), with an expandable 7-day schedule in `RestaurantDetailClient.tsx`.

### 3. `restaurant.categories` Object Array Crash Risk
- **Root Cause:** Live `restaurants_get.php` returns `categories` as `[{ id, name, image }]` objects, while `RestaurantListingClient.tsx` and `discovery.service.ts` previously assumed `string[]` and called `.toLowerCase()`.
- **Fix:** Updated `Restaurant` type in `src/types/index.ts` and normalized category extraction in `RestaurantCard.tsx`, `RestaurantListingClient.tsx`, and `discovery.service.ts`.

### 4. `menu_get.php` Nested Categories Structure
- **Root Cause:** Live `menu_get.php` wraps menu categories inside `res.restaurant.categories[]` rather than a flat top-level `items` array.
- **Fix:** Updated `getRestaurantMenu` in `src/services/discovery.service.ts` to extract items from `res.restaurant.categories[].items` / `menu_items` while preserving flat-array fallback.

### 5. Location Selector & Raw GPS Coordinates
- **Root Cause:** Previous location selector was a basic dropdown and displayed raw coordinates (`Current Location (31.51853, 74.28922)`) on geolocation.
- **Fix:**
  - Built top-aligned Foodpanda-style `LocationModal` (`src/components/location/LocationModal.tsx`) positioned below the header (`pt-16 sm:pt-24`) with backdrop, Escape key, scroll lock, and `animate-modal-drop`.
  - Replaced city list with **Popular locations in Lahore** (`Gulberg`, `DHA`, `Johar Town`, `Model Town`, `Bahria Town`) in a single horizontal row on desktop and scrollable row on mobile.
  - Added `reverseGeocodeLocation` (`src/services/location.service.ts`) via OpenStreetMap Nominatim so `"Locate me"` resolves a human-readable locality/street, and never displays raw lat/lng coordinates to customers.

### 6. Excessive Spacing, Header Height & 3-Column Restaurant Grid
- **Fix:** Compacted header (`h-14`), hero, section spacing, cards, and footer; updated Featured Restaurants, Restaurant Listing, Search Results, and Favorites to a 4-column desktop grid (`xl:grid-cols-4`). Added Favorites (`FavoritesContext`, heart button on `RestaurantCard`, and `/favorites` page).

### 7. Order Placement & Tracking (`item_name` null, `track_order.php` 404, `total_amount` zero)
- **Root Cause:** `add_orders.php` requires `item_name` per item; `track_order.php` and `calculate_checkout.php` return `404 Not Found` on `foodmate.pk`; `delivery_price: 0` triggered `??` fallback to `0` instead of `item.price`.
- **Fix:** Sent `item_name`, `name`, `price`, `subtotal`, `total_amount` in `add_orders.php`; resolved order details via `get_order_customer.php`; fixed `delivery_price > 0` check in `FoodItemCard.tsx` and `FoodDetailModal.tsx`.

### 8. Cart Auto-Open & Restaurant Switching
- **Fix:** `CartContext.tsx` & `CartDrawer.tsx` now auto-open the right-side drawer on same-restaurant additions and show the `"Start a new order?"` modal (`Keep Current Cart` / `Clear Cart & Add Item`) without opening the drawer when switching restaurants.

---

## Remaining Backend Dependencies
- `GET /restaurants_nearby.php` should be updated in PHP/SQL (`DISTINCT` or `GROUP BY r.id`) to eliminate duplicate restaurant rows at the source.
- Optional dedicated reverse-geocoding endpoint in `Panda_API` if you prefer not to rely on client-side OpenStreetMap Nominatim calls.
