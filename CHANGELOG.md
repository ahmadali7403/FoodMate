# Changelog

## [0.3.0] — Production Quality Pass, Cart UX, Typography & Performance
### Added
- `PERFORMANCE_REPORT.md`: Documented baseline vs. post-optimization measurements and caching strategy.
- `src/app/icon.tsx`: Branded rounded-corner PNG favicon (`FM` emblem).

### Changed
- **Cart Experience (`CartContext.tsx`, `CartDrawer.tsx`, `FoodItemCard.tsx`, `FoodDetailModal.tsx`, `cart/page.tsx`):**
  - Automatically opens the right-side `CartDrawer` (`animate-drawer-slide`) when adding items from the same restaurant.
  - Enforces exact single-restaurant switching confirmation (`"Start a new order?"` with `"Keep Current Cart"` and `"Clear Cart & Add Item"`), without opening the drawer prematurely.
  - Added Escape key close, body scroll lock, delivery fee display when provided, and synchronized totals.
- **Typography & Icons (`layout.tsx`, `globals.css`, `Header.tsx`, `profile/page.tsx`, `orders/page.tsx`):**
  - Unified typography on `Plus Jakarta Sans` (`400`–`800`).
  - Standardized icons to `UserRound` (profile), `ReceiptText` (orders), `ShoppingCart` (cart), `MapPin` (location), `Heart` (favorites).
- **Real Backend Data Only (`.env.local`, `.env.example`, `src/config/api.ts`):** Disabled mock fallback by default (`NEXT_PUBLIC_ENABLE_MOCK_FALLBACK=false`).
- **Checkout & Orders (`orders.service.ts`, `checkout/page.tsx`, `orders/[orderNumber]/page.tsx`):**
  - Sent `item_name`, `name`, `price`, `subtotal`, `total_amount` in `add_orders.php` payload.
  - Resolved order details via `get_order_customer.php` when `track_order.php` returns 404, and handled `item_name` / `line_total` fields.
- **Footer (`Footer.tsx`):** Redesigned dark commercial footer with `"Designed and developed by IT GENESIS"`.

## [0.2.0] — UI/UX Redesign, Location Modal & Bug Audit
### Added
- `src/components/location/LocationModal.tsx`: Top-aligned Foodpanda-style delivery location modal with `"Street, Area or Postal Code"` input, `"Locate me"` geolocation button, and 5 Lahore localities (`Gulberg`, `DHA`, `Johar Town`, `Model Town`, `Bahria Town`) in one desktop row.
- `src/services/location.service.ts`: Reverse-geocoding service (`reverseGeocodeLocation`) ensuring raw GPS coordinates are never shown to customers.
- `src/lib/hours.ts`: Reusable opening-hours formatter (`formatOpeningHours`) supporting string, JSON-string, and per-day object formats.
- `src/context/FavoritesContext.tsx` & `src/app/favorites/page.tsx`: Customer favorites persistence and `/favorites` page with `/wishlist.php` sync when signed in.

### Changed
- Compacted `Header.tsx` (`h-14`) with `"New address · Select your address"` trigger, search bar, account dropdown, `EN` language selector, favorites badge, and cart badge.
- Updated Featured Restaurants (`/`), `/restaurants`, `/search`, and `/favorites` to 4-column desktop grids (`xl:grid-cols-4`) and reduced excessive vertical spacing across all sections.
- Updated `RestaurantDetailClient.tsx` with explicit `"All Restaurants"` back navigation, favorite toggle, and formatted weekly opening hours.
- Fixed duplicate React keys in `RestaurantListingClient.tsx`, `src/app/page.tsx`, and `SearchClient.tsx` using deterministic occurrence-scoped keys.
- Updated `getRestaurantMenu` in `src/services/discovery.service.ts` to parse nested `restaurant.categories[]` from `menu_get.php`.

## [0.1.0] — Initial Next.js Setup
- Initialized Next.js 16.4.6 + TypeScript + Tailwind CSS v4 customer-facing Food Mate website.
