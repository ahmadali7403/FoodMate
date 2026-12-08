"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Autocomplete, CircleF, GoogleMap, MarkerF } from "@react-google-maps/api";
import { useGoogleMaps } from "@/lib/hooks/useGoogleMaps";
import {
  Briefcase,
  Check,
  Crosshair,
  Home,
  Loader2,
  LogIn,
  Map as MapIcon,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ErrorState } from "@/components/ui/ErrorState";
import { POPULAR_LAHORE_LOCATIONS, useLocationStore } from "@/store/useLocationStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";
import {
  useAddresses,
  useDeleteAddress,
  useSaveAddress,
} from "@/lib/hooks/useProfile";

const GOOGLE_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || "";

const TABS = [
  { id: "search", label: "Search", icon: Search },
  { id: "map", label: "Map Pin", icon: MapIcon },
  { id: "saved", label: "Saved Addresses", icon: Home },
];

function resolveNearestPakistaniLabel(lat, lng) {
  let closest = POPULAR_LAHORE_LOCATIONS[0];
  let minDist = Infinity;
  for (const loc of POPULAR_LAHORE_LOCATIONS) {
    const d = Math.hypot(loc.lat - lat, loc.lng - lng);
    if (d < minDist) {
      minDist = d;
      closest = loc;
    }
  }
  if (minDist < 0.25) return closest.label;
  return `Pinned Area (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
}

async function reverseGeocode(lat, lng) {
  if (
    typeof window !== "undefined" &&
    window.google?.maps?.Geocoder &&
    GOOGLE_MAPS_KEY
  ) {
    try {
      const geocoder = new window.google.maps.Geocoder();
      const result = await geocoder.geocode({ location: { lat, lng } });
      const formatted = result?.results?.[0]?.formatted_address;
      if (formatted) return formatted;
    } catch {
      // Fallback below
    }
  }
  return resolveNearestPakistaniLabel(lat, lng);
}

function SearchAutocompleteInput({ inputRef, value, onChange, onPlaceSelected, isMapsLoaded }) {
  const autocompleteRef = useRef(null);

  if (!GOOGLE_MAPS_KEY || !isMapsLoaded) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search street, sector, or area (e.g. Gulberg, DHA Lahore)"
        className="w-full min-w-0 bg-transparent py-1.5 text-sm text-text placeholder:text-muted focus:outline-none"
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
        placeholder="Search street, sector, or area (e.g. Gulberg, DHA Lahore)"
        className="w-full min-w-0 bg-transparent py-1.5 text-sm text-text placeholder:text-muted focus:outline-none"
      />
    </Autocomplete>
  );
}

function InteractiveMapFallback({ lat, lng, onPositionChange }) {
  const containerRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  // Map normalized [0..1] within Lahore bounding box
  const latMin = 31.34;
  const latMax = 31.58;
  const lngMin = 74.16;
  const lngMax = 74.45;

  const pctX = Math.min(92, Math.max(8, ((lng - lngMin) / (lngMax - lngMin)) * 100));
  const pctY = Math.min(90, Math.max(10, (1 - (lat - latMin) / (latMax - latMin)) * 100));

  const updateFromPointer = (clientX, clientY, commit) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const normX = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const normY = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    const nextLng = Number((lngMin + normX * (lngMax - lngMin)).toFixed(5));
    const nextLat = Number((latMax - normY * (latMax - latMin)).toFixed(5));
    onPositionChange(nextLat, nextLng, commit);
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        setDragging(true);
        updateFromPointer(e.clientX, e.clientY, false);
      }}
      onPointerMove={(e) => {
        if (dragging) updateFromPointer(e.clientX, e.clientY, false);
      }}
      onPointerUp={(e) => {
        if (dragging) {
          setDragging(false);
          updateFromPointer(e.clientX, e.clientY, true);
        }
      }}
      onPointerLeave={() => {
        if (dragging) setDragging(false);
      }}
      className="relative h-64 w-full select-none overflow-hidden rounded-2xl border border-border bg-[#EFECE6] cursor-crosshair"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
    >
      {/* Drag pin to adjust chip */}
      <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-10 rounded-full bg-surface/95 px-3 py-1 text-xs font-semibold text-text shadow-md border border-border">
        Drag pin to adjust
      </div>

      {/* Radius circle + Red pin */}
      <div
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-75"
        style={{ left: `${pctX}%`, top: `${pctY}%` }}
      >
        <div className="h-28 w-28 rounded-full border-2 border-primary/50 bg-primary/10 flex items-center justify-center">
          <div className="-mt-4 flex flex-col items-center">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-lg ring-4 ring-white">
              <MapPin className="h-4 w-4" />
            </div>
            <div className="mt-0.5 h-2 w-2 rounded-full bg-black/30 blur-[1px]" />
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-2.5 left-3 rounded-lg bg-surface/90 px-2.5 py-1 text-[11px] font-medium text-muted border border-border">
        {lat.toFixed(4)}, {lng.toFixed(4)}
      </div>
    </div>
  );
}

function GoogleMapTab({ lat, lng, isMapsLoaded, onPositionChange }) {
  if (!GOOGLE_MAPS_KEY || !isMapsLoaded) {
    return (
      <InteractiveMapFallback
        lat={lat}
        lng={lng}
        onPositionChange={onPositionChange}
      />
    );
  }

  return (
    <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-border">
      <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-10 rounded-full bg-surface/95 px-3 py-1 text-xs font-semibold text-text shadow-md border border-border">
        Drag pin to adjust
      </div>
      <GoogleMap
        mapContainerStyle={{ width: "100%", height: "100%" }}
        center={{ lat, lng }}
        zoom={14}
        options={{
          disableDefaultUI: true,
          zoomControl: true,
        }}
      >
        <CircleF
          center={{ lat, lng }}
          radius={2200}
          options={{
            fillColor: "#D40000",
            fillOpacity: 0.12,
            strokeColor: "#D40000",
            strokeOpacity: 0.5,
            strokeWeight: 1.5,
          }}
        />
        <MarkerF
          position={{ lat, lng }}
          draggable
          onDragEnd={(e) => {
            const nextLat = e.latLng?.lat?.();
            const nextLng = e.latLng?.lng?.();
            if (nextLat != null && nextLng != null) {
              onPositionChange(nextLat, nextLng, true);
            }
          }}
        />
      </GoogleMap>
    </div>
  );
}

export function LocationModal() {
  const queryClient = useQueryClient();
  const { lat, lng, label, hasSelectedLocation, setLocation } = useLocationStore();
  const { user, token } = useAuthStore();
  const { locationModalOpen, closeLocationModal, openAuthModal, addToast } =
    useUIStore();

  const isLoggedIn = Boolean(user?.id && token);

  const { isLoaded: isMapsLoaded } = useGoogleMaps();

  const [activeTab, setActiveTab] = useState("search");
  const [pendingLabel, setPendingLabel] = useState("");
  const [pendingLat, setPendingLat] = useState(lat);
  const [pendingLng, setPendingLng] = useState(lng);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState(null);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [editingAddress, setEditingAddress] = useState(null);

  const inputRef = useRef(null);

  const {
    data: addressesData,
    isLoading: addressesLoading,
    isError: addressesError,
    refetch: refetchAddresses,
  } = useAddresses(user?.id, locationModalOpen && isLoggedIn);

  const saveAddressMutation = useSaveAddress();
  const deleteAddressMutation = useDeleteAddress();

  useEffect(() => {
    if (!locationModalOpen) return;
    Promise.resolve().then(() => {
      setActiveTab("search");
      setPendingLabel(hasSelectedLocation ? label : "");
      setPendingLat(lat);
      setPendingLng(lng);
      setGeoError(null);
      setEditingAddress(null);
      setSelectedAddressId(null);
    });
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(t);
  }, [locationModalOpen, hasSelectedLocation, label, lat, lng]);

  const handleDetectGPS = () => {
    setGeoError(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoError("Geolocation is not supported on this browser.");
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nextLat = pos.coords.latitude;
        const nextLng = pos.coords.longitude;
        const readable = await reverseGeocode(nextLat, nextLng);
        setPendingLat(nextLat);
        setPendingLng(nextLng);
        setPendingLabel(readable);
        setGeoLoading(false);
      },
      (err) => {
        setGeoLoading(false);
        if (err?.code === 1) {
          setGeoError(
            "Location permission was denied. Please enable GPS in your browser or search/select an area below."
          );
        } else {
          setGeoError(
            "Unable to detect your location right now. Please type your area or drag the map pin."
          );
        }
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const handleMapPinChange = async (nextLat, nextLng, shouldReverseGeocode) => {
    setPendingLat(nextLat);
    setPendingLng(nextLng);
    setGeoError(null);
    if (shouldReverseGeocode) {
      const resolved = await reverseGeocode(nextLat, nextLng);
      setPendingLabel(resolved);
    }
  };

  const handleConfirmLocation = () => {
    const trimmed = pendingLabel.trim();
    if (!trimmed) {
      setGeoError("Please enter, detect, or select an address before confirming.");
      setActiveTab("search");
      inputRef.current?.focus();
      return;
    }

    const matched = POPULAR_LAHORE_LOCATIONS.find((loc) =>
      trimmed.toLowerCase().includes(loc.shortLabel.toLowerCase())
    );

    const finalLat =
      pendingLat === lat && matched && trimmed !== label ? matched.lat : pendingLat;
    const finalLng =
      pendingLng === lng && matched && trimmed !== label ? matched.lng : pendingLng;

    setLocation({
      lat: finalLat,
      lng: finalLng,
      label: trimmed,
    });
    queryClient.invalidateQueries({ queryKey: ["restaurants"] });
    queryClient.invalidateQueries({ queryKey: ["banners"] });
    closeLocationModal();
  };

  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr.id);
    const fullText =
      addr.addressText ||
      [addr.houseNo, addr.street, addr.city].filter(Boolean).join(", ");
    setPendingLabel(fullText || addr.label);
    setPendingLat(addr.lat || 31.5204);
    setPendingLng(addr.lng || 74.3587);
    setGeoError(null);
  };

  const handleDeleteAddress = async (e, id) => {
    e.stopPropagation();
    try {
      await deleteAddressMutation.mutateAsync({ id, customerId: user.id });
      if (selectedAddressId === id) setSelectedAddressId(null);
      addToast("Address deleted.", "delete");
    } catch {
      addToast("Could not delete address.", "error");
    }
  };

  const handleSaveAddressForm = async (e) => {
    e.preventDefault();
    if (!editingAddress) return;
    try {
      await saveAddressMutation.mutateAsync({
        id: editingAddress.id || undefined,
        customer_id: user.id,
        label: editingAddress.label,
        address_text: editingAddress.addressText,
        house_no: editingAddress.houseNo,
        street: editingAddress.street,
        city: editingAddress.city || "Lahore",
        lat: pendingLat,
        lng: pendingLng,
        is_default: editingAddress.isDefault ? 1 : 0,
      });
      setEditingAddress(null);
      addToast("Address saved.", "success");
    } catch {
      addToast("Failed to save address.", "error");
    }
  };

  const addresses = addressesData?.addresses || [];

  return (
    <Modal
      open={locationModalOpen}
      onClose={closeLocationModal}
      title="Select delivery location"
      subtitle="Choose your area to view nearby restaurants and accurate delivery fees."
      maxWidth="max-w-2xl"
      alignTop
    >
      {/* Tabs */}
      <div className="mb-4 grid grid-cols-3 gap-1.5 rounded-xl bg-bg p-1 border border-border">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                active
                  ? "bg-surface text-primary shadow-sm"
                  : "text-muted hover:text-text"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Search */}
      {activeTab === "search" && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 rounded-xl border border-border bg-bg p-1.5 focus-within:border-primary focus-within:bg-surface">
            <MapPin className="ml-2 h-4 w-4 shrink-0 text-primary" />
            <SearchAutocompleteInput
              inputRef={inputRef}
              value={pendingLabel}
              isMapsLoaded={isMapsLoaded}
              onChange={(val) => {
                setPendingLabel(val);
                if (geoError) setGeoError(null);
              }}
              onPlaceSelected={(place) => {
                setPendingLabel(place.label);
                setPendingLat(place.lat);
                setPendingLng(place.lng);
                setGeoError(null);
              }}
            />
            <button
              type="button"
              onClick={handleDetectGPS}
              disabled={geoLoading}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-surface px-3 py-1.5 text-xs font-semibold text-primary border border-border hover:bg-pinkSoft/50 transition-colors disabled:opacity-60"
            >
              {geoLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Crosshair className="h-3.5 w-3.5" />
              )}
              <span>Detect</span>
            </button>
          </div>

          {geoError && (
            <div className="rounded-xl border border-error/30 bg-error/10 px-3 py-2 text-xs font-medium text-error">
              {geoError}
            </div>
          )}

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted mb-2">
              Popular locations in Lahore
            </p>
            <div className="flex flex-wrap gap-2">
              {POPULAR_LAHORE_LOCATIONS.map((loc) => {
                const isSelected = pendingLabel === loc.label;
                return (
                  <button
                    key={loc.shortLabel}
                    type="button"
                    onClick={() => {
                      setPendingLabel(loc.label);
                      setPendingLat(loc.lat);
                      setPendingLng(loc.lng);
                      setGeoError(null);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? "border-primary bg-pinkSoft text-primary"
                        : "border-border bg-bg text-text hover:border-primary/40"
                    }`}
                  >
                    <MapPin className="h-3 w-3 text-primary" />
                    <span>{loc.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Map Pin */}
      {activeTab === "map" && (
        <div className="space-y-3">
          <GoogleMapTab
            lat={pendingLat}
            lng={pendingLng}
            isMapsLoaded={isMapsLoaded}
            onPositionChange={handleMapPinChange}
          />
          <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-bg px-3 py-2 text-xs">
            <span className="truncate font-medium text-text">
              {pendingLabel || `${pendingLat.toFixed(4)}, ${pendingLng.toFixed(4)}`}
            </span>
            <button
              type="button"
              onClick={handleDetectGPS}
              disabled={geoLoading}
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary hover:underline"
            >
              <Crosshair className="h-3.5 w-3.5" />
              Detect
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Saved Addresses */}
      {activeTab === "saved" && (
        <div className="space-y-3">
          {!isLoggedIn ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-bg p-8 text-center space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-pinkSoft text-primary">
                <LogIn className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-text">
                  Login to use saved addresses
                </p>
                <p className="text-xs text-muted">
                  Save your Home, Work, and favorite delivery spots for one-tap checkout.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  closeLocationModal();
                  openAuthModal("login");
                }}
                className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white hover:bg-primary-hover transition-colors"
              >
                Login / Sign Up
              </button>
            </div>
          ) : editingAddress ? (
            <form
              onSubmit={handleSaveAddressForm}
              className="space-y-3 rounded-2xl border border-border bg-bg p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-text">
                  {editingAddress.id ? "Edit Address" : "Add New Address"}
                </p>
                <button
                  type="button"
                  onClick={() => setEditingAddress(null)}
                  className="text-xs font-medium text-muted hover:text-text"
                >
                  Back
                </button>
              </div>

              <div className="flex gap-2">
                {["Home", "Work", "Other"].map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() =>
                      setEditingAddress((prev) => ({ ...prev, label: lbl }))
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      editingAddress.label === lbl
                        ? "border-primary bg-pinkSoft text-primary"
                        : "border-border bg-surface text-text"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <input
                type="text"
                required
                value={editingAddress.addressText}
                onChange={(e) =>
                  setEditingAddress((prev) => ({
                    ...prev,
                    addressText: e.target.value,
                  }))
                }
                placeholder="Full address (e.g. House 14-B, Block K, Gulberg II, Lahore)"
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-text focus:border-primary focus:outline-none"
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={editingAddress.houseNo}
                  onChange={(e) =>
                    setEditingAddress((prev) => ({ ...prev, houseNo: e.target.value }))
                  }
                  placeholder="House / Flat No."
                  className="rounded-xl border border-border bg-surface px-3 py-2 text-xs text-text focus:border-primary focus:outline-none"
                />
                <input
                  type="text"
                  value={editingAddress.street}
                  onChange={(e) =>
                    setEditingAddress((prev) => ({ ...prev, street: e.target.value }))
                  }
                  placeholder="Street / Sector"
                  className="rounded-xl border border-border bg-surface px-3 py-2 text-xs text-text focus:border-primary focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-text cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingAddress.isDefault)}
                  onChange={(e) =>
                    setEditingAddress((prev) => ({
                      ...prev,
                      isDefault: e.target.checked,
                    }))
                  }
                  className="accent-primary"
                />
                <span>Set as default delivery address</span>
              </label>

              <button
                type="submit"
                disabled={saveAddressMutation.isPending}
                className="w-full rounded-xl bg-primary py-2 text-xs font-bold text-white hover:bg-primary-hover disabled:opacity-60"
              >
                {saveAddressMutation.isPending ? "Saving..." : "Save Address"}
              </button>
            </form>
          ) : addressesLoading ? (
            <div className="space-y-2">
              {[1, 2].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-bg" />
              ))}
            </div>
          ) : addressesError ? (
            <ErrorState
              title="Could not load saved addresses"
              message="Please try again."
              onRetry={refetchAddresses}
            />
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted">
                  {addresses.length} saved address{addresses.length === 1 ? "" : "es"}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setEditingAddress({
                      id: null,
                      label: "Home",
                      addressText: pendingLabel || "",
                      houseNo: "",
                      street: "",
                      city: "Lahore",
                      isDefault: addresses.length === 0,
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add New
                </button>
              </div>

              {addresses.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted">
                  No saved addresses yet. Click &ldquo;Add New&rdquo; to save one.
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {addresses.map((addr) => {
                    const isSelected = selectedAddressId === addr.id;
                    const Icon = addr.label === "Work" ? Briefcase : addr.label === "Home" ? Home : MapPin;
                    return (
                      <div
                        key={addr.id}
                        onClick={() => handleSelectSavedAddress(addr)}
                        className={`flex items-start justify-between gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
                          isSelected
                            ? "border-primary bg-pinkSoft/40"
                            : "border-border bg-surface hover:border-primary/40"
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-bg text-primary">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-text">
                                {addr.label}
                              </span>
                              {addr.isDefault && (
                                <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-bold text-success">
                                  Default
                                </span>
                              )}
                              {isSelected && (
                                <Check className="h-3.5 w-3.5 text-primary" />
                              )}
                            </div>
                            <p className="text-xs text-muted line-clamp-2 mt-0.5">
                              {addr.addressText ||
                                [addr.houseNo, addr.street, addr.city]
                                  .filter(Boolean)
                                  .join(", ")}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingAddress({ ...addr });
                            }}
                            aria-label="Edit address"
                            className="rounded-lg p-1.5 text-muted hover:bg-bg hover:text-text"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteAddress(e, addr.id)}
                            aria-label="Delete address"
                            className="rounded-lg p-1.5 text-muted hover:bg-error/10 hover:text-error"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Modal Footer */}
      <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-border pt-4">
        <button
          type="button"
          onClick={closeLocationModal}
          className="rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-text hover:bg-bg transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleConfirmLocation}
          className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover transition-colors"
        >
          Confirm Location
        </button>
      </div>
    </Modal>
  );
}
