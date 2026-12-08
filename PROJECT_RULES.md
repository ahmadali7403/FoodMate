# FoodMate Project Rules

## Tech Stack
- Next.js 14+ (App Router), JavaScript (JSX, no TypeScript), Tailwind CSS
- Zustand (persist), TanStack Query, react-hook-form + zod, lucide-react, @react-google-maps/api, Poppins via next/font

## Environment
- `NEXT_PUBLIC_API_BASE=https://foodmate.pk/fooddashboard/Panda_API/API`
- `NEXT_PUBLIC_USE_MOCK=true`
- `NEXT_PUBLIC_GOOGLE_MAPS_KEY=`

## Design Tokens
- `primary`: `#D40000`, `pinkSoft`: `#FBD9DE`, `orange`: `#FFA500`, `bg`: `#F9F9F9`, `surface`: `#FFFFFF`, `text`: `#212121`, `muted`: `#757575`, `border`: `#E0E0E0`, `success`: `#4CAF50`, `error`: `#F44336`, `warning`: `#FFC107`
- Cards: white, soft shadow, `rounded-xl` / `rounded-2xl`.

## UI Source
- One consistent FoodMate SVG logo (red heart/pin icon + `"FoodMate"` text).
- One global Navbar: `Logo | Location pill | Search | Offers | Orders | Favorites heart | Cart badge | Account menu (or Login/Sign Up for guests)`.
- Footer: `About`, `Privacy Policy`, `Terms & Conditions`, `Refund Policy`, `Contact Us`, `Google Play badge`.

## Data Architecture Rules
1. UI components and pages NEVER import from `/mocks` and NEVER call `fetch` directly. They only call functions from `/lib/api/*` through TanStack Query hooks in `/lib/hooks/*`.
2. `/lib/api/http.js` exports `request(endpoint, { method, params, body, auth })`. If `NEXT_PUBLIC_USE_MOCK === "true"`, it calls `mockRouter`; otherwise real `fetch` to `API_BASE` with `Authorization: Bearer <token>`. Same wrapper `{ success: true, ... }` or `{ success: false, error, message }`; throw normalized `ApiError` on failure.
3. `/lib/api` has one file per area (`auth.js`, `restaurants.js`, `menu.js`, `search.js`, `checkout.js`, `orders.js`, `profile.js`, `addresses.js`, `wishlist.js`, `reviews.js`, `chat.js`). Each exported function = one backend endpoint with JSDoc.
4. `/lib/api/mappers.js` converts raw backend snake_case responses into clean UI models.
5. `/mocks/fixtures/*.js` contain raw snake_case DB-style data. `imageUrl()` handles both absolute URLs and relative paths (`API_BASE + "/" + path`).
6. `/mocks/router.js` routes to `/mocks/handlers/*.js`, persisted in `localStorage` (`foodmate_mock_db`).
7. Mock `calculate_checkout` and `add_orders` act as the server (subtotal, delivery_fee, platform_fee, 10% tax, 30% welcome discount if `welcome_orders_used < 3`, promo discount, final_amount).
8. Mock order lifecycle auto-advances every ~20s (`Pending -> Accepted -> Preparing -> Ready for Pickup -> Out for Delivery -> Delivered`), and auto-cancels after 5 minutes if still `Pending`. Dev-only floating `Mock Controls` panel when `USE_MOCK` is true.
9. `/docs/API_MAP.md` maps every endpoint -> `/lib/api` -> mapper -> mock handler -> pages -> verified status.

## Business Rules
- Auth token stored via httpOnly cookie (`/api/auth/session`) with `localStorage` fallback; `401` => logout + open Login modal.
- NEVER compute discount/tax/total in UI; cart totals before checkout are labelled `"Estimated"`.
- Persistent `device_id` (`"web_" + crypto.randomUUID()`) in `localStorage`, sent in `signup`, `calculate_checkout`, `add_orders`.
- Cart: Zustand persist, single-restaurant only (confirm modal `"Clear previous cart?"`). Item = `{ item_id, variation_id, quantity, addons[], removables[], note }`.
- Payment: ONLY `"Cash on Delivery"`. No unsupported features (Credit Card, Wallet, FoodMate Points, Notifications, Promos, live rider GPS/call).
- Every list: skeleton, empty state, error state with Retry. Mobile-first responsive.
- Location store `{ lat, lng, label }` persisted; used by all nearby/home/banner/search calls.
