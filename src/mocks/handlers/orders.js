import { MOCK_RESTAURANTS, MOCK_VOUCHERS } from "@/mocks/fixtures/restaurants";
import { MOCK_MENU_ITEMS } from "@/mocks/fixtures/menu_items";
import { readMockDb, writeMockDb } from "@/mocks/db";

function distanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function validateOrderAvailability(restaurant, body) {
  if (!restaurant) return null;
  if (restaurant.status === "closed" || restaurant.is_open === false) {
    return {
      status: 400,
      data: {
        success: false,
        error: "restaurant_closed",
        message: `${restaurant.name} is currently closed and not accepting orders.`,
      },
    };
  }
  if (
    body?.order_type !== "pickup" &&
    body?.lat != null &&
    body?.lng != null &&
    restaurant.lat != null &&
    restaurant.lng != null
  ) {
    const dist = distanceKm(
      Number(body.lat),
      Number(body.lng),
      Number(restaurant.lat),
      Number(restaurant.lng)
    );
    const maxKm = Number(restaurant.service_radius || 15);
    if (dist > maxKm) {
      return {
        status: 400,
        data: {
          success: false,
          error: "out_of_radius",
          message: `Selected address is ${dist.toFixed(1)} km away, outside ${restaurant.name}'s ${maxKm} km delivery radius.`,
        },
      };
    }
  }
  return null;
}

function computeQuote(db, body) {
  const restaurant = MOCK_RESTAURANTS.find((r) => r.id === Number(body?.restaurant_id));
  const user = db.users.find((u) => u.id === Number(body?.customer_id));
  const orderType = body?.order_type === "pickup" ? "pickup" : "delivery";

  const subtotal_raw = (() => {
    let total = 0;
    for (const cartItem of body?.items || []) {
      const menuItem = MOCK_MENU_ITEMS.find((m) => m.id === Number(cartItem.item_id));
      if (!menuItem) continue;
      let unit = Number(menuItem.price ?? 0);

      if (cartItem.variation_id && Array.isArray(menuItem.variations)) {
        const v = menuItem.variations.find((vr) => vr.id === Number(cartItem.variation_id));
        if (v) unit = Number(v.price);
      }

      const groupOpts = (menuItem.option_groups || []).flatMap((g) => g.options || []);
      for (const addon of cartItem.addons || []) {
        const addonName = String(addon?.name || addon || "").toLowerCase();
        const a =
          (menuItem.addons || []).find(
            (ad) => String(ad.name).toLowerCase() === addonName
          ) || groupOpts.find((go) => String(go.name).toLowerCase() === addonName);
        if (a) unit += Number(a.price || 0);
      }
      total += unit * Number(cartItem.quantity || 1);
    }
    return total;
  })();
  const subtotal = subtotal_raw;

  const delivery_fee = orderType === "pickup" ? 0 : Number(restaurant?.delivery_charges ?? 80);
  const platform_fee = 0;
  const tax_amount = Math.round(subtotal * 0.1);
  const total_amount = subtotal + delivery_fee + platform_fee + tax_amount;

  const welcome_orders_used = Number(user?.welcome_orders_used || 0);
  const welcome_discount_eligible = welcome_orders_used < 3;
  const welcome_orders_remaining = Math.max(0, 3 - welcome_orders_used);
  const welcome_discount_amount = welcome_discount_eligible
    ? Math.round(subtotal * 0.3)
    : 0;

  let promo_discount_amount = 0;
  // Welcome and promo do NOT stack on real server
  if (welcome_discount_amount === 0 && body?.discount_code) {
    const voucher = MOCK_VOUCHERS.find(
      (v) => v.code.toLowerCase() === String(body.discount_code).trim().toLowerCase()
    );
    if (voucher && subtotal >= (voucher.min_order || 0)) {
      promo_discount_amount =
        voucher.discount_type === "percent"
          ? Math.min(250, Math.round((subtotal * voucher.discount_value) / 100))
          : Number(voucher.discount_value || 0);
    }
  }

  const discount_amount = Math.min(
    Math.round(subtotal * 0.5),
    welcome_discount_amount + promo_discount_amount
  );
  const final_amount = Math.max(0, total_amount - discount_amount);

  return {
    subtotal,
    delivery_fee,
    platform_fee,
    tax_amount,
    total_amount,
    welcome_discount_eligible,
    welcome_orders_used,
    welcome_orders_remaining,
    welcome_discount_amount,
    promo_discount_amount,
    discount_amount,
    final_amount,
  };
}

