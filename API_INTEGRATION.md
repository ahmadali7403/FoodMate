# Food Mate — Backend API Integration (`Panda_API`)

This frontend integrates with the existing **Core PHP + PDO (`Panda_API`)** backend.

## Base URL & Authentication

- **Production:** `https://foodmate.pk/fooddashboard/Panda_API/API`
- **Local (XAMPP):** `http://localhost/fooddashboard/Panda_API/API`
- **Auth Mechanism:** Token-based (`Authorization: Bearer <token>` returned in `user.token` from `/signin.php` and `/verify_otp.php`).
- **Customer-Only Enforcement:** `src/services/auth.service.ts` and `src/context/AuthContext.tsx` reject any non-`customer` role.

## Connected Endpoints

### Discovery & Menus (`src/services/discovery.service.ts`)
- `GET /categories.php`
- `GET /banner_api.php?lat=&lng=&radius=`
- `GET /restaurants_nearby.php?lat=&lng=&radius=`
- `GET /get_top_restaurants.php?lat=&lng=&radius=`
- `GET /restaurants_by_category.php?category_id=&lat=&lng=`
- `GET /offers.php` (`/get_offers.php`)
- `GET /restaurants_get.php?id=`
- `GET /menu_get.php?restaurant_id=`
- `GET /get_popular_items.php?restaurant_id=`
- `GET /search.php?query=&lat=&lng=`
- `GET /get_restaurant_reviews.php?restaurant_id=`

### Customer Authentication (`src/services/auth.service.ts`)
- `POST /signup.php` (`role: "customer"`)
- `POST /signin.php`
- `POST /signin_otp.php`
- `POST /verify_otp.php`
- `POST /forgot_password.php`
- `POST /reset_password.php`
- `POST /logout.php`

### Checkout & Orders (`src/services/orders.service.ts`)
- `POST /calculate_checkout.php` (Bearer token required)
- `POST /add_orders.php` (Bearer token required, `payment_method: "Cash on Delivery"`)
- `GET /get_order_customer.php?customer_id=`
- `GET /track_order.php?order_number=`
- `POST /cancel_order.php` (`actor_role: "customer"`)
- `GET /get_vouchers.php`

### Profile & Saved Addresses (`src/services/profile.service.ts`)
- `GET /profile_get.php?id=`
- `POST /update_profile.php`
- `GET /get_addresses.php?customer_id=`
- `POST /save_address.php`
- `POST /delete_address.php`
- `POST /set_default_address.php`

## Notes & Fallbacks

- When `NEXT_PUBLIC_ENABLE_MOCK_FALLBACK=true` and the PHP API is unreachable (e.g., offline local development), public discovery pages fall back to `src/mocks/foodmate-data.ts` and display a clear preview banner (`MockModeNotice`).
- Order placement (`POST /add_orders.php`) and checkout quote (`POST /calculate_checkout.php`) never fake backend confirmation—they require a live response from `Panda_API`.
- Endpoints not yet wired into UI views (optional future enhancements): `/wishlist.php`, `/chat.php`, `/add_restaurant_review.php`, `/get_brands.php`, `/new_restaurants_get.php`.
- **Missing / 404 Endpoints Observed on Live Server (`foodmate.pk`):**
  - `POST /calculate_checkout.php` currently returns `404 Not Found` (without CORS headers). Checkout gracefully falls back to displaying item subtotal and relies on `POST /add_orders.php` for authoritative server-side tax, delivery fee, and discount calculation.
  - `GET /track_order.php` currently returns `404 Not Found`. `trackOrderByNumber` in `src/services/orders.service.ts` resolves orders directly from `GET /get_order_customer.php?customer_id=...`.
- **Known Backend Data Issue (`GET /restaurants_nearby.php`):** The live PHP backend currently returns duplicate restaurant rows (e.g., `id: 9` "Foodiora" and `id: 16` "my restaurant" appear twice in the `restaurants` array, likely due to a SQL `JOIN` without `DISTINCT` or `GROUP BY r.id`). The frontend preserves all returned items and their original `restaurant.id` business identifiers while assigning deterministic occurrence-scoped React keys in `RestaurantListingClient.tsx`. Backend SQL should be updated with `DISTINCT` / `GROUP BY r.id` to eliminate duplicate rows at the source.
