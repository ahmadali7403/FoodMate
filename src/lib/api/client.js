import { API_BASE } from "@/config/api";

export class ApiError extends Error {
  constructor(message, status = 500, details = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export async function apiClient(endpoint, options = {}) {
  const {
    body,
    token,
    timeoutMs = 5000,
    useProxy = false,
    silent = false,
    headers = {},
    ...rest
  } = options;

  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url =
    useProxy && typeof window !== "undefined"
      ? `/api/proxy${cleanEndpoint}`
      : endpoint.startsWith("http")
      ? endpoint
      : `${API_BASE}${cleanEndpoint}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const requestHeaders = {
    Accept: "application/json",
    ...headers,
  };

  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders["Content-Type"] = "application/json";
  }

  let resolvedToken = token;
  if (!resolvedToken && typeof window !== "undefined") {
    try {
      const { useAuthStore } = await import("@/store/useAuthStore");
      resolvedToken = useAuthStore.getState().token;
    } catch {
      // Ignore
    }
  }
  if (resolvedToken) {
    requestHeaders["Authorization"] = `Bearer ${resolvedToken}`;
  }

  try {
    const response = await fetch(url, {
      ...rest,
      headers: requestHeaders,
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
          ? body
          : JSON.stringify(body),
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await response.json() : await response.text();

    if (response.status === 401 && typeof window !== "undefined") {
      try {
        const { useAuthStore } = await import("@/store/useAuthStore");
        const { useUIStore } = await import("@/store/useUIStore");
        await useAuthStore.getState().logout();
        useUIStore.getState().addToast("Session expired. Please sign in again.", "warning");
        useUIStore.getState().openAuthModal("login");
      } catch {
        // Ignore
      }
    }

    if (!response.ok) {
      const msg =
        (typeof payload === "object" &&
          payload !== null &&
          (payload.message || payload.error)) ||
        `Request failed with status ${response.status}`;
      throw new ApiError(msg, response.status, payload);
    }

    if (
      typeof payload === "object" &&
      payload !== null &&
      (payload.success === false || payload.status === "error")
    ) {
      throw new ApiError(
        payload.message || payload.error || "API returned an error",
        response.status,
        payload
      );
    }

    return payload;
  } catch (err) {
    const normalized =
      err instanceof ApiError
        ? err
        : err?.name === "AbortError"
        ? new ApiError("Request timed out connecting to FoodMate.", 408)
        : new ApiError(err?.message || "Network error connecting to FoodMate.", 0);

    if (!silent && typeof window !== "undefined" && normalized.status !== 401) {
      try {
        const { useUIStore } = await import("@/store/useUIStore");
        useUIStore.getState().addToast(normalized.message, "error");
      } catch {
        // Ignore
      }
    }
    throw normalized;
  } finally {
    clearTimeout(timer);
  }
}
