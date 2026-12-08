import { request } from "./http";
import { mapUser } from "./mappers";

/**
 * Fetch the authenticated customer's profile.
 * @param {string|number} userId
 * @returns {Promise<{ success: boolean, user: ReturnType<typeof mapUser> }>}
 */
export async function getProfile(userId) {
  const res = await request("profile_get.php", {
    method: "GET",
    params: { id: userId },
    auth: true,
    silent: true,
  });

  const rawUser = res?.user ?? res?.data ?? res;
  return {
    success: Boolean(res?.success),
    user: mapUser(rawUser),
  };
}

/**
 * Update the authenticated customer's profile details.
 * @param {{ user_id: string|number, name?: string, phone?: string, email?: string, avatar?: string }} payload
 * @returns {Promise<{ success: boolean, user: ReturnType<typeof mapUser>, message?: string }>}
 */
export async function updateProfile(payload) {
  const res = await request("update_profile.php", {
    method: "POST",
    body: payload,
    auth: true,
  });

  const rawUser = res?.user ?? res?.data ?? res;
  return {
    success: Boolean(res?.success),
    user: mapUser(rawUser),
    message: res?.message,
  };
}
