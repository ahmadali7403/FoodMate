import { readMockDb } from "@/mocks/db";
import { handleAuthMock } from "@/mocks/handlers/auth";
import { handleRestaurantsMock } from "@/mocks/handlers/restaurants";
import { handleOrdersMock } from "@/mocks/handlers/orders";
import { handleProfileMock } from "@/mocks/handlers/profile";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function mockRouter(endpoint, { method = "GET", params = {}, body, headers = {} } = {}) {
  const cleanEndpoint = endpoint.replace(/^\/+/, "").split("?")[0];
  const db = readMockDb();

  // Artificial 300-800ms delay (or 2000ms in slowNetwork mode)
  const delay = db.controls?.slowNetwork
    ? 2000
    : typeof window === "undefined"
    ? 0
    : 320 + Math.floor(Math.random() * 420);

  if (delay > 0) {
    await sleep(delay);
  }

  if (db.controls?.simulateError) {
    return {
      status: 500,
      data: {
        success: false,
        error: "simulated_network_error",
        message: "Simulated network error from Mock Controls.",
      },
    };
  }

  const ctx = { method, params, body, headers };
  return (
    handleAuthMock(cleanEndpoint, ctx) ||
    handleRestaurantsMock(cleanEndpoint, ctx) ||
    handleOrdersMock(cleanEndpoint, ctx) ||
    handleProfileMock(cleanEndpoint, ctx) || {
      status: 404,
      data: {
        success: false,
        error: "mock_not_implemented",
        message: `No mock handler for ${cleanEndpoint}`,
      },
    }
  );
}
