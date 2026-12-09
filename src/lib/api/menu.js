import { request } from "@/lib/api/http";
import { mapMenuItem } from "@/lib/api/mappers";

const DEMO_TEST_CATEGORIES = [
  {
    id: 9001,
    name: "Zinger & Burgers",
    items: [
      { id: 90101, name: "Crispy Zinger Burger", price: 540, photo: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80", description: "Crispy fried chicken fillet with lettuce and mayo." },
      { id: 90102, name: "Double Smash Beef Burger", price: 780, photo: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80", description: "Juicy double beef patty with melted cheddar cheese." },
      { id: 90103, name: "Spicy Jalapeno Crunch Burger", price: 620, photo: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80", description: "Fiery jalapenos with crispy chicken & smoky sauce." },
      { id: 90104, name: "Grilled Peri Peri Burger", price: 680, photo: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80", description: "Flame-grilled chicken fillet glazed in peri sauce." },
      { id: 90105, name: "Cheesy Mushroom Melt Burger", price: 820, photo: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80", description: "Sauteed mushrooms and Swiss cheese over beef patty." },
    ],
  },
  {
    id: 9002,
    name: "Signature Biryani",
    items: [
      { id: 90201, name: "Special Chicken Biryani", price: 480, photo: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80", description: "Aromatic basmati rice cooked with spiced chicken." },
      { id: 90202, name: "Beef Nalli Biryani", price: 690, photo: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80", description: "Rich marrow beef biryani served with raita." },
    ],
  },
  {
    id: 9003,
    name: "Desi Karahi",
    items: [
      { id: 90301, name: "Chicken Makhni Karahi", price: 1550, photo: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&q=80", description: "Fresh tomato & butter karahi cooked to order." },
      { id: 90302, name: "Mutton Shinwari Karahi", price: 2450, photo: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&q=80", description: "Traditional Peshawar-style mutton karahi." },
    ],
  },
  {
    id: 9004,
    name: "Charcoal BBQ",
    items: [
      { id: 90401, name: "Chicken Tikka Chest", price: 420, photo: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80", description: "Smoky charcoal-grilled chicken tikka piece." },
      { id: 90402, name: "Malai Boti Skewers", price: 690, photo: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80", description: "Creamy marinated boneless chicken skewers." },
      { id: 90403, name: "Chicken Tikka Leg Piece", price: 390, photo: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80", description: "Juicy charcoal-roasted leg quarter with masala." },
      { id: 90404, name: "Beef Seekh Kabab (4 pcs)", price: 640, photo: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80", description: "Spiced minced beef skewers grilled on live coals." },
      { id: 90405, name: "Chicken Reshmi Kabab (4 pcs)", price: 660, photo: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80", description: "Silky, tender chicken kababs with herbs & cream." },
      { id: 90406, name: "Chicken Kastoori Boti", price: 740, photo: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80", description: "Rich fenugreek-infused boneless chicken boti." },
      { id: 90407, name: "Mutton Chops Charcoal", price: 1290, photo: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80", description: "Tender marinated mutton ribs grilled over charcoal." },
    ],
  },
  {
    id: 9005,
    name: "Paratha Rolls",
    items: [
      { id: 90501, name: "Chicken Chutney Roll", price: 360, photo: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80", description: "Flaky paratha wrapped with BBQ chicken & mint chutney." },
    ],
  },
  {
    id: 9006,
    name: "Pizza & Fries",
    items: [
      { id: 90601, name: "Chicken Fajita Pizza (Medium)", price: 1250, photo: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80", description: "Loaded with spiced chicken, peppers & mozzarella." },
    ],
  },
  {
    id: 9007,
    name: "Chinese & Noodles",
    items: [
      { id: 90701, name: "Chicken Chow Mein", price: 720, photo: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&q=80", description: "Wok-tossed noodles with chicken and crisp veggies." },
    ],
  },
  {
    id: 9008,
    name: "Desserts & Drinks",
    items: [
      { id: 90801, name: "Special Shahi Kheer", price: 290, photo: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&q=80", description: "Slow-simmered traditional rice pudding with pistachios." },
      { id: 90802, name: "Fresh Mint Margarita", price: 220, photo: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&q=80", description: "Chilled blended mint & lime cooler." },
    ],
  },
];

function appendDemoCategoriesIfNeeded(categories, restaurantId) {
  if (categories.length >= 6) return categories;
  const existingNames = new Set(categories.map((c) => c.name.trim().toLowerCase()));
  const extras = [];
  for (const demoCat of DEMO_TEST_CATEGORIES) {
    if (existingNames.has(demoCat.name.toLowerCase())) continue;
    extras.push({
      id: demoCat.id,
      name: demoCat.name,
      items: demoCat.items
        .map((it) => mapMenuItem(it, restaurantId, { id: demoCat.id, name: demoCat.name }))
        .filter(Boolean),
    });
  }
  return [...categories, ...extras];
}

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
    const mapped = categories.map((cat) => ({
      id: Number(cat.category_id ?? cat.id ?? 0),
      name: String(cat.category_name ?? cat.name ?? "Menu"),
      items: (cat.items || cat.menu_items || [])
        .map((it) => mapMenuItem(it, restaurantId, cat))
        .filter(Boolean),
    }));
    return appendDemoCategoriesIfNeeded(mapped, restaurantId);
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
  return appendDemoCategoriesIfNeeded(Array.from(map.values()), restaurantId);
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
