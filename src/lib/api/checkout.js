import { request } from "@/lib/api/http";
import { mapCheckoutQuote, mapOrder, mapVoucher } from "@/lib/api/mappers";

/**
 * Endpoint: GET /get_vouchers.php
 * Params: none
 * Response fields: { success, vouchers: [...] }
 */
export async function getVouchers() {
  const res = await request("get_vouchers.php", { silent: true });
  const list = Array.isArray(res) ? res : res?.vouchers || res?.data || [];
  return list.map(mapVoucher).filter(Boolean);
}

/**
 * Endpoint: POST /apply_voucher.php
 * Params: { code, restaurant_id, customer_id, items }
 * Response fields: { status:"success", promo_discount_amount }
 */
export async function applyVoucher(payload) {
  return request("apply_voucher.php", { method: "POST", auth: true, body: payload });
}

/**
 * Endpoint: POST /check_discount.php
 * Params: { code, restaurant_id, customer_id, items }
 * Response fields: { status:"success", promo_discount_amount }
 */
export async function checkDiscount(payload) {
  return request("check_discount.php", { method: "POST", auth: true, body: payload });
}

/**
 * Endpoint: POST /calculate_checkout.php (Bearer required)
 * Params: { customer_id, restaurant_id, order_type, discount_code?, device_id, items:[{ item_id, variation_id?, quantity, addons:[{name}], removables:[{name}], note? }] }
 * Response fields: { success, subtotal, delivery_fee, platform_fee, tax_amount, total_amount, welcome_discount_eligible, welcome_orders_used, welcome_orders_remaining, welcome_discount_amount, promo_discount_amount, discount_amount, final_amount }
 */
export async function calculateCheckout(payload) {
  const res = await request("calculate_checkout.php", {
    method: "POST",
    auth: true,
    silent: true,
    body: payload,
  });
  return mapCheckoutQuote(res);
}

/**
 * Endpoint: POST /add_orders.php (Bearer required)
 * Params: { customer_id, restaurant_id, payment_method:"Cash on Delivery", special_instructions, lat, lng, house_no, street, city, order_type, discount_code?, device_id, items }
 * Response fields: { success, order_id, order_number, discount_applied, discount_amount, total_amount, final_amount, welcome_discount_applied, welcome_discount_amount, welcome_orders_used }
 * Note: Strips sensitive owner_fcm_token and owner_id fields before returning to UI.
 */
export async function placeOrder(payload) {
  const res = await request("add_orders.php", {
    method: "POST",
    auth: true,
    body: { ...payload, payment_method: "Cash on Delivery" },
  });

  // Never store, log or expose owner_fcm_token or owner_id
  const {
    owner_fcm_token: _omitToken,
    owner_id: _omitOwnerId,
    ...sanitized
  } = res || {};
  void _omitToken;
  void _omitOwnerId;

  return {
    ...sanitized,
    order: sanitized?.order ? mapOrder(sanitized.order) : null,
  };
}
