import { MOCK_RESTAURANTS } from "@/mocks/fixtures/restaurants";
import { readMockDb, writeMockDb } from "@/mocks/db";

export function handleProfileMock(endpoint, { method, params, body }) {
  const db = readMockDb();

  if (endpoint === "profile_get.php") {
    const user = db.users.find((u) => u.id === Number(params?.id)) || db.users[0];
    if (!user) return { status: 404, data: { success: false, error: "not_found" } };
    return { status: 200, data: { success: true, user } };
  }

  if (endpoint === "update_profile.php") {
    const payload =
      typeof FormData !== "undefined" && body instanceof FormData
        ? Object.fromEntries(body.entries())
        : body || {};

    const id = Number(payload.id || payload.user_id || db.users[0]?.id);
    const user = db.users.find((u) => u.id === id);
    if (!user) return { status: 404, data: { success: false, error: "not_found" } };

    if (payload.new_password) {
      if (payload.old_password && user.password && payload.old_password !== user.password) {
        return {
          status: 400,
          data: {
            success: false,
            error: "invalid_password",
            message: "Current password is incorrect.",
          },
        };
      }
      user.password = String(payload.new_password);
      writeMockDb(db);
      return {
        status: 200,
        data: { success: true, user, message: "Password updated successfully." },
      };
    }

    if (payload.name !== undefined) user.name = String(payload.name);
    if (payload.phone !== undefined) user.phone = String(payload.phone);
    if (payload.email !== undefined) user.email = String(payload.email);
    if (payload.address !== undefined) user.address = String(payload.address);
    if (payload.remove_photo === "1" || payload.remove_photo === true) {
      user.photo = null;
    } else if (payload.photo_preview) {
      user.photo = String(payload.photo_preview);
    }

    writeMockDb(db);
    return { status: 200, data: { success: true, user, message: "Profile updated." } };
  }

  if (endpoint === "get_addresses.php") {
    const cid = Number(params?.customer_id);
    const list = db.addresses.filter((a) => !cid || a.customer_id === cid);
    return { status: 200, data: { success: true, addresses: list } };
  }

  if (endpoint === "save_address.php") {
    let saved = null;
    if (body?.is_default) {
      const cid = Number(body?.customer_id);
      db.addresses = db.addresses.map((a) =>
        !cid || a.customer_id === cid ? { ...a, is_default: 0 } : a
      );
    }
    if (body?.id) {
      const idx = db.addresses.findIndex((a) => a.id === Number(body.id));
      if (idx >= 0) {
        db.addresses[idx] = { ...db.addresses[idx], ...body };
        saved = db.addresses[idx];
      }
    }
    if (!saved) {
      saved = {
        customer_id: Number(body?.customer_id || 1),
        label: body?.label || "Home",
        address_text: body?.address_text || "",
        house_no: body?.house_no || "",
        street: body?.street || "",
        city: body?.city || "Lahore",
        house_note: body?.house_note || "",
        lat: Number(body?.lat ?? 31.5204),
        lng: Number(body?.lng ?? 74.3587),
        is_default: body?.is_default ? 1 : 0,
        id: Date.now(),
      };
      db.addresses.push(saved);
    }
    writeMockDb(db);
    return { status: 200, data: { success: true, address: saved, message: "Address saved." } };
  }

  if (endpoint === "delete_address.php") {
    db.addresses = db.addresses.filter((a) => a.id !== Number(body?.id));
    writeMockDb(db);
    return { status: 200, data: { success: true } };
  }

  if (endpoint === "set_default_address.php") {
    db.addresses = db.addresses.map((a) => ({
      ...a,
      is_default: a.id === Number(body?.id) ? 1 : 0,
    }));
    writeMockDb(db);
    return { status: 200, data: { success: true } };
  }

  if (endpoint === "wishlist.php") {
    if (method === "POST") {
      const rid = Number(body?.restaurant_id);
      const act = body?.action;
      const exists = db.wishlist.includes(rid);
      if (act === "remove" || (!act && exists)) {
        db.wishlist = db.wishlist.filter((id) => id !== rid);
      } else if (act === "add" || (!act && !exists)) {
        if (!exists) db.wishlist = [rid, ...db.wishlist];
      }
      writeMockDb(db);
      return {
        status: 200,
        data: { success: true, message: "Wishlist updated." },
      };
    }
    const restaurants = MOCK_RESTAURANTS.filter((r) => db.wishlist.includes(r.id));
    return { status: 200, data: { success: true, count: restaurants.length, restaurants } };
  }

  // TODO_VERIFY against real API
  if (endpoint === "get_restaurant_reviews.php") {
    const rid = Number(params?.restaurant_id);
    const list = db.reviews.filter((r) => !rid || r.restaurant_id === rid);
    return { status: 200, data: { success: true, reviews: list } };
  }

  // TODO_VERIFY against real API
  if (endpoint === "add_restaurant_review.php") {
    db.reviews.unshift({
      id: Date.now(),
      restaurant_id: Number(body?.restaurant_id),
      customer_name: "Ali Khan",
      rating: Number(body?.rating || 5),
      comment: body?.comment || "",
      created_at: new Date().toISOString(),
    });
    writeMockDb(db);
    return { status: 200, data: { success: true, message: "Review submitted." } };
  }

  if (endpoint === "chat.php") {
    const cid = String(params?.customer_id || body?.customer_id || "0");
    const rid = String(params?.restaurant_id || body?.restaurant_id || "0");
    const convKey = `${cid}_${rid}`;
    if (method === "POST" || params?.action === "send_message") {
      const list = db.chat[convKey] || [];
      const msgId = Date.now();
      const newItem = {
        id: msgId,
        sender_type: body?.sender_type || "customer",
        sender_role: "customer",
        message: body?.message || "",
        is_read: true,
        created_at: new Date().toISOString(),
      };
      list.push(newItem);
      db.chat[convKey] = list;
      writeMockDb(db);
      return {
        status: 200,
        data: { success: true, conversation_id: convKey, message_id: msgId },
      };
    }
    return {
      status: 200,
      data: {
        success: true,
        conversation_id: convKey,
        messages: db.chat[convKey] || [],
      },
    };
  }

  return null;
}
