"use client";

import { useJsApiLoader } from "@react-google-maps/api";

const GOOGLE_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || "";
const GOOGLE_LIBRARIES = ["places"];

/**
 * Shared singleton Google Maps JS API loader.
 * Ensures the script tag is injected at most once across all pages/modals.
 */
export function useGoogleMaps() {
  const { isLoaded, loadError } = useJsApiLoader({
    id: "foodmate-google-maps-script",
    googleMapsApiKey: GOOGLE_MAPS_KEY,
    libraries: GOOGLE_LIBRARIES,
  });

  return {
    hasKey: Boolean(GOOGLE_MAPS_KEY),
    isLoaded: Boolean(GOOGLE_MAPS_KEY && isLoaded && !loadError),
    loadError,
  };
}
