import { resolveMediaUrl } from "@/config/api";

export function imageUrl(path, fallback = "/images/food-placeholder.svg") {
  return resolveMediaUrl(path) || fallback;
}

export const DEFAULT_HOME_IMAGES = {
  heroMain: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80",
  heroMainTitle: "Al-Rehman Biryani",
  heroMainSubtitle: "Special Beef & Chicken Deg",
  heroTopRight: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&q=80",
  heroBottomRight: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80",
  welcomeBanner: "/images/welcome-promo-banner.jpg",
};

export const DEFAULT_AUTH_BANNER = {
  authBanner: null,
  authBadge: "Welcome Offer",
  authTitle: "Sign up and get 30% off your first 3 orders",
  authSubtitle:
    "Order from your favorite Pakistani restaurants and home chefs with fast delivery and Cash on Delivery.",
  authBullets: [
    "Automatic 30% off first 3 orders",
    "Save Home & Work addresses",
    "Live order tracking & restaurant chat",
  ],
};

export function mapHomeImages(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  return {
    heroMain:
      resolveMediaUrl(src.hero_main ?? src.heroMain ?? src.hero_1) ||
      DEFAULT_HOME_IMAGES.heroMain,
    heroMainTitle:
      String(src.hero_main_title ?? src.heroMainTitle ?? "").trim() ||
      DEFAULT_HOME_IMAGES.heroMainTitle,
    heroMainSubtitle:
      String(src.hero_main_subtitle ?? src.heroMainSubtitle ?? "").trim() ||
      DEFAULT_HOME_IMAGES.heroMainSubtitle,
    heroTopRight:
      resolveMediaUrl(src.hero_top_right ?? src.heroTopRight ?? src.hero_2) ||
      DEFAULT_HOME_IMAGES.heroTopRight,
    heroBottomRight:
      resolveMediaUrl(src.hero_bottom_right ?? src.heroBottomRight ?? src.hero_3) ||
      DEFAULT_HOME_IMAGES.heroBottomRight,
    welcomeBanner:
      resolveMediaUrl(src.welcome_banner ?? src.welcomeBanner ?? src.promo_banner) ||
      DEFAULT_HOME_IMAGES.welcomeBanner,
  };
}

export function mapAuthBanner(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const rawBullets = src.auth_bullets ?? src.authBullets;
  const parsedBullets = Array.isArray(rawBullets)
    ? rawBullets.map((b) => String(b ?? "").trim()).filter(Boolean)
    : [];

  return {
    authBanner:
      resolveMediaUrl(
        src.auth_banner ?? src.authBanner ?? src.login_banner ?? src.loginBanner ?? src.banner ?? src.image
      ) || DEFAULT_AUTH_BANNER.authBanner,
    authBadge:
      String(src.auth_badge ?? src.authBadge ?? src.badge ?? "").trim() ||
      DEFAULT_AUTH_BANNER.authBadge,
    authTitle:
      String(src.auth_title ?? src.authTitle ?? src.title ?? "").trim() ||
      DEFAULT_AUTH_BANNER.authTitle,
    authSubtitle:
      String(src.auth_subtitle ?? src.authSubtitle ?? src.subtitle ?? "").trim() ||
      DEFAULT_AUTH_BANNER.authSubtitle,
    authBullets:
      parsedBullets.length > 0 ? parsedBullets : DEFAULT_AUTH_BANNER.authBullets,
  };
}

export const ORDER_STATUS_MAP = {
  pending: "Pending",
  accepted: "Accepted",
  preparing: "Preparing",
  ready_for_pickup: "Ready for Pickup",
  delivery_accepted: "Ready for Pickup",
  picked_up: "Out for Delivery",
  delivered: "Delivered",
  canceled: "Cancelled",
  cancelled: "Cancelled",
  rejected: "Cancelled",
  failed: "Order failed",
};

export function mapOrderStatus(rawStatus) {
  const key = String(rawStatus || "pending").trim().toLowerCase();
  return ORDER_STATUS_MAP[key] || String(rawStatus || "Pending");
}

export function mapCategory(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    id: Number(raw.id ?? raw.category_id ?? 0),
    name: String(raw.name ?? raw.category_name ?? "Category"),
    image: imageUrl(raw.image ?? raw.photo ?? raw.icon),
  };
}

export function mapBanner(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    id: Number(raw.id ?? raw.banner_id ?? 0),
    title: String(raw.title ?? raw.heading ?? ""),
    subtitle: String(raw.subtitle ?? raw.description ?? ""),
    image: imageUrl(raw.image ?? raw.banner_image ?? raw.photo),
    restaurantId: raw.restaurant_id ? Number(raw.restaurant_id) : null,
  };
}

