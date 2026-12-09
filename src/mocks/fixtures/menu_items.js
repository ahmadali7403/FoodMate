const IMG_BIRYANI = "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80";
const IMG_KARAHI = "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&q=80";
const IMG_BBQ = "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80";
const IMG_NIHARI = "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&q=80";
const IMG_BURGER = "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80";
const IMG_PIZZA = "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80";
const IMG_CHINESE = "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&q=80";
const IMG_DESSERT = "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&q=80";
const IMG_DRINK = "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&q=80";

function makeItem(id, restaurant_id, category_id, category_name, name, price, photo, opts = {}) {
  return {
    id,
    restaurant_id,
    category_id,
    category_name,
    name,
    description: opts.description || `Freshly prepared ${name} served hot.`,
    price,
    delivery_price: opts.delivery_price ?? price,
    pickup_price: opts.pickup_price ?? Math.max(0, price - 30),
    photo,
    status: opts.status || "available",
    is_popular: opts.is_popular ? 1 : 0,
    variations: opts.variations || [],
    addons: opts.addons || [],
    option_groups: opts.option_groups || [],
    removables: opts.removables || [],
  };
}

export const MOCK_MENU_ITEMS = [
  // Restaurant 1: Al-Rehman Biryani (16 items)
  makeItem(101, 1, 1, "Signature Biryani", "Special Chicken Biryani", 450, IMG_BIRYANI, {
    is_popular: true,
    variations: [{ id: 1001, name: "Single Plate", price: 450 }, { id: 1002, name: "Double Plate", price: 820 }],
    addons: [{ id: 1, name: "Mint Raita", price: 60 }, { id: 2, name: "Shami Kabab", price: 140 }],
    removables: [{ id: 1, name: "No Aloo" }],
  }),
  makeItem(102, 1, 1, "Signature Biryani", "Double Beef Nalli Biryani", 650, IMG_BIRYANI, {
    is_popular: true,
    variations: [{ id: 1003, name: "Regular", price: 650 }, { id: 1004, name: "Large", price: 1150 }],
    addons: [{ id: 1, name: "Mint Raita", price: 60 }],
  }),
  makeItem(103, 1, 1, "Signature Biryani", "Sindhi Chicken Biryani", 480, IMG_BIRYANI, { is_popular: true }),
  makeItem(104, 1, 1, "Signature Biryani", "Beef Pulao Special", 520, IMG_BIRYANI),
  makeItem(105, 1, 1, "Signature Biryani", "Chicken Tikka Biryani", 550, IMG_BIRYANI, { is_popular: true }),
  makeItem(106, 1, 1, "Signature Biryani", "Matka Mutton Biryani", 980, IMG_BIRYANI),
  makeItem(107, 1, 1, "Signature Biryani", "Sada Biryani (Rice Only)", 290, IMG_BIRYANI),
  makeItem(108, 1, 1, "Signature Biryani", "Family Deg Pack (Serves 5)", 2200, IMG_BIRYANI),
  makeItem(109, 1, 2, "Sides & Kababs", "Beef Shami Kabab (2 pcs)", 260, IMG_BBQ),
  makeItem(110, 1, 2, "Sides & Kababs", "Chicken Reshmi Kabab (2 pcs)", 320, IMG_BBQ),
  makeItem(111, 1, 2, "Sides & Kababs", "Kachumber Salad", 120, IMG_BIRYANI),
  makeItem(112, 1, 2, "Sides & Kababs", "Zeera Raita Bowl", 90, IMG_BIRYANI),
  makeItem(113, 1, 2, "Sides & Kababs", "Imli Aloo Bukhara Chutney", 80, IMG_BIRYANI),
  makeItem(114, 1, 3, "Desserts & Drinks", "Special Zafrani Zarda", 320, IMG_DESSERT),
  makeItem(115, 1, 3, "Desserts & Drinks", "Peshawari Kheer", 280, IMG_DESSERT),
  makeItem(116, 1, 3, "Desserts & Drinks", "Mint Margarita", 220, IMG_DRINK),
  // Extra dummy food categories & items for Restaurant 1 to test category auto-scroll (> 4 categories)
  makeItem(117, 1, 101, "Zinger & Burgers", "Crispy Zinger Burger", 540, IMG_BURGER, { is_popular: true }),
  makeItem(118, 1, 101, "Zinger & Burgers", "Double Patty Smash Burger", 780, IMG_BURGER),
  makeItem(119, 1, 102, "Desi Karahi", "Special Chicken Karahi (Half)", 1450, IMG_KARAHI),
  makeItem(120, 1, 102, "Desi Karahi", "Mutton Makhni Karahi (Half)", 2350, IMG_KARAHI),
  makeItem(121, 1, 103, "Charcoal BBQ", "Chicken Tikka Chest Piece", 420, IMG_BBQ),
  makeItem(122, 1, 103, "Charcoal BBQ", "Malai Boti Skewers (6 pcs)", 690, IMG_BBQ),
  makeItem(123, 1, 104, "Paratha Rolls", "Chicken Chutney Paratha Roll", 360, IMG_BBQ),
  makeItem(124, 1, 104, "Paratha Rolls", "Beef Bihari Mayo Roll", 430, IMG_BBQ),
  makeItem(125, 1, 105, "Pizza & Fries", "Fajita Cheese Pan Pizza (Medium)", 1250, IMG_PIZZA),
  makeItem(126, 1, 105, "Pizza & Fries", "Loaded Masala Fries", 350, IMG_BURGER),
  makeItem(127, 1, 106, "Chinese & Noodles", "Chicken Chow Mein Bowl", 720, IMG_CHINESE),
  makeItem(128, 1, 107, "Nihari & Haleem", "Special Beef Nalli Nihari", 950, IMG_NIHARI),

  // Restaurant 2: Butt Karahi (16 items)
  makeItem(201, 2, 4, "Desi Ghee Karahi", "Butt Special Mutton Karahi", 2650, IMG_KARAHI, {
    is_popular: true,
    variations: [{ id: 2001, name: "Half Kg", price: 2650 }, { id: 2002, name: "Full Kg", price: 5100 }],
    addons: [{ id: 10, name: "Extra Butter", price: 200 }, { id: 11, name: "Garlic Naan", price: 90 }],
    removables: [{ id: 2, name: "Less Green Chili" }],
  }),
  makeItem(202, 2, 4, "Desi Ghee Karahi", "Desi Chicken Karahi", 1850, IMG_KARAHI, {
    is_popular: true,
    variations: [{ id: 2003, name: "Half Kg", price: 1850 }, { id: 2004, name: "Full Kg", price: 3500 }],
  }),
  makeItem(203, 2, 4, "Desi Ghee Karahi", "White Chicken Makhni Karahi", 1950, IMG_KARAHI, { is_popular: true }),
  makeItem(204, 2, 4, "Desi Ghee Karahi", "Peshawari Charsi Mutton Karahi", 2750, IMG_KARAHI),
  makeItem(205, 2, 4, "Desi Ghee Karahi", "Chicken Shinwari Karahi", 1750, IMG_KARAHI),
  makeItem(206, 2, 4, "Desi Ghee Karahi", "Mutton Namkeen Karahi", 2600, IMG_KARAHI),
  makeItem(207, 2, 5, "Handi & BBQ", "Chicken Boneless Handi", 1650, IMG_KARAHI, { is_popular: true }),
  makeItem(208, 2, 5, "Handi & BBQ", "Chicken Malai Boti", 890, IMG_BBQ),
  makeItem(209, 2, 5, "Handi & BBQ", "Mutton Seekh Kabab (4 pcs)", 1050, IMG_BBQ),
  makeItem(210, 2, 5, "Handi & BBQ", "Chicken Tikka Leg", 450, IMG_BBQ),
  makeItem(211, 2, 6, "Tandoor & Drinks", "Roghni Naan", 90, IMG_KARAHI),
  makeItem(212, 2, 6, "Tandoor & Drinks", "Garlic Butter Naan", 120, IMG_KARAHI),
  makeItem(213, 2, 6, "Tandoor & Drinks", "Khamiri Roti", 50, IMG_KARAHI),
  makeItem(214, 2, 6, "Tandoor & Drinks", "Fresh Lime Soda", 180, IMG_DRINK),
  makeItem(215, 2, 6, "Tandoor & Drinks", "Sweet Lassi Pitcher", 420, IMG_DRINK),
  makeItem(216, 2, 6, "Tandoor & Drinks", "Gajar Ka Halwa (Seasonal)", 480, IMG_DESSERT),

  // Restaurant 3: Bundu Khan (15 items)
  makeItem(301, 3, 7, "BBQ Platters", "Bundu Khan Special BBQ Platter", 2450, IMG_BBQ, {
    is_popular: true,
    variations: [{ id: 3001, name: "For 2 Persons", price: 2450 }, { id: 3002, name: "For 4 Persons", price: 4600 }],
  }),
  makeItem(302, 3, 7, "BBQ Platters", "Beef Bihari Kabab", 880, IMG_BBQ, { is_popular: true }),
  makeItem(303, 3, 7, "BBQ Platters", "Chicken Reshmi Kabab", 790, IMG_BBQ, { is_popular: true }),
  makeItem(304, 3, 7, "BBQ Platters", "Chicken Malai Tikka", 820, IMG_BBQ),
  makeItem(305, 3, 7, "BBQ Platters", "Mutton Chops Charcoal", 1350, IMG_BBQ, { is_popular: true }),
  makeItem(306, 3, 7, "BBQ Platters", "Chicken Kastoori Boti", 860, IMG_BBQ),
  makeItem(307, 3, 8, "Rolls & Parathas", "Bihari Kabab Paratha Roll", 460, IMG_BBQ),
  makeItem(308, 3, 8, "Rolls & Parathas", "Chicken Malai Boti Roll", 440, IMG_BBQ),
  makeItem(309, 3, 8, "Rolls & Parathas", "Puri Paratha", 140, IMG_BBQ),
  makeItem(310, 3, 8, "Rolls & Parathas", "Cheese Garlic Naan", 210, IMG_BBQ),
  makeItem(311, 3, 9, "Curries & Desserts", "Mutton Kunna", 1950, IMG_KARAHI),
  makeItem(312, 3, 9, "Curries & Desserts", "Chicken Ginger", 1450, IMG_KARAHI),
  makeItem(313, 3, 9, "Curries & Desserts", "Daal Makhani", 680, IMG_KARAHI),
  makeItem(314, 3, 9, "Curries & Desserts", "Shahi Tukray", 360, IMG_DESSERT),
  makeItem(315, 3, 9, "Curries & Desserts", "Pista Kulfi", 240, IMG_DESSERT),

  // Other restaurants (sample items)
  makeItem(401, 4, 10, "Nihari Specials", "Special Beef Nalli Nihari", 1150, IMG_NIHARI, { is_popular: true }),
  makeItem(402, 4, 10, "Nihari Specials", "Maghaz Beef Nihari", 1450, IMG_NIHARI, { is_popular: true }),
  makeItem(501, 5, 11, "Home Chef Specials", "Homemade Daal Chawal + Shami", 420, IMG_BIRYANI, { is_popular: true }),
  makeItem(601, 6, 12, "Pulao Combos", "Savour Crown Pulao Kabab", 520, IMG_BIRYANI, { is_popular: true }),
  makeItem(701, 7, 13, "Burgers", "Son of a Bun Beef Burger", 890, IMG_BURGER, { is_popular: true }),
  makeItem(801, 8, 14, "Pizzas", "Chicken Fajita Pan Pizza", 1290, IMG_PIZZA, { is_popular: true }),
  makeItem(901, 9, 15, "Wok & Noodles", "Chicken Chow Mein", 820, IMG_CHINESE, { is_popular: true }),
  makeItem(1001, 10, 16, "Biryani", "Student Special Chicken Biryani", 440, IMG_BIRYANI),
  makeItem(1101, 11, 17, "Bakery", "Belgian Chocolate Fudge Cake (1 lb)", 1350, IMG_DESSERT, { is_popular: true }),
];

