"use client";

import { useEffect, useRef, useState } from "react";
import { Autocomplete } from "@react-google-maps/api";
import { useGoogleMaps } from "@/lib/hooks/useGoogleMaps";
import { useHomeImages } from "@/lib/hooks/useDiscovery";
import { DEFAULT_HOME_IMAGES } from "@/lib/api/mappers";
import {
  Bike,
  Clock,
  Crosshair,
  Loader2,
  MapPin,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import {
  POPULAR_LAHORE_LOCATIONS,
  useLocationStore,
} from "@/store/useLocationStore";
import { useUIStore } from "@/store/useUIStore";

const GOOGLE_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || "";

function GooglePlacesInput({ inputRef, value, onChange, onPlaceSelected }) {
  const { isLoaded } = useGoogleMaps();
  const autocompleteRef = useRef(null);

  if (!isLoaded) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter your street, sector, or area (e.g. Gulberg, DHA Lahore)"
        className="w-full bg-transparent text-sm text-text placeholder:text-muted focus:outline-none"
      />
    );
  }

  return (
    <Autocomplete
      onLoad={(auto) => {
        autocompleteRef.current = auto;
      }}
      onPlaceChanged={() => {
        const place = autocompleteRef.current?.getPlace();
        if (!place) return;
        const nextLat = place.geometry?.location?.lat?.();
        const nextLng = place.geometry?.location?.lng?.();
        const nextLabel = place.formatted_address || place.name || value;
        if (nextLat != null && nextLng != null) {
          onPlaceSelected({ lat: nextLat, lng: nextLng, label: nextLabel });
        } else if (nextLabel) {
          onChange(nextLabel);
        }
      }}
      options={{ componentRestrictions: { country: "pk" } }}
      className="w-full"
    >
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter your street, sector, or area (e.g. Gulberg, DHA Lahore)"
        className="w-full bg-transparent text-sm text-text placeholder:text-muted focus:outline-none"
      />
    </Autocomplete>
  );
}

function nearestLocalityLabel(lat, lng) {
  let closest = POPULAR_LAHORE_LOCATIONS[0];
  let bestDist = Infinity;
  for (const loc of POPULAR_LAHORE_LOCATIONS) {
    const d = Math.hypot(loc.lat - lat, loc.lng - lng);
    if (d < bestDist) {
      bestDist = d;
      closest = loc;
    }
  }
  return bestDist < 0.35 ? closest.label : "Current Location, Pakistan";
}

async function reverseGeocodePosition(lat, lng) {
  if (
    typeof window !== "undefined" &&
    window.google?.maps?.Geocoder &&
    GOOGLE_MAPS_KEY
  ) {
    try {
      const geocoder = new window.google.maps.Geocoder();
      const res = await geocoder.geocode({ location: { lat, lng } });
      const formatted = res?.results?.[0]?.formatted_address;
      if (formatted) return formatted;
    } catch {
      // Fallback to Nominatim
    }
  }

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data?.address;
      const area =
        addr?.neighbourhood ||
        addr?.suburb ||
        addr?.road ||
        addr?.city_district;
      const city = addr?.city || addr?.town || addr?.state;
      const parts = [area, city].filter(
        (p, idx, arr) => Boolean(p) && arr.indexOf(p) === idx
      );
      if (parts.length > 0) return parts.join(", ");
    }
  } catch {
    // Fallback to nearest known locality
  }

  return nearestLocalityLabel(lat, lng);
}

