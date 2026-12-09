export const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE ||
  "https://foodmate.pk/fooddashboard/Panda_API/API"
).replace(/\/+$/, "");

export const API_ENDPOINTS = {
  signup: "/signup.php",
  signin: "/signin.php",
  signinOtp: "/signin_otp.php",
  verifyOtp: "/verify_otp.php",
  forgotPassword: "/forgot_password.php",
  resetPassword: "/reset_password.php",
  logout: "/logout.php",
  deleteAccount: "/delete_account.php",

  categories: "/categories.php",
  banners: "/banner_api.php",
  homeImages: "/get_home_images.php",
  authBanner: "/get_auth_banner.php",
  restaurantsNearby: "/restaurants_nearby.php",
  topRestaurants: "/get_top_restaurants.php",
  newRestaurants: "/new_restaurants_get.php",
  restaurantsByCategory: "/restaurants_by_category.php",
  brands: "/get_brands.php",
  offers: "/get_offers.php",
  restaurantDetail: "/restaurants_get.php",
  restaurantMenu: "/menu_get.php",
  popularItems: "/get_popular_items.php",
  search: "/search.php",
  deliveryCharges: "/get_delivery_charges.php",

  calculateCheckout: "/calculate_checkout.php",
  addOrders: "/add_orders.php",
  getOrderCustomer: "/get_order_customer.php",
  trackOrder: "/track_order.php",
  getOrderStatus: "/get_order_status.php",
  cancelOrder: "/cancel_order.php",
  getVouchers: "/get_vouchers.php",
  applyVoucher: "/apply_voucher.php",
  checkDiscount: "/check_discount.php",

  profileGet: "/profile_get.php",
  updateProfile: "/update_profile.php",
  getAddresses: "/get_addresses.php",
  saveAddress: "/save_address.php",
  deleteAddress: "/delete_address.php",
  setDefaultAddress: "/set_default_address.php",
  wishlist: "/wishlist.php",
  getRestaurantReviews: "/get_restaurant_reviews.php",
  addRestaurantReview: "/add_restaurant_review.php",
  chat: "/chat.php",
};

export function resolveMediaUrl(path) {
  if (!path || typeof path !== "string") return null;
  const trimmed = path.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  return `${API_BASE}/${trimmed.replace(/^\/+/, "")}`;
}
