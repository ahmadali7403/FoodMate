"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAuthBanner,
  getBanners,
  getBrands,
  getCategories,
  getDeliveryCharges,
  getHomeImages,
  getLegalPage,
  getNearbyRestaurants,
  getNearbyRestaurantsPage,
  getNewRestaurants,
  getOffers,
  getRestaurantById,
  getRestaurantsByCategory,
  getTopRestaurants,
} from "@/lib/api/restaurants";
import { getPopularItems, getRestaurantMenu } from "@/lib/api/menu";
import { searchAll } from "@/lib/api/search";
import { addRestaurantReview, getRestaurantReviews } from "@/lib/api/reviews";

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 1000 * 60 * 10,
  });
}

export function useBanners({ lat, lng, radius = 10 } = {}) {
  return useQuery({
    queryKey: ["banners", lat, lng, radius],
    queryFn: () => getBanners({ lat, lng, radius }),
    staleTime: 1000 * 60 * 5,
  });
}

export function useHomeImages() {
  return useQuery({
    queryKey: ["home-images"],
    queryFn: getHomeImages,
    staleTime: 1000 * 60 * 5,
  });
}

export function useAuthBanner() {
  return useQuery({
    queryKey: ["auth-banner"],
    queryFn: getAuthBanner,
    staleTime: 1000 * 60 * 5,
  });
}

export function useNearbyRestaurants({
  lat,
  lng,
  radius = 10,
  limit = 10,
  offset = 0,
  brandId,
  homeChef,
  enabled = true,
} = {}) {
  return useQuery({
    queryKey: ["restaurants", "nearby", lat, lng, radius, limit, offset, brandId ?? null, Boolean(homeChef)],
    queryFn: () =>
      getNearbyRestaurants({ lat, lng, radius, limit, offset, brandId, homeChef }),
    enabled: Boolean(enabled && lat != null && lng != null),
    staleTime: 1000 * 60 * 2,
  });
}

export function useNearbyRestaurantsPage({
  lat,
  lng,
  radius = 10,
  limit = 10,
  offset = 0,
  brandId,
  homeChef,
  enabled = true,
} = {}) {
  return useQuery({
    queryKey: ["restaurants", "nearby-page", lat, lng, radius, limit, offset, brandId ?? null, Boolean(homeChef)],
    queryFn: () =>
      getNearbyRestaurantsPage({ lat, lng, radius, limit, offset, brandId, homeChef }),
    enabled: Boolean(enabled && lat != null && lng != null),
    staleTime: 1000 * 60 * 2,
  });
}

export function useLegalPage(slug, enabled = true) {
  return useQuery({
    queryKey: ["legal", slug],
    queryFn: () => getLegalPage(slug),
    enabled: Boolean(enabled && slug),
    retry: false,
    staleTime: 1000 * 60 * 15,
  });
}

export function useTopRestaurants({ lat, lng, radius = 10, enabled = true } = {}) {
  return useQuery({
    queryKey: ["restaurants", "top", lat, lng, radius],
    queryFn: () => getTopRestaurants({ lat, lng, radius }),
    enabled: Boolean(enabled && lat != null && lng != null),
    staleTime: 1000 * 60 * 2,
  });
}

export function useNewRestaurants({ lat, lng, enabled = true } = {}) {
  return useQuery({
    queryKey: ["restaurants", "new", lat, lng],
    queryFn: () => getNewRestaurants({ lat, lng }),
    enabled: Boolean(enabled && lat != null && lng != null),
    staleTime: 1000 * 60 * 2,
  });
}

export function useRestaurantsByCategory({ categoryId, lat, lng, enabled = true } = {}) {
  return useQuery({
    queryKey: ["restaurants", "category", categoryId, lat, lng],
    queryFn: () => getRestaurantsByCategory({ categoryId, lat, lng }),
    enabled: Boolean(enabled && categoryId),
    staleTime: 1000 * 60 * 2,
  });
}

export function useBrands() {
  return useQuery({
    queryKey: ["brands"],
    queryFn: getBrands,
    staleTime: 1000 * 60 * 10,
  });
}

export function useOffers({ lat, lng, radius = 10 } = {}) {
  return useQuery({
    queryKey: ["offers", lat, lng, radius],
    queryFn: () => getOffers({ lat, lng, radius }),
    enabled: Boolean(lat != null && lng != null),
    staleTime: 1000 * 60 * 5,
  });
}

export function useRestaurant(restaurantId, enabled = true) {
  return useQuery({
    queryKey: ["restaurant", restaurantId],
    queryFn: () => getRestaurantById(restaurantId),
    enabled: Boolean(enabled && restaurantId),
    staleTime: 1000 * 60 * 3,
  });
}

export function useDeliveryCharges(restaurantId, enabled = true) {
  return useQuery({
    queryKey: ["delivery-charges", restaurantId],
    queryFn: () => getDeliveryCharges(restaurantId),
    enabled: Boolean(enabled && restaurantId),
    staleTime: 1000 * 60 * 3,
  });
}

export function useRestaurantMenu(restaurantId, enabled = true) {
  return useQuery({
    queryKey: ["menu", restaurantId],
    queryFn: () => getRestaurantMenu(restaurantId),
    enabled: Boolean(enabled && restaurantId),
    staleTime: 1000 * 60 * 3,
  });
}

export function usePopularItems(restaurantId, enabled = true) {
  return useQuery({
    queryKey: ["popular-items", restaurantId ?? "all"],
    queryFn: () => getPopularItems(restaurantId),
    enabled: Boolean(enabled),
    staleTime: 1000 * 60 * 3,
  });
}

export function useSearchAll({ query, lat, lng, enabled = true } = {}) {
  return useQuery({
    queryKey: ["search", query, lat, lng],
    queryFn: () => searchAll({ query, lat, lng }),
    enabled: Boolean(enabled && query && query.trim().length >= 2),
    staleTime: 1000 * 30,
  });
}

export function useRestaurantReviews(restaurantId, enabled = true) {
  return useQuery({
    queryKey: ["reviews", restaurantId],
    queryFn: () => getRestaurantReviews(restaurantId),
    enabled: Boolean(enabled && restaurantId),
    staleTime: 1000 * 60 * 2,
  });
}

export function useAddRestaurantReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addRestaurantReview,
    onSuccess: (_data, variables) => {
      if (variables?.restaurant_id) {
        queryClient.invalidateQueries({ queryKey: ["reviews", variables.restaurant_id] });
      }
      queryClient.invalidateQueries({ queryKey: ["restaurants"] });
    },
  });
}