export function mapBrand(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    id: Number(raw.id ?? raw.brand_id ?? 0),
    name: String(raw.name ?? raw.brand_name ?? "Brand"),
    logo: imageUrl(raw.logo ?? raw.image, "/images/restaurant-placeholder.svg"),
  };
}

export function mapRestaurant(raw) {
  if (!raw || typeof raw !== "object") return null;
  // NEVER compute open/closed from hours on client: server timezone is Asia/Karachi
  const isOpen =
    typeof raw.is_open === "boolean"
      ? raw.is_open
      : String(raw.status || "open").toLowerCase() !== "closed";

  const numericId = Number(raw.id ?? raw.restaurant_id ?? 0);
  const nameStr = String(raw.name ?? raw.restaurant_name ?? raw.matched_item ?? "Restaurant");
  const computedSlug =
    raw.slug ||
    `${nameStr
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${numericId}`;

  return {
    id: numericId,
    slug: String(computedSlug),
    name: nameStr,
    description: raw.description || "",
    phone: raw.phone || raw.restaurant_phone || "",
    logo: imageUrl(raw.logo ?? raw.restaurant_logo, "/images/restaurant-placeholder.svg"),
    cover: imageUrl(raw.cover ?? raw.banner ?? raw.logo, "/images/restaurant-placeholder.svg"),
    rating: raw.rating ? Number(raw.rating) : raw.avg_rating ? Number(raw.avg_rating) : null,
    reviewCount: Number(raw.review_count ?? raw.total_reviews ?? 0),
    isOpen,
    status: raw.status || (isOpen ? "open" : "closed"),
    closedReason: raw.closed_reason || null,
    nextOpenText: raw.next_open_text || null,
    hours: raw.hours || null,
    serviceRadius: Number(raw.service_radius ?? 10),
    deliveryCharges:
      raw.delivery_charges !== null && raw.delivery_charges !== undefined
        ? Number(raw.delivery_charges)
        : null,
    deliveryTime: raw.delivery_time || null,
    distance: raw.distance !== undefined ? Number(raw.distance) : null,
    minOrder: raw.min_order !== undefined ? Number(raw.min_order) : null,
    isFeatured: Boolean(raw.is_featured),
    featuredLabel: raw.featured_label || null,
    offerTitle: raw.offer_title || null,
    offerText: raw.offer_text || null,
    voucherCode: raw.voucher_code || null,
    discountType: raw.discount_type || null,
    discountAmount: raw.discount_amount != null ? Number(raw.discount_amount) : null,
    isNew: Boolean(raw.is_new),
    isHomeChef: Boolean(raw.is_home_chef),
    brandId: raw.brand_id ? Number(raw.brand_id) : null,
    lat: raw.lat !== undefined && raw.lat !== null ? Number(raw.lat) : null,
    lng: raw.lng !== undefined && raw.lng !== null ? Number(raw.lng) : null,
    cuisine: raw.cuisine || "",
    address: raw.address || raw.location?.address || "",
    categories: Array.isArray(raw.categories)
      ? raw.categories.map((c) => (typeof c === "string" ? c : c.name)).filter(Boolean)
      : [],
  };
}

export function mapMenuItem(raw, fallbackRestaurantId = null, fallbackCategory = null) {
  if (!raw || typeof raw !== "object") return null;
  const priceNum = Number(raw.price ?? 0);
  const rawOptionGroups = Array.isArray(raw.option_groups) ? raw.option_groups : [];

  return {
    id: Number(raw.id ?? raw.item_id ?? 0),
    restaurantId: Number(raw.restaurant_id ?? fallbackRestaurantId ?? 0),
    restaurantName: raw.restaurant_name || "",
    restaurantRating: raw.restaurant_rating ? Number(raw.restaurant_rating) : null,
    deliveryTime: raw.delivery_time || null,
    deliveryCharges:
      raw.delivery_charges !== undefined && raw.delivery_charges !== null
        ? Number(raw.delivery_charges)
        : null,
    isOpen: raw.is_open !== undefined ? Boolean(raw.is_open) : true,
    categoryId: Number(raw.category_id ?? fallbackCategory?.id ?? 0),
    categoryName: String(raw.category_name ?? fallbackCategory?.name ?? "Menu"),
    name: String(raw.name ?? raw.item_name ?? "Dish"),
    description: raw.description ?? raw.item_description ?? "",
    price: priceNum,
    photo: imageUrl(raw.photo ?? raw.item_photo ?? raw.photo_url),
    status: raw.status ?? raw.item_status ?? "available",
    isPopular: Boolean(raw.is_popular),
    variations: Array.isArray(raw.variations) ? raw.variations : [],
    addons: Array.isArray(raw.addons) ? raw.addons : [],
    optionGroups: rawOptionGroups.map((g) => ({
      id: g.id,
      name: g.title || g.name || "Options",
      isRequired: Boolean(g.is_required),
      minSelect: Number(g.min_selectable ?? g.min_select ?? (g.is_required ? 1 : 0)),
      maxSelect: Number(g.max_selectable ?? g.max_select ?? 99),
      options: Array.isArray(g.options) ? g.options : [],
    })),
    removables: Array.isArray(raw.removables) ? raw.removables : [],
    frequentItems: Array.isArray(raw.frequent_items) ? raw.frequent_items : [],
  };
}

