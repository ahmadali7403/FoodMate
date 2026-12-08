import { request } from "@/lib/api/http";
import { mapOrder } from "@/lib/api/mappers";

/**
 * Endpoint: GET /get_order_customer.php (Bearer required)
 * Params: { customer_id, limit?, offset?, status?, order_number? }
 * Response fields: { success, orders: [...], server_time, order_accept_timeout_minutes }
 */
export async function getCustomerOrders(customerId, status) {
  const res = await request("get_order_customer.php", {
    params: { customer_id: customerId, status },
    auth: true,
    silent: true,
  });
  const list = Array.isArray(res) ? res : res?.orders || res?.data || [];
  const rootMeta = {
    server_time: res?.server_time || null,
    order_accept_timeout_minutes: res?.order_accept_timeout_minutes ?? 5,
  };
  return list.map((o) => mapOrder(o, rootMeta)).filter(Boolean);
}

/**
 * Endpoint: GET /track_order.php (Bearer required)
 * Params: { order_number }
 * Response fields: { success, order_details:{...}, rider:{name,phone,location:{lat,lng,last_update}|null}|null, status, server_time, order_accept_timeout_minutes }
 */
export async function trackOrder(orderNumber) {
  const res = await request("track_order.php", {
    params: { order_number: orderNumber },
    auth: true,
    silent: true,
  });
  const rawOrder = res?.order_details || res?.order || res?.data || res;
  return mapOrder(rawOrder, {
    status: res?.status,
    rider: res?.rider ?? null,
    server_time: res?.server_time || null,
    order_accept_timeout_minutes: res?.order_accept_timeout_minutes ?? 5,
  });
}

/**
 * Endpoint: GET /get_order_status.php (Bearer required)
 * Params: { order_id }
 * Response fields: { success, status, cancel_reason, cancel_note }
 */
export async function getOrderStatus(orderId) {
  return request("get_order_status.php", {
    params: { order_id: orderId },
    auth: true,
    silent: true,
  });
}

/**
 * Endpoint: POST /cancel_order.php (Bearer required)
 * Params: { order_number, actor_role:"customer", actor_id, reason_code?, note? }
 * Response fields: { success, message }
 */
export async function cancelOrder(payload) {
  return request("cancel_order.php", {
    method: "POST",
    auth: true,
    body: { ...payload, actor_role: "customer" },
  });
}