export function LandingHero({ addressInputRef }) {
  const { orderType, hasSelectedLocation, setOrderType, setLocation } =
    useLocationStore();
  const addToast = useUIStore((s) => s.addToast);
  const { data: homeImages = DEFAULT_HOME_IMAGES } = useHomeImages();

  const localRef = useRef(null);
  const inputRef = addressInputRef || localRef;

  const [address, setAddress] = useState("");
  const [selectedCoords, setSelectedCoords] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Ask browser for location permission on initial visit so user can allow early
  useEffect(() => {
    if (hasSelectedLocation) return;
    if (typeof window === "undefined" || !navigator?.geolocation) return;
    try {
      if (window.sessionStorage.getItem("fm_geo_prompted")) return;
      window.sessionStorage.setItem("fm_geo_prompted", "1");
    } catch {
      // Ignore storage restrictions
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nextLat = pos.coords.latitude;
        const nextLng = pos.coords.longitude;
        const readable = await reverseGeocodePosition(nextLat, nextLng);
        setSelectedCoords({ lat: nextLat, lng: nextLng });
        setAddress((prev) => prev || readable);
      },
      () => {
        // User denied or dismissed initial prompt; manual/button entry still works
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }, [hasSelectedLocation]);

  const handleFindFood = (e) => {
    e.preventDefault();
    setErrorMsg("");
    const trimmed = address.trim();
    if (!trimmed) {
      setErrorMsg(
        "Please enter your delivery address or tap Use my current location.",
      );
      inputRef.current?.focus();
      return;
    }

    if (selectedCoords) {
      setLocation({
        lat: selectedCoords.lat,
        lng: selectedCoords.lng,
        label: trimmed,
      });
      return;
    }

    const matched = POPULAR_LAHORE_LOCATIONS.find((loc) =>
      trimmed.toLowerCase().includes(loc.shortLabel.toLowerCase()),
    );

    setLocation({
      lat: matched ? matched.lat : 31.5204,
      lng: matched ? matched.lng : 74.3587,
      label: trimmed,
    });
  };

  const handleUseCurrentLocation = () => {
    setErrorMsg("");
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your browser.");
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nextLat = pos.coords.latitude;
        const nextLng = pos.coords.longitude;
        const readable = await reverseGeocodePosition(nextLat, nextLng);
        setAddress(readable);
        setSelectedCoords({ lat: nextLat, lng: nextLng });
        setGeoLoading(false);
        setLocation({ lat: nextLat, lng: nextLng, label: readable });
        addToast(`Location set to ${readable}`, "success");
      },
      () => {
        setGeoLoading(false);
        setErrorMsg(
          "Location access denied. Please allow location in browser settings or type your area below."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePickPopular = (loc) => {
    setErrorMsg("");
    setAddress(loc.label);
    setSelectedCoords({ lat: loc.lat, lng: loc.lng });
    setLocation({ lat: loc.lat, lng: loc.lng, label: loc.label });
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-pinkSoft via-[#FDE8EC] to-[#FFF5F7] border-b border-border/60">
      {/* Subtle decorative glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-orange/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Copy & Location Search */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-surface/90 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm border border-primary/15">
              <Sparkles className="h-3.5 w-3.5 text-orange" />
              <span>Fresh Pakistani Meals • Cash on Delivery</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-text leading-[1.15]">
              Delicious Pakistani Food,{" "}
              <span className="text-primary">Delivered to Your Door</span>
            </h1>

            <p className="max-w-xl text-sm sm:text-base text-muted leading-relaxed">
              Order hot biryani, sizzling karahi, smoky BBQ, and comforting
              home-cooked meals from trusted kitchens across your neighborhood.
            </p>

            {/* Delivery / Pick-up Toggle + Address Card */}
            <div className="rounded-2xl bg-surface p-3 sm:p-4 shadow-[var(--shadow-card)] border border-border/80 space-y-3">
              {/* Toggle */}

              {/* Search Bar Form */}
              <form
                onSubmit={handleFindFood}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <div className="flex flex-1 items-center gap-2.5 rounded-xl border border-border bg-bg px-3.5 py-2.5 focus-within:border-primary focus-within:bg-surface transition-colors">
                  <MapPin className="h-4 w-4 shrink-0 text-primary" />
                  {GOOGLE_MAPS_KEY ? (
                    <GooglePlacesInput
                      inputRef={inputRef}
                      value={address}
                      onChange={(val) => {
                        setAddress(val);
                        setSelectedCoords(null);
                      }}
                      onPlaceSelected={(place) => {
                        setAddress(place.label);
                        setSelectedCoords({ lat: place.lat, lng: place.lng });
                      }}
                    />
                  ) : (
                    <input
                      ref={inputRef}
                      type="text"
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        setSelectedCoords(null);
                      }}
                      placeholder="Enter your street, sector, or area (e.g. Gulberg, DHA)"
                      className="w-full bg-transparent text-sm text-text placeholder:text-muted focus:outline-none"
                    />
                  )}
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={geoLoading}
                    title="Use my current location"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-surface px-2.5 py-1.5 text-xs font-semibold text-primary border border-border hover:bg-pinkSoft/40 transition-colors disabled:opacity-60"
                  >
                    {geoLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Crosshair className="h-3.5 w-3.5" />
                    )}
                    <span className="hidden md:inline">
                      Use my current location
                    </span>
                  </button>
                </div>

                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-primary-hover transition-colors"
                >
                  <Search className="h-4 w-4" />
                  Find Food
                </button>
              </form>

              {errorMsg && (
                <p className="text-xs font-medium text-error">{errorMsg}</p>
              )}

              {/* Popular Pakistani Localities */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-medium text-muted mr-1">
                  Popular areas:
                </span>
                {POPULAR_LAHORE_LOCATIONS.map((loc) => (
                  <button
                    key={loc.shortLabel}
                    type="button"
                    onClick={() => handlePickPopular(loc)}
                    className="rounded-full border border-border bg-bg px-2.5 py-1 text-[11px] font-medium text-text hover:border-primary/40 hover:bg-pinkSoft/50 hover:text-primary transition-colors"
                  >
                    {loc.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Food Collage with Rating Badges */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              <div className="grid grid-cols-12 gap-3 sm:gap-4 items-center">
                {/* Large Left Dish */}
                <div className="col-span-7 space-y-3 sm:space-y-4">
                  <div className="group relative overflow-hidden rounded-2xl border-4 border-surface shadow-xl aspect-[4/4.3]">
                    <img
                      src={homeImages.heroMain}
                      alt={homeImages.heroMainTitle || "Featured Pakistani Dish"}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-3.5 text-white">
                      <p className="text-xs font-bold">{homeImages.heroMainTitle}</p>
                      <p className="text-[11px] text-white/85">
                        {homeImages.heroMainSubtitle}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Stacked Dishes */}
                <div className="col-span-5 space-y-3 sm:space-y-4">
                  <div className="group relative overflow-hidden rounded-2xl border-4 border-surface shadow-xl aspect-square">
                    <img
                      src={homeImages.heroTopRight}
                      alt="Sizzling Lahori Karahi"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="group relative overflow-hidden rounded-2xl border-4 border-surface shadow-xl aspect-[4/3.2]">
                    <img
                      src={homeImages.heroBottomRight}
                      alt="Charcoal Seekh Kabab & BBQ"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                </div>
              </div>

              {/* Floating Rating Badge 1 */}
              <div className="absolute -top-3 left-4 sm:left-6 flex items-center gap-2 rounded-2xl bg-surface px-3.5 py-2 shadow-lg border border-border/70">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange/15 text-orange">
                  <Star className="h-4 w-4 fill-orange text-orange" />
                </div>
                <div>
                  <p className="text-xs font-bold text-text">
                    4.9 ★ Butt Karahi
                  </p>
                  <p className="text-[11px] text-muted">
                    890+ verified reviews
                  </p>
                </div>
              </div>

              {/* Floating Rating Badge 2 */}
              <div className="absolute -bottom-3 right-3 sm:right-6 flex items-center gap-2.5 rounded-2xl bg-surface px-3.5 py-2 shadow-lg border border-border/70">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-success/15 text-success">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-text">
                    25–35 min delivery
                  </p>
                  <p className="text-[11px] text-muted">
                    4.8 ★ Avg. Kitchen Rating
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
