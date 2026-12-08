import { readMockDb, writeMockDb } from "@/mocks/db";

export function handleAuthMock(endpoint, { body, headers }) {
  const db = readMockDb();

  if (endpoint === "signup.php") {
    const email = (body?.email || "").trim().toLowerCase();
    if (!email || !body?.password || !body?.name) {
      return { status: 400, data: { success: false, error: "validation_error", message: "Name, email, and password are required." } };
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return { status: 409, data: { success: false, error: "email_exists", message: "An account with this email already exists." } };
    }
    const newUser = {
      id: Date.now(),
      name: body.name,
      email,
      phone: body.phone || "",
      country_code: body.country_code || "+92",
      password: body.password,
      role: "customer",
      photo: null,
      address: "",
      welcome_orders_used: 0,
      token: `mock_token_${Date.now()}`,
    };
    db.users.push(newUser);
    writeMockDb(db);
    return {
      status: 200,
      data: { success: true, user_id: newUser.id, is_returning: false, welcome_orders_used: 0 },
    };
  }

  if (endpoint === "signin.php") {
    const email = (body?.email || "").trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === email && u.password === body?.password);
    if (!user) {
      return { status: 401, data: { success: false, error: "invalid_credentials", message: "Invalid email or password." } };
    }
    const token = user.token || `mock_token_${user.id}`;
    return {
      status: 200,
      data: {
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: "customer",
          token,
          welcome_orders_used: user.welcome_orders_used || 0,
        },
      },
    };
  }

  if (endpoint === "signin_otp.php" || endpoint === "forgot_password.php") {
    return { status: 200, data: { success: true, message: "OTP sent to email (mock code: 1234)." } };
  }

  if (endpoint === "verify_otp.php") {
    const email = (body?.email || "").trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === email) || db.users[0];
    if (body?.otp !== "1234" && body?.otp !== "123456") {
      return { status: 400, data: { success: false, error: "invalid_otp", message: "Invalid OTP (use 1234 in mock mode)." } };
    }
    return {
      status: 200,
      data: {
        success: true,
        user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: "customer", token: user.token },
      },
    };
  }

  if (endpoint === "reset_password.php") {
    return { status: 200, data: { success: true, message: "Password updated." } };
  }

  if (endpoint === "logout.php") {
    return { status: 200, data: { success: true } };
  }

  if (endpoint === "delete_account.php") {
    if (!headers?.Authorization) {
      return { status: 401, data: { success: false, error: "unauthorized", message: "Authentication required." } };
    }
    const cid = Number(body?.customer_id);
    const idx = db.users.findIndex((u) => Number(u.id) === cid);
    if (idx >= 0 && db.users[idx].password !== body?.password) {
      return { status: 403, data: { success: false, error: "wrong_password", message: "Incorrect password. Please try again." } };
    }
    const hasActiveOrder = (db.orders || []).some(
      (o) =>
        Number(o.customer_id) === cid &&
        !["delivered", "completed", "cancelled", "canceled", "rejected"].includes(
          String(o.status || "").toLowerCase()
        )
    );
    if (hasActiveOrder) {
      return {
        status: 400,
        data: {
          success: false,
          error: "active_orders",
          message:
            "You have an active order in progress. Please wait until it is delivered or cancelled before deleting your account.",
        },
      };
    }
    if (idx >= 0) {
      db.users.splice(idx, 1);
      db.addresses = (db.addresses || []).filter((a) => Number(a.customer_id) !== cid);
      writeMockDb(db);
    }
    return { status: 200, data: { success: true, message: "Account deleted." } };
  }

  return null;
}
