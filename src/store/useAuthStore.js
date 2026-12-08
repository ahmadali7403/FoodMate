"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { API_BASE, API_ENDPOINTS } from "@/config/api";

function sanitizeUser(u) {
  if (!u || typeof u !== "object") return null;
  return {
    id: u.id,
    name: u.name || "",
    email: u.email || "",
    phone: u.phone || "",
    countryCode: u.countryCode || u.country_code || "+92",
    address: u.address || "",
    photo: u.photo || null,
    role: "customer",
    cod_blocked: Boolean(u.cod_blocked),
    warning_count: Number(u.warning_count ?? 0),
    warning_reason: u.warning_reason || null,
    welcomeOrdersUsed: Number(u.welcomeOrdersUsed ?? u.welcome_orders_used ?? 0),
  };
}

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isHydrated: false,

      setHydrated: (val) => set({ isHydrated: val }),

      setSession: async (nextUser, nextToken) => {
        if (nextUser?.role && nextUser.role !== "customer") {
          throw new Error("Please use the FoodMate app for restaurant accounts");
        }
        const safeUser = sanitizeUser(nextUser);
        set({ user: safeUser, token: "httponly" });

        if (nextToken) {
          try {
            await fetch("/api/auth/session", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token: nextToken }),
            });
          } catch {
            // Fallback: proxy cookie may already be set by signin/verify_otp proxy
          }
        }
      },

      setAuth: ({ user }) => {
        if (!user) return;
        set({ user: sanitizeUser(user), token: "httponly" });
      },

      openAuth: async ({ view = "login", redirect = null, onSuccess = null } = {}) => {
        const { useUIStore } = await import("@/store/useUIStore");
        useUIStore.getState().openAuthModal(view, redirect, onSuccess);
      },

      updateUser: (partial) => {
        const current = get().user;
        if (!current) return;
        set({ user: { ...current, ...partial, role: "customer" } });
      },

      logout: async () => {
        const current = get();
        set({ user: null, token: null });
        try {
          await fetch("/api/auth/session", { method: "DELETE" });
        } catch {
          // Ignore cookie clear failure
        }
        if (current.user?.id) {
          fetch(`${API_BASE}${API_ENDPOINTS.logout}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id: current.user.id }),
          }).catch(() => {});
        }
      },
    }),
    {
      name: "foodmate_auth_store",
      partialize: (state) => ({ user: state.user, token: state.token }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
