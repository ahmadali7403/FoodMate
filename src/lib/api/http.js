import { API_BASE } from "@/config/api";

export class ApiError extends Error {
  constructor(message, status = 500, errorCode = "error", details = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = errorCode;
    this.error = errorCode;
    this.details = details;
  }
}

function buildQueryString(params) {
  if (!params || typeof params !== "object") return "";
  const entries = Object.entries(params).filter(
    ([, val]) => val !== undefined && val !== null && val !== ""
  );
  if (entries.length === 0) return "";
  const search = new URLSearchParams();
  for (const [key, val] of entries) {
    search.set(key, String(val));
  }
  return `?${search.toString()}`;
}

function normalizeFailure(payload, status) {
  const rawError = payload?.error;
  const code = typeof rawError === "string" && rawError.trim() ? rawError.trim() : "error";
  const message =
    payload?.message ||
    (typeof rawError === "string" && rawError.trim() ? rawError.trim() : "") ||
    "Something went wrong";
  return new ApiError(message, status, code, payload);
}

function isAuthBlockedResponse(status, errCode, authRequired, silent) {
  // Never auto-logout on silent background polls (ActiveOrderBar, Navbar wishlist, etc.)
  if (!authRequired || silent) return false;
  if (status === 401 || errCode === "unauthorized") return true;
  return false;
}

/**
 * Unified HTTP request wrapper.
 * - When NEXT_PUBLIC_USE_MOCK === "true", delegates to mockRouter.
 * - Otherwise routes browser requests through /api/proxy/* (never calling foodmate.pk directly from browser),
 *   so httpOnly fm_token cookies are attached server-side as Authorization: Bearer.
 */
export async function request(
  endpoint,
  { method = "GET", params = {}, body, auth = false, timeoutMs = 10000, silent = false } = {}
) {
  const useMock = process.env.NEXT_PUBLIC_USE_MOCK === "true";
  const cleanEndpoint = endpoint.replace(/^\/+/, "");

  const headers = { Accept: "application/json" };

  if (useMock) {
    let mockAuth = null;
    if (typeof window !== "undefined") {
      try {
        const { useAuthStore } = await import("@/store/useAuthStore");
        const st = useAuthStore.getState();
        if (st.user?.id) {
          mockAuth = "Bearer mock_cookie_session";
        }
      } catch {
        // Ignore
      }
    }
    if (mockAuth) headers["Authorization"] = mockAuth;

    const { mockRouter } = await import("@/mocks/router");
    const mockRes = await mockRouter(cleanEndpoint, {
      method,
      params,
      body,
      headers,
    });

    const payload = mockRes?.data;
    const failed =
      mockRes.status >= 400 ||
      payload?.success === false ||
      Boolean(payload?.error);

    if (failed) {
      const err = normalizeFailure(payload, mockRes.status);
      if (isAuthBlockedResponse(mockRes.status, err.code, auth, silent) && typeof window !== "undefined") {
        try {
          const { useAuthStore } = await import("@/store/useAuthStore");
          const { useUIStore } = await import("@/store/useUIStore");
          await useAuthStore.getState().logout();
          useUIStore.getState().openAuthModal("login", window.location.pathname);
        } catch {
          // Ignore
        }
      } else if (!silent && typeof window !== "undefined") {
        const { useUIStore } = await import("@/store/useUIStore");
        useUIStore.getState().addToast(err.message, "error");
      }
      throw err;
    }

    return payload;
  }

  const qs = buildQueryString(params);
  const url =
    typeof window !== "undefined"
      ? `/api/proxy/${cleanEndpoint}${qs}`
      : `${API_BASE}/${cleanEndpoint}${qs}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  if (body !== undefined && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  try {
    const response = await fetch(url, {
      method,
      headers,
      credentials: "same-origin",
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
      ? await response.json()
      : await response.text();

    const parsedObj = typeof payload === "object" && payload !== null ? payload : {};
    const failed =
      !response.ok ||
      parsedObj.success === false ||
      Boolean(parsedObj.error);

    if (failed) {
      const err = normalizeFailure(parsedObj, response.status);
      if (isAuthBlockedResponse(response.status, err.code, auth, silent) && typeof window !== "undefined") {
        try {
          const { useAuthStore } = await import("@/store/useAuthStore");
          const { useUIStore } = await import("@/store/useUIStore");
          await useAuthStore.getState().logout();
          useUIStore.getState().openAuthModal("login", window.location.pathname);
        } catch {
          // Ignore
        }
      } else if (!silent && typeof window !== "undefined") {
        const { useUIStore } = await import("@/store/useUIStore");
        useUIStore.getState().addToast(err.message, "error");
      }
      throw err;
    }

    return payload;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    const message =
      err?.name === "AbortError"
        ? "Request timed out. Please try again."
        : err?.message || "Network error. Please check your connection.";
    const apiErr = new ApiError(message, 0, "network_error");
    if (!silent && typeof window !== "undefined") {
      try {
        const { useUIStore } = await import("@/store/useUIStore");
        useUIStore.getState().addToast(message, "error");
      } catch {
        // Ignore
      }
    }
    throw apiErr;
  } finally {
    clearTimeout(timer);
  }
}
