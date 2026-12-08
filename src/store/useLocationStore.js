"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const POPULAR_LAHORE_LOCATIONS = [
  { shortLabel: "Gulberg", label: "Gulberg, Lahore", lat: 31.5204, lng: 74.3587 },
  { shortLabel: "DHA", label: "DHA, Lahore", lat: 31.4697, lng: 74.4095 },
  { shortLabel: "Johar Town", label: "Johar Town, Lahore", lat: 31.4697, lng: 74.2728 },
  { shortLabel: "Model Town", label: "Model Town, Lahore", lat: 31.4839, lng: 74.3257 },
  { shortLabel: "Bahria Town", label: "Bahria Town, Lahore", lat: 31.3677, lng: 74.1806 },
];

export const useLocationStore = create(
  persist(
    (set) => ({
      lat: 31.5204,
      lng: 74.3587,
      label: "Lahore, Pakistan",
      hasSelectedLocation: false,
      orderType: "delivery",
      setLocation: ({ lat, lng, label }) =>
        set({ lat, lng, label, hasSelectedLocation: true }),
      setOrderType: (orderType) =>
        set({ orderType: orderType === "pickup" ? "pickup" : "delivery" }),
      clearLocation: () =>
        set({
          lat: 31.5204,
          lng: 74.3587,
          label: "Lahore, Pakistan",
          hasSelectedLocation: false,
        }),
    }),
    {
      name: "foodmate_location_store",
    }
  )
);
