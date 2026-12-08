"use client";

import { create } from "zustand";

export const useUIStore = create((set) => ({
  authModal: null,
  authRedirectTo: null,
  authOnSuccess: null,
  locationModalOpen: false,
  cartDrawerOpen: false,
  toasts: [],

  openAuthModal: (view = "login", redirectTo = null, onSuccess = null) =>
    set({ authModal: view, authRedirectTo: redirectTo, authOnSuccess: onSuccess }),
  closeAuthModal: () =>
    set({ authModal: null, authRedirectTo: null, authOnSuccess: null }),

  openLocationModal: () => set({ locationModalOpen: true }),
  closeLocationModal: () => set({ locationModalOpen: false }),

  openCartDrawer: () => set({ cartDrawerOpen: true }),
  closeCartDrawer: () => set({ cartDrawerOpen: false }),

  addToast: (message, type = "info", action = null) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    set((state) => {
      // Prevent duplicate toast with identical message
      const filtered = state.toasts.filter((t) => t.message !== message);
      return {
        toasts: [...filtered.slice(-2), { id, type, message, action }],
      };
    });
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, action ? 5500 : 4000);
  },
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
