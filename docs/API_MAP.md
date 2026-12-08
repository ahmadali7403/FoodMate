# FoodMate API Map

All UI components and pages call `/lib/api/*` exclusively through TanStack Query hooks in `/lib/hooks/*`.  
Switching between mock data and the live PHP backend only requires changing `NEXT_PUBLIC_USE_MOCK=false` in `.env.local` (live browser requests route through `/api/proxy/*`).

| Endpoint | `/lib/api` Function | Mapper | Mock Handler | Pages / Components Using It | Verified Against Real API |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST /signup.php` | `auth.signup` | `mapUser` | `mocks/handlers/auth.js` | `AuthModal` | Skipped (creates real account) |
| `POST /signin.php` | `auth.signin` | `mapUser` | `mocks/handlers/auth.js` | `AuthModal` | Skipped (no test credentials) |
| `POST /signin_otp.php` | `auth.signinOtp` | — | `mocks/handlers/auth.js` | `AuthModal` | Skipped (no test credentials) |
| `POST /verify_otp.php` | `auth.verifyOtp` | `mapUser` | `mocks/handlers/auth.js` | `AuthModal` | Skipped (no test credentials) |
| `POST /forgot_password.php` | `auth.forgotPassword` | — | `mocks/handlers/auth.js` | `AuthModal` | Skipped (no test credentials) |
| `POST /reset_password.php` | `auth.resetPassword` | — | `mocks/handlers/auth.js` | `AuthModal` | Skipped (no test credentials) |
| `POST /logout.php` | `auth.logout` | — | `mocks/handlers/auth.js` | `Navbar`, `AccountSidebar` | Skipped (no test credentials) |
| `POST /delete_account.php` | `auth.deleteAccount` | — | `mocks/handlers/auth.js` | Delete Account (`/delete-account`) | Skipped (no test credentials) |
| `GET /categories.php` | `restaurants.getCategories` | `mapCategory` | `mocks/handlers/restaurants.js` | Home (`/`) | Yes |
| `GET /banner_api.php` | `restaurants.getBanners` | `mapBanner` | `mocks/handlers/restaurants.js` | Home (`/`) | Yes |
| `GET /restaurants_nearby.php` | `restaurants.getNearbyRestaurantsPage` | `mapRestaurant` | `mocks/handlers/restaurants.js` | Home (`/`), Discovery | Yes |
| `GET /get_top_restaurants.php` | `restaurants.getTopRestaurants` | `mapRestaurant` | `mocks/handlers/restaurants.js` | Home (`/`) | Yes |
| `GET /new_restaurants_get.php` | `restaurants.getNewRestaurants` | `mapRestaurant` | `mocks/handlers/restaurants.js` | Home (`/`) | Yes |
| `GET /restaurants_by_category.php` | `restaurants.getRestaurantsByCategory` | `mapRestaurant` | `mocks/handlers/restaurants.js` | Home (`/`) | No |
| `GET /get_brands.php` | `restaurants.getBrands` | `mapBrand` | `mocks/handlers/restaurants.js` | Home (`/`) | Yes |
| `GET /get_offers.php` | `restaurants.getOffers` | `mapVoucher` | `mocks/handlers/restaurants.js` | Offers (`/offers`) | Yes |
| `GET /restaurants_get.php` | `restaurants.getRestaurantById` | `mapRestaurant` | `mocks/handlers/restaurants.js` | Restaurant (`/restaurant/[slug]`) | Yes |
| `GET /get_delivery_charges.php` | `restaurants.getDeliveryCharges` | — | `mocks/handlers/restaurants.js` | Restaurant (`/restaurant/[slug]`) | Yes |
| `GET /get_legal_page.php` | `restaurants.getLegalPage` | — | — | Legal pages | Yes |
| `GET /menu_get.php` | `menu.getRestaurantMenu` | `mapMenuItem` | `mocks/handlers/restaurants.js` | Restaurant (`/restaurant/[slug]`) | Yes |
| `GET /get_popular_items.php` | `menu.getPopularItems` | `mapMenuItem` | `mocks/handlers/restaurants.js` | Home (`/`), Restaurant | Yes |
| `GET /search.php` | `search.searchAll` | `mapRestaurant`, `mapMenuItem` | `mocks/handlers/restaurants.js` | Search (`/search`), `Navbar` | Yes |
| `GET /get_vouchers.php` | `checkout.getVouchers` | `mapVoucher` | `mocks/handlers/orders.js` | Checkout (`/checkout`), Vouchers (`/vouchers`) | Yes |
| `POST /apply_voucher.php` | `checkout.applyVoucher` | — | `mocks/handlers/orders.js` | Checkout (`/checkout`) | Skipped (no test credentials) |
| `POST /check_discount.php` | `checkout.checkDiscount` | — | `mocks/handlers/orders.js` | Checkout (`/checkout`) | Skipped (no test credentials) |
| `POST /calculate_checkout.php` | `checkout.calculateCheckout` | `mapCheckoutQuote` | `mocks/handlers/orders.js` | Checkout (`/checkout`) | Skipped (no test credentials) |
| `POST /add_orders.php` | `checkout.placeOrder` | `mapOrder` | `mocks/handlers/orders.js` | Checkout (`/checkout`) | Skipped (no test restaurant) |
| `GET /get_order_customer.php` | `orders.getCustomerOrders` | `mapOrder` | `mocks/handlers/orders.js` | `ActiveOrderBar`, Orders (`/orders`) | Skipped (no test credentials) |
| `GET /track_order.php` | `orders.trackOrder` | `mapOrder` | `mocks/handlers/orders.js` | Track Order (`/orders/[orderNumber]`) | Skipped (no test credentials) |
| `GET /get_order_status.php` | `orders.getOrderStatus` | — | `mocks/handlers/orders.js` | Track Order (`/orders/[orderNumber]`) | Skipped (no test credentials) |
| `POST /cancel_order.php` | `orders.cancelOrder` | — | `mocks/handlers/orders.js` | Track Order (`/orders/[orderNumber]`) | Skipped (no test restaurant) |
| `GET /profile_get.php` | `profile.getProfile` | `mapUser` | `mocks/handlers/profile.js` | Account (`/account`) | Skipped (no test credentials) |
| `POST /update_profile.php` | `profile.updateProfile` | `mapUser` | `mocks/handlers/profile.js` | Account (`/account`) | Skipped (no test credentials) |
| `GET /get_addresses.php` | `addresses.getAddresses` | `mapAddress` | `mocks/handlers/profile.js` | `LocationModal`, `/account/addresses`, `/checkout` | Skipped (no test credentials) |
| `POST /save_address.php` | `addresses.saveAddress` | `mapAddress` | `mocks/handlers/profile.js` | `LocationModal`, `/account/addresses` | Skipped (no test credentials) |
| `POST /delete_address.php` | `addresses.deleteAddress` | — | `mocks/handlers/profile.js` | `LocationModal`, `/account/addresses` | Skipped (no test credentials) |
| `POST /set_default_address.php` | `addresses.setDefaultAddress` | — | `mocks/handlers/profile.js` | `/account/addresses` | Skipped (no test credentials) |
| `GET /wishlist.php` | `wishlist.getWishlist` | `mapRestaurant` | `mocks/handlers/profile.js` | `Navbar`, Favorites (`/favorites`) | Skipped (no test credentials) |
| `POST /wishlist.php` | `wishlist.toggleWishlist` | — | `mocks/handlers/profile.js` | `RestaurantCard`, Restaurant Page | Skipped (no test credentials) |
| `GET /get_restaurant_reviews.php` | `reviews.getRestaurantReviews` | `mapReview` | `mocks/handlers/profile.js` | Restaurant (`/restaurant/[slug]`) | Yes |
| `POST /add_restaurant_review.php` | `reviews.addRestaurantReview` | `mapReview` | `mocks/handlers/profile.js` | Track Order, Orders | Skipped (no test credentials) |
| `GET /chat.php?action=get_messages` | `chat.getOrderChat` | `mapChatMessage` | `mocks/handlers/profile.js` | `OrderChatDrawer` | Skipped (no test credentials) |
| `POST /chat.php?action=send_message` | `chat.sendOrderChat` | — | `mocks/handlers/profile.js` | `OrderChatDrawer` | Skipped (no test credentials) |