// Add demo categories & dishes across every restaurant (1..11) so category auto-scroll & menu browsing can be tested everywhere.
const DEMO_CATEGORIES_POOL = [
  {
    offset: 1,
    name: "Zinger & Burgers",
    items: [
      { name: "Crispy Zinger Burger", price: 540, photo: IMG_BURGER, is_popular: true },
      { name: "Double Smash Beef Burger", price: 780, photo: IMG_BURGER },
    ],
  },
  {
    offset: 2,
    name: "Signature Biryani",
    items: [
      { name: "Special Chicken Biryani", price: 480, photo: IMG_BIRYANI, is_popular: true },
      { name: "Beef Nalli Biryani", price: 690, photo: IMG_BIRYANI },
    ],
  },
  {
    offset: 3,
    name: "Desi Karahi",
    items: [
      { name: "Chicken Makhni Karahi", price: 1550, photo: IMG_KARAHI },
      { name: "Mutton Shinwari Karahi", price: 2450, photo: IMG_KARAHI },
    ],
  },
  {
    offset: 4,
    name: "Charcoal BBQ",
    items: [
      { name: "Chicken Tikka Chest", price: 420, photo: IMG_BBQ },
      { name: "Malai Boti Skewers", price: 690, photo: IMG_BBQ },
    ],
  },
  {
    offset: 5,
    name: "Paratha Rolls",
    items: [
      { name: "Chicken Chutney Roll", price: 360, photo: IMG_BBQ },
      { name: "Beef Bihari Mayo Roll", price: 430, photo: IMG_BBQ },
    ],
  },
  {
    offset: 6,
    name: "Pizza & Fries",
    items: [
      { name: "Chicken Fajita Pizza (Medium)", price: 1250, photo: IMG_PIZZA },
      { name: "Loaded Masala Fries", price: 350, photo: IMG_BURGER },
    ],
  },
  {
    offset: 7,
    name: "Chinese & Noodles",
    items: [
      { name: "Chicken Chow Mein", price: 720, photo: IMG_CHINESE },
      { name: "Egg Fried Rice & Manchurian", price: 790, photo: IMG_CHINESE },
    ],
  },
  {
    offset: 8,
    name: "Desserts & Drinks",
    items: [
      { name: "Special Shahi Kheer", price: 290, photo: IMG_DESSERT },
      { name: "Fresh Mint Margarita", price: 220, photo: IMG_DRINK },
    ],
  },
];

for (let restId = 2; restId <= 11; restId += 1) {
  const existingCats = new Set(
    MOCK_MENU_ITEMS.filter((m) => m.restaurant_id === restId).map((m) =>
      String(m.category_name || "").toLowerCase()
    )
  );
  let itemSeq = 1;
  for (const cat of DEMO_CATEGORIES_POOL) {
    if (existingCats.has(cat.name.toLowerCase())) continue;
    const catId = 500 + restId * 20 + cat.offset;
    for (const dish of cat.items) {
      MOCK_MENU_ITEMS.push(
        makeItem(
          5000 + restId * 100 + itemSeq++,
          restId,
          catId,
          cat.name,
          dish.name,
          dish.price,
          dish.photo,
          { is_popular: dish.is_popular }
        )
      );
    }
  }
}
