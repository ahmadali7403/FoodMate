"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useUIStore } from "@/store/useUIStore";

function buildCartKey(item) {
  const varId = item.variation_id ?? "base";
  const addonsKey = (item.addons || [])
    .map((a) => (typeof a === "string" ? a : a.name))
    .sort()
    .join(",");
  const remKey = [...(item.removables || [])].sort().join(",");
  const noteKey = (item.note || "").trim();
  return `${item.restaurant_id}:${item.item_id}:${varId}:${addonsKey}:${remKey}:${noteKey}`;
}

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      restaurantId: null,
      restaurantName: null,
      pendingSwitchItem: null,

      addItem: (rawItem, options = {}) => {
        const cartKey = buildCartKey(rawItem);
        const newItem = {
          cartKey,
          item_id: rawItem.item_id,
          variation_id: rawItem.variation_id ?? null,
          variation_name: rawItem.variation_name ?? null,
          quantity: rawItem.quantity || 1,
          addons: rawItem.addons || [],
          removables: rawItem.removables || [],
          note: rawItem.note || "",
          name: rawItem.name,
          photo: rawItem.photo || null,
          unit_price: Number(rawItem.unit_price || 0),
          restaurant_id: rawItem.restaurant_id,
          restaurant_name: rawItem.restaurant_name,
        };

        const currentRestId = get().restaurantId;
        if (currentRestId !== null && currentRestId !== newItem.restaurant_id) {
          set({ pendingSwitchItem: newItem });
          return;
        }

        const existing = get().items;
        const idx = existing.findIndex((i) => i.cartKey === cartKey);
        const nextItems =
          idx >= 0
            ? existing.map((it, i) =>
                i === idx ? { ...it, quantity: it.quantity + newItem.quantity } : it
              )
            : [...existing, newItem];

        set({
          items: nextItems,
          restaurantId: newItem.restaurant_id,
          restaurantName: newItem.restaurant_name,
        });

        useUIStore.getState().addToast(`${newItem.name} added to cart`, "success");
        if (options.openDrawer !== false) {
          useUIStore.getState().openCartDrawer();
        }
      },

      confirmRestaurantSwitch: () => {
        const pending = get().pendingSwitchItem;
        if (!pending) return;
        set({
          items: [pending],
          restaurantId: pending.restaurant_id,
          restaurantName: pending.restaurant_name,
          pendingSwitchItem: null,
        });
        useUIStore.getState().addToast(`Started new cart with ${pending.name}`, "success");
        useUIStore.getState().openCartDrawer();
      },

      cancelRestaurantSwitch: () => set({ pendingSwitchItem: null }),

      updateQuantity: (cartKey, delta) => {
        const next = get()
          .items.map((it) =>
            it.cartKey === cartKey ? { ...it, quantity: it.quantity + delta } : it
          )
          .filter((it) => it.quantity > 0);
        if (next.length === 0) {
          set({ items: [], restaurantId: null, restaurantName: null });
        } else {
          set({ items: next });
        }
      },

      removeItem: (cartKey) => {
        const target = get().items.find((it) => it.cartKey === cartKey);
        const next = get().items.filter((it) => it.cartKey !== cartKey);
        if (next.length === 0) {
          set({ items: [], restaurantId: null, restaurantName: null });
        } else {
          set({ items: next });
        }
        if (target) {
          useUIStore.getState().addToast(`${target.name} removed from cart`, "delete");
        }
      },

      clearCart: () => set({ items: [], restaurantId: null, restaurantName: null }),
    }),
    {
      name: "foodmate_cart_store",
      partialize: (state) => ({
        items: state.items,
        restaurantId: state.restaurantId,
        restaurantName: state.restaurantName,
      }),
    }
  )
);
