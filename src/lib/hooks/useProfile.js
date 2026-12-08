"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getProfile, updateProfile } from "@/lib/api/profile";
import {
  deleteAddress,
  getAddresses,
  saveAddress,
  setDefaultAddress,
} from "@/lib/api/addresses";
import { getWishlist, toggleWishlist } from "@/lib/api/wishlist";
import { deleteAccount } from "@/lib/api/auth";

export function useProfile(userId, enabled = true) {
  return useQuery({
    queryKey: ["profile", userId],
    queryFn: () => getProfile(userId),
    enabled: Boolean(enabled && userId),
    staleTime: 1000 * 60 * 5,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["profile", variables?.user_id] });
    },
  });
}

export function useAddresses(customerId, enabled = true) {
  return useQuery({
    queryKey: ["addresses", customerId],
    queryFn: () => getAddresses(customerId),
    enabled: Boolean(enabled && customerId),
    staleTime: 1000 * 60 * 2,
  });
}

export function useSaveAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveAddress,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
    },
  });
}

export function useDeleteAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, customerId }) => deleteAddress(id, customerId),
    onMutate: async ({ id, customerId }) => {
      await queryClient.cancelQueries({ queryKey: ["addresses", customerId] });
      const prev = queryClient.getQueryData(["addresses", customerId]);
      if (prev?.addresses) {
        queryClient.setQueryData(["addresses", customerId], {
          ...prev,
          addresses: prev.addresses.filter((a) => a.id !== id),
        });
      }
      return { prev, customerId };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(["addresses", ctx.customerId], ctx.prev);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
    },
  });
}

export function useSetDefaultAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, customerId }) => setDefaultAddress(id, customerId),
    onMutate: async ({ id, customerId }) => {
      await queryClient.cancelQueries({ queryKey: ["addresses", customerId] });
      const prev = queryClient.getQueryData(["addresses", customerId]);
      if (prev?.addresses) {
        queryClient.setQueryData(["addresses", customerId], {
          ...prev,
          addresses: prev.addresses.map((a) => ({
            ...a,
            isDefault: a.id === id,
          })),
        });
      }
      return { prev, customerId };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(["addresses", ctx.customerId], ctx.prev);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
    },
  });
}

export function useWishlist(customerId, enabled = true) {
  return useQuery({
    queryKey: ["wishlist", customerId],
    queryFn: () => getWishlist(customerId),
    enabled: Boolean(enabled && customerId),
    staleTime: 1000 * 60 * 2,
  });
}

export function useToggleWishlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ customerId, restaurantId, currentlyFavorite }) =>
      toggleWishlist(customerId, restaurantId, currentlyFavorite),
    onMutate: async ({ customerId, restaurantId, restaurant }) => {
      await queryClient.cancelQueries({ queryKey: ["wishlist", customerId] });
      const prev = queryClient.getQueryData(["wishlist", customerId]);
      if (prev?.restaurants) {
        const exists = prev.restaurants.some((r) => r.id === restaurantId);
        const nextRestaurants = exists
          ? prev.restaurants.filter((r) => r.id !== restaurantId)
          : restaurant
            ? [restaurant, ...prev.restaurants]
            : prev.restaurants;
        queryClient.setQueryData(["wishlist", customerId], {
          ...prev,
          restaurants: nextRestaurants,
        });
      }
      return { prev, customerId };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(["wishlist", ctx.customerId], ctx.prev);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: ({ customerId, password }) => deleteAccount(customerId, password),
  });
}