export function mapVoucher(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    id: Number(raw.id ?? 0),
    code: String(raw.code ?? ""),
    title: String(raw.title ?? raw.code ?? "Offer"),
    description: String(raw.description ?? ""),
    discountType: raw.discount_type || "fixed",
    discountValue: Number(raw.discount_value ?? raw.discount_amount ?? 0),
    minOrder: Number(raw.min_order_amount ?? raw.min_spend ?? raw.min_order ?? 0),
  };
}

export function mapUser(raw) {
  if (!raw || typeof raw !== "object") return null;
  // Never store or expose raw token in UI user object
  return {
    id: Number(raw.id ?? 0),
    name: String(raw.name ?? ""),
    email: String(raw.email ?? ""),
    phone: String(raw.phone ?? ""),
    countryCode: String(raw.country_code ?? "+92"),
    address: String(raw.address ?? ""),
    photo: raw.photo ? imageUrl(raw.photo) : null,
    role: String(raw.role ?? "customer"),
    cod_blocked: Boolean(raw.cod_blocked),
    warning_count: Number(raw.warning_count ?? 0),
    warning_reason: raw.warning_reason || null,
    welcomeOrdersUsed: Number(raw.welcome_orders_used ?? 0),
  };
}

export function mapAddress(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    id: Number(raw.id ?? 0),
    customerId: Number(raw.customer_id ?? 0),
    label: String(raw.label ?? "Home"),
    addressText: String(raw.address_text ?? ""),
    houseNo: String(raw.house_no ?? ""),
    street: String(raw.street ?? ""),
    city: String(raw.city ?? "Lahore"),
    houseNote: String(raw.house_note ?? ""),
    lat: Number(raw.lat ?? 31.5204),
    lng: Number(raw.lng ?? 74.3587),
    isDefault: Boolean(raw.is_default),
  };
}

export function mapCheckoutQuote(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    subtotal: Number(raw.subtotal ?? 0),
    deliveryFee: Number(raw.delivery_fee ?? 0),
    platformFee: Number(raw.platform_fee ?? 0),
    taxAmount: Number(raw.tax_amount ?? 0),
    totalAmount: Number(raw.total_amount ?? 0),
    welcomeDiscountEligible: Boolean(raw.welcome_discount_eligible),
    welcomeOrdersUsed: Number(raw.welcome_orders_used ?? 0),
    welcomeOrdersRemaining: Number(raw.welcome_orders_remaining ?? 0),
    welcomeDiscountAmount: Number(raw.welcome_discount_amount ?? 0),
    promoDiscountAmount: Number(raw.promo_discount_amount ?? 0),
    discountAmount: Number(raw.discount_amount ?? 0),
    finalAmount: Number(raw.final_amount ?? raw.total_amount ?? 0),
  };
}

