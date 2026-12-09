import {
  MOCK_BANNERS,
  MOCK_BRANDS,
  MOCK_CATEGORIES,
  MOCK_RESTAURANTS,
  MOCK_VOUCHERS,
} from "@/mocks/fixtures/restaurants";
import { MOCK_MENU_ITEMS } from "@/mocks/fixtures/menu_items";
import { readMockDb } from "@/mocks/db";

export function handleRestaurantsMock(endpoint, { params }) {
  const db = readMockDb();
  const emptyArea = Boolean(db.controls?.emptyArea);

  if (endpoint === "categories.php") {
    return { status: 200, data: { success: true, categories: MOCK_CATEGORIES } };
  }

  if (endpoint === "banner_api.php") {
    return { status: 200, data: { success: true, banners: emptyArea ? [] : MOCK_BANNERS } };
  }

  if (endpoint === "get_home_images.php") {
    return {
      status: 200,
      data: {
        success: true,
        images: {
          hero_main: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80",
          hero_main_title: "Al-Rehman Biryani",
          hero_main_subtitle: "Special Beef & Chicken Deg",
          hero_top_right: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&q=80",
          hero_bottom_right: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80",
          welcome_banner: "/images/welcome-promo-banner.jpg",
        },
      },
    };
  }

  if (endpoint === "get_auth_banner.php") {
    return {
      status: 200,
      data: {
        success: true,
        auth: {
          auth_banner: null,
          auth_badge: "Welcome Offer",
          auth_title: "Sign up and get 30% off your first 3 orders",
          auth_subtitle:
            "Order from your favorite Pakistani restaurants and home chefs with fast delivery and Cash on Delivery.",
          auth_bullets: [
            "Automatic 30% off first 3 orders",
            "Save Home & Work addresses",
            "Live order tracking & restaurant chat",
          ],
        },
      },
    };
  }

  if (endpoint === "get_brands.php") {
    return { status: 200, data: { success: true, brands: emptyArea ? [] : MOCK_BRANDS } };
  }

  if (endpoint === "get_offers.php") {
    return { status: 200, data: { success: true, offers: MOCK_VOUCHERS } };
  }

  if (endpoint === "restaurants_nearby.php") {
    let list = emptyArea ? [] : [...MOCK_RESTAURANTS];
    if (params?.brand_id) {
      list = list.filter((r) => Number(r.brand_id) === Number(params.brand_id));
    }
    if (params?.home_chef === "1" || params?.home_chef === 1) {
      list = list.filter((r) => Boolean(r.is_home_chef));
    }
    const totalCount = list.length;
    const limit = Number(params?.limit ?? 10);
    const offset = Number(params?.offset ?? 0);
    const sliced = list.slice(offset, offset + limit);
    return {
      status: 200,
      data: {
        success: true,
        count: totalCount,
        radius: Number(params?.radius ?? 10),
        limit,
        offset,
        restaurants: sliced,
      },
    };
  }

  if (endpoint === "get_top_restaurants.php") {
    const list = emptyArea ? [] : MOCK_RESTAURANTS.filter((r) => Boolean(r.is_featured));
    return { status: 200, data: { success: true, restaurants: list } };
  }

  if (endpoint === "new_restaurants_get.php") {
    const list = emptyArea ? [] : MOCK_RESTAURANTS.filter((r) => Boolean(r.is_new));
    return { status: 200, data: { success: true, restaurants: list } };
  }

  if (endpoint === "restaurants_by_category.php") {
    const catId = Number(params?.category_id);
    const list = emptyArea
      ? []
      : MOCK_RESTAURANTS.filter((r) => !catId || (r.category_ids || []).includes(catId));
    return { status: 200, data: { success: true, restaurants: list } };
  }

  if (endpoint === "restaurants_get.php") {
    const id = Number(params?.id);
    const found = MOCK_RESTAURANTS.find((r) => r.id === id);
    if (!found) {
      return { status: 404, data: { success: false, error: "not_found", message: "Restaurant not found." } };
    }
    return { status: 200, data: { success: true, restaurant: found } };
  }

  if (endpoint === "menu_get.php") {
    const restaurantId = Number(params?.restaurant_id);
    const items = MOCK_MENU_ITEMS.filter((m) => m.restaurant_id === restaurantId);
    const catMap = new Map();
    for (const item of items) {
      const key = `${item.category_id}-${item.category_name}`;
      if (!catMap.has(key)) {
        catMap.set(key, {
          category_id: item.category_id,
          id: item.category_id,
          category_name: item.category_name,
          name: item.category_name,
          items: [],
        });
      }
      catMap.get(key).items.push(item);
    }
    const restaurant = MOCK_RESTAURANTS.find((r) => r.id === restaurantId);
    return {
      status: 200,
      data: {
        success: true,
        restaurant: {
          id: restaurantId,
          name: restaurant?.name || "",
          categories: Array.from(catMap.values()),
        },
      },
    };
  }

  if (endpoint === "get_popular_items.php") {
    const restaurantId = params?.restaurant_id ? Number(params.restaurant_id) : null;
    const items = MOCK_MENU_ITEMS.filter(
      (m) => Boolean(m.is_popular) && (!restaurantId || m.restaurant_id === restaurantId)
    );
    return { status: 200, data: { success: true, items } };
  }

  if (endpoint === "get_delivery_charges.php") {
    const restaurantId = Number(params?.restaurant_id);
    const rest = MOCK_RESTAURANTS.find((r) => r.id === restaurantId);
    return { status: 200, data: { success: true, delivery_charges: rest?.delivery_charges ?? 80 } };
  }

  // TODO_VERIFY against real API
  if (endpoint === "search.php") {
    const q = (params?.query || "").trim().toLowerCase();
    if (!q || emptyArea) {
      return { status: 200, data: { success: true, restaurants: [], items: [] } };
    }
    const restaurants = MOCK_RESTAURANTS.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.cuisine?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q)
    );
    const items = MOCK_MENU_ITEMS.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.description?.toLowerCase().includes(q) ||
        m.category_name?.toLowerCase().includes(q)
    ).map((m) => {
      const parent = MOCK_RESTAURANTS.find((r) => r.id === m.restaurant_id);
      return {
        ...m,
        restaurant_name: parent?.name || "FoodMate Kitchen",
        restaurant_rating: parent?.rating || "4.5",
        delivery_time: parent?.delivery_time || "30-40 min",
        delivery_charges: parent?.delivery_charges ?? 80,
        is_open: parent?.is_open ?? true,
      };
    });
    const results = [
      ...restaurants.map((r) => ({ ...r, type: "restaurant" })),
      ...items.map((m) => ({ ...m, type: "item" })),
    ];
    return {
      status: 200,
      data: {
        success: true,
        query: params?.query || "",
        count: results.length,
        results,
      },
    };
  }

  return null;
}
