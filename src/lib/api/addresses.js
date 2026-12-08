import { request } from "./http";
import { mapAddress } from "./mappers";

/**
 * Fetch saved delivery addresses for a customer.
 * @param {string|number} customerId
 * @returns {Promise<{ success: boolean, addresses: Array<ReturnType<typeof mapAddress>> }>}
 */
export async function getAddresses(customerId) {
  const res = await request("get_addresses.php", {
    method: "GET",
    params: { customer_id: customerId },
    auth: true,
  });

  const list = Array.isArray(res?.addresses)
    ? res.addresses
    : Array.isArray(res?.data)
      ? res.data
      : [];

  return {
    success: Boolean(res?.success),
    addresses: list.map(mapAddress),
  };
}

/**
 * Create or update a delivery address.
 * @param {object} payload
 * @returns {Promise<{ success: boolean, address: ReturnType<typeof mapAddress>, message?: string }>}
 */
export async function saveAddress(payload) {
  const res = await request("save_address.php", {
    method: "POST",
    body: payload,
    auth: true,
  });

  const rawAddress = res?.address ?? res?.data ?? null;
  return {
    success: Boolean(res?.success),
    address: rawAddress ? mapAddress(rawAddress) : null,
    message: res?.message,
  };
}

/**
 * Delete a saved delivery address.
 * @param {string|number} id
 * @param {string|number} customerId
 * @returns {Promise<{ success: boolean, message?: string }>}
 */
export async function deleteAddress(id, customerId) {
  const res = await request("delete_address.php", {
    method: "POST",
    body: { id, customer_id: customerId },
    auth: true,
  });

  return {
    success: Boolean(res?.success),
    message: res?.message,
  };
}

/**
 * Set a saved address as the default delivery address.
 * @param {string|number} id
 * @param {string|number} customerId
 * @returns {Promise<{ success: boolean, message?: string }>}
 */
export async function setDefaultAddress(id, customerId) {
  const res = await request("set_default_address.php", {
    method: "POST",
    body: { id, customer_id: customerId },
    auth: true,
  });

  return {
    success: Boolean(res?.success),
    message: res?.message,
  };
}
