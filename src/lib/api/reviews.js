import { request } from "./http";
import { mapReview } from "./mappers";

/**
 * Fetch customer reviews for a restaurant.
 * @param {string|number} restaurantId
 * @returns {Promise<{ success: boolean, reviews: Array<ReturnType<typeof mapReview>> }>}
 */
export async function getRestaurantReviews(restaurantId) {
  const res = await request("get_restaurant_reviews.php", {
    method: "GET",
    params: { restaurant_id: restaurantId },
  });

  const list = Array.isArray(res?.reviews)
    ? res.reviews
    : Array.isArray(res?.data)
      ? res.data
      : null;

  if (!list) {
    console.warn(
      "[FoodMate API] Unexpected reviews shape from get_restaurant_reviews.php:",
      res
    );
  }

  return {
    success: Boolean(res?.success),
    reviews: (list || []).map(mapReview),
  };
}

/**
 * Submit a restaurant review for an order.
 * @param {{ restaurant_id: string|number, order_id?: string|number, customer_id: string|number, rating: number, comment?: string }} payload
 * @returns {Promise<{ success: boolean, review: ReturnType<typeof mapReview>|null, message?: string }>}
 */
export async function addRestaurantReview(payload) {
  const res = await request("add_restaurant_review.php", {
    method: "POST",
    body: payload,
    auth: true,
  });

  const rawReview = res?.review ?? res?.data ?? null;
  if (!rawReview) {
    console.warn(
      "[FoodMate API] Unexpected review creation shape from add_restaurant_review.php:",
      res
    );
  }

  return {
    success: Boolean(res?.success),
    review: rawReview ? mapReview(rawReview) : null,
    message: res?.message,
  };
}
