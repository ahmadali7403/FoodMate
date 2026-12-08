const DEVICE_ID_KEY = "foodmate_device_id";

export function getOrCreateDeviceId() {
  if (typeof window === "undefined") return "web_server";
  try {
    let existing = window.localStorage.getItem(DEVICE_ID_KEY);
    if (!existing) {
      const uuid =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      existing = `web_${uuid}`;
      window.localStorage.setItem(DEVICE_ID_KEY, existing);
    }
    return existing;
  } catch {
    return `web_${Date.now()}`;
  }
}
