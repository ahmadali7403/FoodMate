import {
  MOCK_ADDRESSES,
  MOCK_CHAT_MESSAGES,
  MOCK_ORDERS,
  MOCK_REVIEWS,
  MOCK_USERS,
  MOCK_WISHLIST,
} from "@/mocks/fixtures/restaurants";

const MOCK_DB_KEY = "foodmate_mock_db";

const DELIVERY_FLOW = [
  "Pending",
  "Accepted",
  "Preparing",
  "Ready for Pickup",
  "Out for Delivery",
  "Delivered",
];

const PICKUP_FLOW = ["Pending", "Accepted", "Preparing", "Ready for Pickup", "Delivered"];

function createInitialDb() {
  return {
    users: [...MOCK_USERS],
    addresses: [...MOCK_ADDRESSES],
    orders: [...MOCK_ORDERS],
    wishlist: [...MOCK_WISHLIST],
    reviews: [...MOCK_REVIEWS],
    chat: { ...MOCK_CHAT_MESSAGES },
    controls: {
      emptyArea: false,
      simulateError: false,
      slowNetwork: false,
      autoAdvance: true,
    },
  };
}

export function readMockDb() {
  if (typeof window === "undefined") {
    return createInitialDb();
  }
  try {
    const raw = window.localStorage.getItem(MOCK_DB_KEY);
    if (!raw) {
      const init = createInitialDb();
      window.localStorage.setItem(MOCK_DB_KEY, JSON.stringify(init));
      return init;
    }
    const parsed = JSON.parse(raw);
    return advanceOrderLifecycles(parsed);
  } catch {
    return createInitialDb();
  }
}

export function writeMockDb(db) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetMockDb() {
  const fresh = createInitialDb();
  writeMockDb(fresh);
  return fresh;
}

export function advanceOrderLifecycles(db) {
  if (!db?.orders || !db.controls?.autoAdvance) return db;
  const now = Date.now();
  let changed = false;

  const updatedOrders = db.orders.map((order) => {
    const status = order.status;
    if (["Delivered", "Cancelled", "Rejected"].includes(status)) return order;

    const createdMs = new Date(order.created_at_ms || now).getTime();
    const elapsedMs = Math.max(0, now - createdMs);

    // 5-minute auto-cancel if still Pending without acceptance
    if (status === "Pending" && elapsedMs >= 5 * 60 * 1000 && order.force_pending) {
      changed = true;
      return {
        ...order,
        status: "Cancelled",
        cancel_reason: "restaurant_no_response",
        cancel_note: "Auto-cancelled: Restaurant did not accept within 5 minutes.",
      };
    }

    if (order.manual_override) return order;

    const flow = order.order_type === "pickup" ? PICKUP_FLOW : DELIVERY_FLOW;
    const stepIdx = Math.min(flow.length - 1, Math.floor(elapsedMs / 20000));
    const nextStatus = flow[stepIdx];
    if (nextStatus && nextStatus !== status) {
      changed = true;
      return { ...order, status: nextStatus };
    }
    return order;
  });

  if (changed) {
    const next = { ...db, orders: updatedOrders };
    writeMockDb(next);
    return next;
  }
  return db;
}