export function mapOrder(raw, rootMeta = null) {
  if (!raw || typeof raw !== "object") return null;
  const rawStatus = String(raw.status ?? rootMeta?.status ?? "pending");
  const lowerStatus = rawStatus.trim().toLowerCase();
  const riderRaw = rootMeta?.rider ?? raw.rider ?? null;
  const serverTimeStr = rootMeta?.server_time ?? raw.server_time ?? null;
  const acceptTimeoutMins = Number(
    rootMeta?.order_accept_timeout_minutes ??
      raw.order_accept_timeout_minutes ??
      5
  );

  const deliveryLoc = raw.delivery_location || null;

  return {
    id: Number(raw.id ?? 0),
    orderNumber: String(raw.order_number ?? ""),
    customerId: Number(raw.customer_id ?? 0),
    customerName: String(raw.customer_name ?? ""),
    restaurantId: Number(raw.restaurant_id ?? 0),
    restaurantName: String(raw.restaurant_name ?? ""),
    restaurantLogo: raw.restaurant_logo
      ? imageUrl(raw.restaurant_logo, "/images/restaurant-placeholder.svg")
      : null,
    restaurantPhone: String(raw.restaurant_phone || "+92 42 35761234"),
    restaurantLat: raw.restaurant_lat != null ? Number(raw.restaurant_lat) : 31.5204,
    restaurantLng: raw.restaurant_lng != null ? Number(raw.restaurant_lng) : 74.3587,
    lat:
      deliveryLoc?.lat != null
        ? Number(deliveryLoc.lat)
        : raw.lat != null
          ? Number(raw.lat)
          : 31.5112,
    lng:
      deliveryLoc?.lng != null
        ? Number(deliveryLoc.lng)
        : raw.lng != null
          ? Number(raw.lng)
          : 74.3422,
    rider: riderRaw
      ? {
          name: String(riderRaw.name || "Delivery Rider"),
          phone: riderRaw.phone || "",
          location: riderRaw.location
            ? {
                lat: Number(riderRaw.location.lat),
                lng: Number(riderRaw.location.lng),
                lastUpdate: riderRaw.location.last_update || null,
              }
            : null,
        }
      : null,
    eta: String(raw.eta || raw.delivery_time || "30-45 min"),
    rawStatus: lowerStatus,
    status: mapOrderStatus(lowerStatus),
    statusSubLabel:
      lowerStatus === "delivery_accepted" ? "Rider assigned" : null,
    orderType: raw.order_type || "delivery",
    subtotal: Number(raw.subtotal ?? 0),
    deliveryFee: Number(raw.delivery_fee ?? 0),
    taxAmount: Number(raw.tax_amount ?? 0),
    totalAmount: Number(raw.total_amount ?? 0),
    discountAmount: Number(raw.discount_amount ?? 0),
    welcomeDiscountApplied: Boolean(raw.welcome_discount_applied),
    finalAmount: Number(raw.final_amount ?? raw.total_amount ?? 0),
    paymentMethod: String(raw.payment_method ?? "Cash on Delivery"),
    houseNo: String(raw.house_no ?? ""),
    street: String(raw.street ?? ""),
    city: String(raw.city ?? ""),
    specialInstructions: String(raw.special_instructions ?? raw.note ?? ""),
    canceledByRole: raw.canceled_by_role || null,
    canceledAt: raw.canceled_at || null,
    cancelReason: raw.cancel_reason || raw.cancel_reason_message || null,
    cancelReasonCode: raw.cancel_reason_code || null,
    cancelNote: raw.cancel_note || null,
    acceptedAt: raw.accepted_at || null,
    createdAt: raw.created_at || "",
    createdAtMs:
      raw.created_at_ms ||
      (raw.created_at ? new Date(raw.created_at).getTime() : Date.now()),
    serverTimeMs: serverTimeStr ? new Date(serverTimeStr).getTime() : Date.now(),
    orderAcceptTimeoutMinutes: acceptTimeoutMins,
    items: Array.isArray(raw.items)
      ? raw.items.map((it) => ({
          id: it.id,
          itemId: Number(it.item_id ?? 0),
          name: String(it.item_name ?? it.name ?? "Menu Item"),
          quantity: Number(it.quantity ?? 1),
          price: Number(it.price ?? 0),
          lineTotal:
            it.line_total !== undefined
              ? Number(it.line_total)
              : Number(it.price ?? 0) * Number(it.quantity ?? 1),
          variationName: it.variation_name || null,
          addons: Array.isArray(it.addons) ? it.addons : [],
          removables: Array.isArray(it.removables) ? it.removables : [],
          customizationSummary: it.customization_summary || null,
          photo: it.photo ? imageUrl(it.photo) : null,
        }))
      : [],
  };
}

export function mapReview(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    id: Number(raw.id ?? 0),
    restaurantId: Number(raw.restaurant_id ?? 0),
    customerName: String(raw.customer_name ?? "Customer"),
    rating: Number(raw.rating ?? 5),
    comment: String(raw.comment ?? ""),
    createdAt: raw.created_at || "",
  };
}

export function mapChatMessage(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    id: Number(raw.id ?? raw.message_id ?? 0),
    senderRole: String(raw.sender_type ?? raw.sender_role ?? "customer"),
    message: String(raw.message ?? ""),
    isRead: raw.is_read !== undefined ? Boolean(raw.is_read) : null,
    createdAt: raw.created_at || "",
  };
}
