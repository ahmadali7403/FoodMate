import { request } from "@/lib/api/http";
import {
  mapAuthBanner,
  mapBanner,
  mapBrand,
  mapCategory,
  mapHomeImages,
  mapRestaurant,
  mapVoucher,
} from "@/lib/api/mappers";

/**
 * Endpoint: GET /categories.php
 * Params: none
 * Response fields: { success, categories: [{ id, name, image }] }
 */
export async function getCategories() {
  const res = await request("categories.php", { silent: true });
  return (res?.categories || res?.data || []).map(mapCategory).filter(Boolean);
}

/**
 * Endpoint: GET /banner_api.php
 * Params: { lat, lng, radius }
 * Response fields: { success, banners: [{ id, title, subtitle, image, restaurant_id }] }
 */
export async function getBanners({ lat, lng, radius = 10 } = {}) {
  const res = await request("banner_api.php", { params: { lat, lng, radius }, silent: true });
  return (res?.banners || res?.data || []).map(mapBanner).filter(Boolean);
}

/**
 * Endpoint: GET /get_home_images.php
 * Returns admin-configurable landing page images with built-in fallbacks.
 */
export async function getHomeImages() {
  try {
    const res = await request("get_home_images.php", { silent: true });
    return mapHomeImages(res?.images || res?.data || res);
  } catch {
    return mapHomeImages(null);
  }
}

/**
 * Endpoint: GET /get_auth_banner.php
 * Returns admin-configurable Login / Sign Up / OTP modal banner and copy with built-in fallbacks.
 */
export async function getAuthBanner() {
  try {
    const res = await request("get_auth_banner.php", { silent: true });
    return mapAuthBanner(res?.auth || res?.banner || res?.data || res);
  } catch {
    return mapAuthBanner(null);
  }
}

/**
 * Endpoint: GET /restaurants_nearby.php
 * Params: { lat, lng, radius, limit, offset, brand_id?, home_chef? } (distances/radius in miles)
 * Response fields: { success, count, radius, limit, offset, restaurants: [...] }
 */
export async function getNearbyRestaurantsPage({
  lat,
  lng,
  radius = 10,
  limit = 10,
  offset = 0,
  brandId,
  homeChef,
} = {}) {
  const res = await request("restaurants_nearby.php", {
    params: {
      lat,
      lng,
      radius,
      limit,
      offset,
      brand_id: brandId,
      home_chef: homeChef ? 1 : undefined,
    },
    silent: true,
  });
  return {
    count: Number(res?.count ?? res?.restaurants?.length ?? 0),
    radius: Number(res?.radius ?? radius),
    limit: Number(res?.limit ?? limit),
    offset: Number(res?.offset ?? offset),
    restaurants: (res?.restaurants || res?.data || []).map(mapRestaurant).filter(Boolean),
  };
}

/**
 * Convenience wrapper returning flat restaurant array from GET /restaurants_nearby.php
 */
export async function getNearbyRestaurants(params = {}) {
  const page = await getNearbyRestaurantsPage({ limit: 20, offset: 0, ...params });
  return page.restaurants;
}

/**
 * Endpoint: GET /get_top_restaurants.php
 * Params: { lat, lng, radius }
 * Response fields: { success, restaurants: [...] }
 */
export async function getTopRestaurants({ lat, lng, radius = 10 } = {}) {
  const res = await request("get_top_restaurants.php", {
    params: { lat, lng, radius },
    silent: true,
  });
  return (res?.restaurants || res?.data || []).map(mapRestaurant).filter(Boolean);
}

/**
 * Endpoint: GET /new_restaurants_get.php
 * Params: { lat, lng }
 * Response fields: { success, restaurants: [...] }
 */
export async function getNewRestaurants({ lat, lng } = {}) {
  const res = await request("new_restaurants_get.php", {
    params: { lat, lng },
    silent: true,
  });
  return (res?.restaurants || res?.data || []).map(mapRestaurant).filter(Boolean);
}

/**
 * Endpoint: GET /restaurants_by_category.php
 * Params: { category_id, lat, lng }
 * Response fields: { success, restaurants: [...] }
 */
export async function getRestaurantsByCategory({ categoryId, lat, lng } = {}) {
  const res = await request("restaurants_by_category.php", {
    params: { category_id: categoryId, lat, lng },
    silent: true,
  });
  return (res?.restaurants || res?.data || []).map(mapRestaurant).filter(Boolean);
}

/**
 * Endpoint: GET /get_brands.php
 * Params: none
 * Response fields: { success, brands: [{ id, name, logo }] }
 */
export async function getBrands() {
  const res = await request("get_brands.php", { silent: true });
  return (res?.brands || res?.data || []).map(mapBrand).filter(Boolean);
}

/**
 * Endpoint: GET /get_offers.php
 * Params: none
 * Response fields: { success, offers: [{ id, code, title, description, ... }] }
 */
/**
 * Endpoint: GET /get_offers.php
 * Params: { lat, lng, radius }
 * Response fields: { success, offers: [...] } (or { restaurants: [...] })
 */
export async function getOffers({ lat, lng, radius = 10 } = {}) {
  try {
    const res = await request("get_offers.php", {
      params: { lat, lng, radius },
      silent: true,
    });
    const rawList = res?.restaurants || res?.offers || res?.data || [];
    return rawList.map(mapRestaurant).filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Endpoint: GET /restaurants_get.php
 * Params: { id }
 * Response fields: { success, restaurant: { id, name, logo, cover, rating, status, is_open, closed_reason, next_open_text, ... } }
 */
export async function getRestaurantById(id) {
  const res = await request("restaurants_get.php", { params: { id }, silent: true });
  return mapRestaurant(res?.restaurant || res?.data || res);
}

/**
 * Endpoint: GET /get_delivery_charges.php
 * Params: { restaurant_id }
 * Response fields: { success, delivery_charges }
 */
export async function getDeliveryCharges(restaurantId) {
  const res = await request("get_delivery_charges.php", {
    params: { restaurant_id: restaurantId },
    silent: true,
  });
  return Number(res?.data?.delivery_charges ?? res?.delivery_charges ?? 0);
}

/**
 * Endpoint: GET /get_legal_page.php
 * Params: { slug }
 * Response fields: { success, page: { slug, title, content, version, updated_at } }
 */
export async function getLegalPage(slug) {
  const res = await request("get_legal_page.php", {
    params: { slug },
    silent: true,
  });
  const page = res?.page || res;
  return {
    title: page?.title || null,
    content: page?.content || page?.body || null,
  };
}