export function handleOrdersMock(endpoint, { params, body, headers }) {
  const db = readMockDb();

  // TODO_VERIFY against real API
  if (endpoint === "get_vouchers.php") {
    return { status: 200, data: { success: true, vouchers: MOCK_VOUCHERS } };
  }

  if (endpoint === "apply_voucher.php" || endpoint === "check_discount.php") {
    const quote = computeQuote(db, body);
    if (quote.promo_discount_amount <= 0) {
      return { status: 400, data: { status: "error", success: false, message: "Voucher code is invalid or minimum order not met." } };
    }
    return {
      status: 200,
      data: { status: "success", success: true, promo_discount_amount: quote.promo_discount_amount },
    };
  }

  if (endpoint === "calculate_checkout.php") {
    if (!headers?.Authorization) {
      return { status: 401, data: { success: false, error: "unauthorized", message: "Sign in required." } };
    }
    const restaurant = MOCK_RESTAURANTS.find((r) => r.id === Number(body?.restaurant_id));
    const blocked = validateOrderAvailability(restaurant, body);
    if (blocked) return blocked;
    const quote = computeQuote(db, body);
    return { status: 200, data: { success: true, ...quote } };
  }

  if (endpoint === "add_orders.php") {
    if (!headers?.Authorization) {
      return { status: 401, data: { success: false, error: "unauthorized", message: "Sign in required." } };
    }
    const restaurant = MOCK_RESTAURANTS.find((r) => r.id === Number(body?.restaurant_id));
    const blocked = validateOrderAvailability(restaurant, body);
    if (blocked) return blocked;

    const quote = computeQuote(db, body);
    const id = Date.now();
    const orderNumber = `FM-2026-${String(id).slice(-6)}`;
    const nowIso = new Date().toISOString();

    const mappedItems = (body?.items || []).map((it, idx) => {
      const menuItem = MOCK_MENU_ITEMS.find((m) => m.id === Number(it.item_id));
      const price = Number(menuItem?.delivery_price ?? menuItem?.price ?? 0);
      return {
        id: id + idx,
        item_id: it.item_id,
        item_name: menuItem?.name || "Menu Item",
        quantity: it.quantity || 1,
        price,
        line_total: price * (it.quantity || 1),
      };
    });

    const newOrder = {
      id,
      order_number: orderNumber,
      customer_id: Number(body?.customer_id),
      restaurant_id: Number(body?.restaurant_id),
      restaurant_name: restaurant?.name || "FoodMate Partner",
      restaurant_logo: restaurant?.logo || null,
      restaurant_phone: restaurant?.phone || "+92 42 35761234",
      restaurant_lat: restaurant?.lat ?? 31.5204,
      restaurant_lng: restaurant?.lng ?? 74.3587,
      eta: restaurant?.delivery_time || "30-45 min",
      status: "Pending",
      order_type: body?.order_type || "delivery",
      ...quote,
      welcome_discount_applied: quote.welcome_discount_amount > 0 ? 1 : 0,
      payment_method: "Cash on Delivery",
      payment_status: "pending",
      lat: Number(body?.lat ?? 31.5112),
      lng: Number(body?.lng ?? 74.3422),
      house_no: body?.house_no || "",
      street: body?.street || "",
      city: body?.city || "Lahore",
      special_instructions: body?.special_instructions || "",
      created_at: nowIso,
      created_at_ms: Date.now(),
      items: mappedItems,
    };

    db.orders.unshift(newOrder);
    const user = db.users.find((u) => u.id === Number(body?.customer_id));
    if (user && quote.welcome_discount_amount > 0) {
      user.welcome_orders_used = Number(user.welcome_orders_used || 0) + 1;
    }
    writeMockDb(db);

    return {
      status: 200,
      data: {
        success: true,
        order_id: id,
        order_number: orderNumber,
        order: newOrder,
      },
    };
  }

  if (endpoint === "get_order_customer.php") {
    const customerId = Number(params?.customer_id);
    const list = db.orders.filter((o) => !customerId || o.customer_id === customerId);
    return {
      status: 200,
      data: {
        success: true,
        orders: list,
        server_time: new Date().toISOString(),
        order_accept_timeout_minutes: 5,
      },
    };
  }

  if (endpoint === "track_order.php") {
    const orderNumber = String(params?.order_number || "");
    const found = db.orders.find((o) => o.order_number === orderNumber);
    if (!found) {
      return { status: 404, data: { success: false, error: "not_found", message: "Order not found." } };
    }
    return {
      status: 200,
      data: {
        success: true,
        order_details: found,
        rider: null,
        status: found.status,
        server_time: new Date().toISOString(),
        order_accept_timeout_minutes: 5,
      },
    };
  }

  if (endpoint === "get_order_status.php") {
    const orderId = Number(params?.order_id);
    const found = db.orders.find((o) => o.id === orderId);
    if (!found) {
      return { status: 404, data: { success: false, error: "not_found", message: "Order not found." } };
    }
    return {
      status: 200,
      data: {
        success: true,
        status: found.status,
        cancel_reason: found.cancel_reason || null,
        cancel_note: found.cancel_note || null,
      },
    };
  }

  if (endpoint === "cancel_order.php") {
    const found = db.orders.find((o) => o.order_number === body?.order_number);
    if (!found) {
      return { status: 404, data: { success: false, error: "not_found", message: "Order not found." } };
    }
    if (found.status !== "Pending") {
      return { status: 400, data: { success: false, error: "cannot_cancel", message: "Order can only be cancelled before restaurant accepts." } };
    }
    found.status = "Cancelled";
    found.cancel_reason = body?.reason_code || "customer_requested";
    found.cancel_note = body?.note || "Cancelled by customer.";
    writeMockDb(db);
    return { status: 200, data: { success: true, message: "Order cancelled." } };
  }

  return null;
}
