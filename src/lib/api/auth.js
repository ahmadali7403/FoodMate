import { request } from "@/lib/api/http";
import { mapUser } from "@/lib/api/mappers";

/**
 * Endpoint: POST /signup.php
 * Params: { name, email, phone, country_code:"+92", password, confirm_password, role:"customer", device_id, referral_code?, terms_accepted:true }
 * Response fields: { success, message, user }
 */
export async function signup(payload) {
  return request("signup.php", {
    method: "POST",
    body: {
      ...payload,
      country_code: "+92",
      role: "customer",
      terms_accepted: true,
    },
  });
}

/**
 * Endpoint: POST /signin.php
 * Params: { email, password, device_id }
 * Response fields: { success, user: { id, name, email, role, restaurant_id, warning_count, cod_blocked, warning_reason } }
 * Note: Non-customer accounts are rejected client-side; raw token is stripped by proxy cookie handler.
 */
export async function signin({ email, password, device_id }) {
  const res = await request("signin.php", {
    method: "POST",
    body: { email, password, device_id },
  });
  if (res?.user && res.user.role && res.user.role !== "customer") {
    throw new Error("Please use the FoodMate app for restaurant accounts");
  }
  return { ...res, user: res?.user ? mapUser(res.user) : null, token: res?.user?.token || null };
}

/**
 * Endpoint: POST /signin_otp.php
 * Params: { email }
 * Response fields: { success, message }
 */
export async function signinOtp(email) {
  return request("signin_otp.php", {
    method: "POST",
    body: { email },
  });
}

/**
 * Endpoint: POST /verify_otp.php
 * Params: { email, otp, device_id, purpose? }
 * Response fields: { success, user }
 */
export async function verifyOtp({ email, otp, device_id, purpose }) {
  const res = await request("verify_otp.php", {
    method: "POST",
    body: { email, otp, device_id, purpose },
  });
  if (res?.user && res.user.role && res.user.role !== "customer") {
    throw new Error("Please use the FoodMate app for restaurant accounts");
  }
  return { ...res, user: res?.user ? mapUser(res.user) : null, token: res?.user?.token || null };
}

/**
 * Endpoint: POST /forgot_password.php
 * Params: { email }
 * Response fields: { success, message }
 */
export async function forgotPassword(email) {
  return request("forgot_password.php", {
    method: "POST",
    body: { email },
  });
}

/**
 * Endpoint: POST /reset_password.php
 * Params: { email, otp, new_password }
 * Response fields: { success, message }
 */
export async function resetPassword({ email, otp, new_password }) {
  return request("reset_password.php", {
    method: "POST",
    body: { email, otp, new_password },
  });
}

/**
 * Endpoint: POST /logout.php
 * Params: { user_id }
 * Response fields: { success }
 */
export async function logout(userId) {
  return request("logout.php", { method: "POST", silent: true, body: { user_id: userId } });
}

/**
 * Endpoint: POST /delete_account.php (Bearer required)
 * Params: { customer_id, password }
 * Response fields: { success, message }
 */
export async function deleteAccount(customerId, password) {
  return request("delete_account.php", {
    method: "POST",
    auth: true,
    body: { customer_id: customerId, password },
  });
}

export const signupCustomer = signup;
export const signinCustomer = signin;
export const requestOtpSignin = signinOtp;
export const verifyOtpSignin = verifyOtp;
