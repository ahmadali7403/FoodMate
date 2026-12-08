import { request } from "./http";
import { mapRestaurant } from "./mappers";

/**
 * Endpoint: GET /wishlist.php (Bearer sent)
 * Params: { user_id }
 * Response fields: { success, count, restaurants: [...] }
 */
export async function getWishlist(userId) {
  const res = await request("wishlist.php", {
    method: "GET",
    params: { user_id: userId },
    auth: true,
  });

  const list = Array.isArray(res?.restaurants)
    ? res.restaurants
    : Array.isArray(res?.wishlist)
      ? res.wishlist
      : Array.isArray(res?.data)
        ? res.data
        : null;

  if (!list && process.env.NODE_ENV === "development") {
    console.warn("[FoodMate API] Unexpected wishlist shape from wishlist.php:", res);
  }

  return {
    success: Boolean(res?.success),
    count: Number(res?.count ?? list?.length ?? 0),
    restaurants: (list || []).map(mapRestaurant).filter(Boolean),
  };
}

/**
 * Endpoint: POST /wishlist.php (Bearer sent)
 * Params: { user_id, restaurant_id, action:"add"|"remove" }
 * Response fields: { success, message }
 */
export async function toggleWishlist(userId, restaurantId, currentlyFavorite = false) {
  const action = currentlyFavorite ? "remove" : "add";
  const res = await request("wishlist.php", {
    method: "POST",
    body: {
      user_id: userId,
      restaurant_id: restaurantId,
      action,
    },
    auth: true,
  });

  return {
    success: Boolean(res?.success),
    isFavorite: action === "add",
    message: res?.message,
  };
}
