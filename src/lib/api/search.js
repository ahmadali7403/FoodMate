import { request } from "@/lib/api/http";
import { mapMenuItem, mapRestaurant } from "@/lib/api/mappers";

/**
 * Endpoint: GET /search.php
 * Params: { query, lat, lng }
 * Response fields: { success, query, count, results: [...] } (or legacy { restaurants, items })
 */
export async function searchAll({ query, lat, lng }) {
  if (!query || !query.trim()) {
    return { restaurants: [], items: [] };
  }
  const res = await request("search.php", {
    params: { query: query.trim(), lat, lng },
    silent: true,
  });

  if (!res || typeof res !== "object") {
    if (process.env.NODE_ENV === "development") {
      console.warn("[FoodMate API] Unexpected search.php response shape:", res);
    }
    return { restaurants: [], items: [] };
  }

  // Real PHP shape: { success, query, count, results: [{ restaurant_id, restaurant_name, matched_item, matched_category, logo, ... }] }
  if (Array.isArray(res.results)) {
    const restaurants = [];
    const seenRest = new Set();
    const items = [];
    res.results.forEach((entry, idx) => {
      if (entry.type === "item") {
        const it = mapMenuItem(entry);
        if (it) items.push(it);
        return;
      }
      const r = mapRestaurant(entry);
      if (r && !seenRest.has(r.id)) {
        seenRest.add(r.id);
        restaurants.push(r);
      }
      if (entry.matched_item) {
        const synthesized = mapMenuItem({
          id: Number(entry.item_id ?? entry.restaurant_id * 1000 + idx),
          restaurant_id: entry.restaurant_id,
          restaurant_name: entry.restaurant_name || r?.name || "Restaurant",
          name: entry.matched_item,
          category_name: entry.matched_category || "Menu",
          price: entry.price ?? 0,
          photo: entry.logo,
          is_open: entry.is_open,
          delivery_charges: entry.delivery_charges,
        });
        if (synthesized) items.push(synthesized);
      }
    });
    return { restaurants, items };
  }

  return {
    restaurants: (res.restaurants || []).map(mapRestaurant).filter(Boolean),
    items: (res.items || res.menu_items || res.foods || [])
      .map((it) => mapMenuItem(it))
      .filter(Boolean),
  };
}
