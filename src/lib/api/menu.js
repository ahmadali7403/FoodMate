import { request } from "@/lib/api/http";
import { mapMenuItem } from "@/lib/api/mappers";

/**
 * Endpoint: GET /menu_get.php
 * Params: { restaurant_id }
 * Response fields: { success, restaurant: { categories: [{ id, name, items: [...] }] } }
 */
export async function getRestaurantMenu(restaurantId) {
  const res = await request("menu_get.php", {
    params: { restaurant_id: restaurantId },
    silent: true,
  });

  const categories = res?.restaurant?.categories;
  if (Array.isArray(categories)) {
    return categories.map((cat) => ({
      id: Number(cat.category_id ?? cat.id ?? 0),
      name: String(cat.category_name ?? cat.name ?? "Menu"),
      items: (cat.items || cat.menu_items || [])
        .map((it) => mapMenuItem(it, restaurantId, cat))
        .filter(Boolean),
    }));
  }

  const flat = (res?.items || res?.menu_items || res?.data || [])
    .map((it) => mapMenuItem(it, restaurantId))
    .filter(Boolean);

  const map = new Map();
  for (const item of flat) {
    const key = `${item.categoryId}-${item.categoryName}`;
    if (!map.has(key)) {
      map.set(key, { id: item.categoryId, name: item.categoryName, items: [] });
    }
    map.get(key).items.push(item);
  }
  return Array.from(map.values());
}

/**
 * Endpoint: GET /get_popular_items.php
 * Params: { restaurant_id? }
 * Response fields: { success, items: [...] }
 */
export async function getPopularItems(restaurantId) {
  const res = await request("get_popular_items.php", {
    params: restaurantId ? { restaurant_id: restaurantId } : {},
    silent: true,
  });
  return (res?.items || res?.popular_items || res?.data || [])
    .map((it) => mapMenuItem(it, restaurantId))
    .filter(Boolean);
}
