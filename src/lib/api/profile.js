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

  const rawUser = res?.user || (res?.data && res.data.id ? res.data : res?.id ? res : null);
  return {
    success: Boolean(res?.success),
    user: rawUser ? mapUser(rawUser) : null,
  };
}

/**
 * Update the authenticated customer's profile details.
 * @param {FormData | { id?: string|number, user_id?: string|number, name?: string, phone?: string, email?: string, address?: string, old_password?: string, new_password?: string }} payload
 * @returns {Promise<{ success: boolean, user: ReturnType<typeof mapUser>|null, message?: string }>}
 */
export async function updateProfile(payload) {
  const res = await request("update_profile.php", {
    method: "POST",
    body: payload,
    auth: true,
  });

  const rawUser =
    res?.user || (res?.data && res.data.id ? res.data : null);
  return {
    success: Boolean(res?.success),
    user: rawUser ? mapUser(rawUser) : null,
    message: res?.message,
  };
}
