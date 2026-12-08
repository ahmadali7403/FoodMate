import { resolveMediaUrl } from "@/config/api";

export function formatCurrency(amount) {
  const num = typeof amount === "string" ? parseFloat(amount) : Number(amount);
  if (amount === null || amount === undefined || Number.isNaN(num)) {
    return "Rs. 0";
  }
  return `Rs. ${Math.round(num).toLocaleString("en-PK")}`;
}

export function formatRating(rating) {
  if (rating === null || rating === undefined || rating === "") return null;
  const num = typeof rating === "string" ? parseFloat(rating) : Number(rating);
  if (Number.isNaN(num) || num <= 0) return null;
  return num.toFixed(1);
}

export function getImageUrl(path, fallback = "/images/food-placeholder.svg") {
  return resolveMediaUrl(path) || fallback;
}

export function parseRestaurantIdFromSlug(slug) {
  if (!slug) return null;
  const str = decodeURIComponent(String(slug)).trim();
  if (/^\d+$/.test(str)) return Number(str);
  const match = str.match(/-(\d+)$/);
  return match ? Number(match[1]) : null;
}
