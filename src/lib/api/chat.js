import { request } from "./http";
import { mapChatMessage } from "./mappers";

/**
 * Endpoint: GET /chat.php?action=get_messages (Bearer sent)
 * Params: { action:"get_messages", customer_id, restaurant_id, conversation_id? }
 * Response fields: { success, conversation_id, messages: [...] }
 */
export async function getOrderChat({ customerId, restaurantId, conversationId }) {
  const res = await request("chat.php", {
    method: "GET",
    params: {
      action: "get_messages",
      customer_id: customerId,
      restaurant_id: restaurantId,
      conversation_id: conversationId,
    },
    auth: true,
    silent: true,
  });

  const list = Array.isArray(res?.messages)
    ? res.messages
    : Array.isArray(res?.data)
      ? res.data
      : [];

  return {
    success: Boolean(res?.success ?? true),
    conversationId: res?.conversation_id ?? null,
    disabledMessage: res?.success === false ? res?.message || "Chat is currently disabled." : null,
    messages: list.map(mapChatMessage).filter(Boolean),
  };
}

/**
 * Endpoint: POST /chat.php?action=send_message (Bearer required)
 * Params: { customer_id, restaurant_id, sender_type:"customer", sender_id, message }
 * Response fields: { success, conversation_id, message_id, message? }
 */
export async function sendOrderChat(payload) {
  const res = await request("chat.php", {
    method: "POST",
    params: { action: "send_message" },
    body: {
      customer_id: payload.customer_id,
      restaurant_id: payload.restaurant_id,
      sender_type: "customer",
      sender_id: payload.sender_id ?? payload.customer_id,
      message: payload.message,
    },
    auth: true,
  });

  return {
    success: Boolean(res?.success),
    conversationId: res?.conversation_id ?? null,
    messageId: res?.message_id ?? null,
    message: res?.message,
  };
}
