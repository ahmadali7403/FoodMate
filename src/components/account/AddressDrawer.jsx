"use client";

import { useEffect, useRef, useState } from "react";
import { GoogleMap, MarkerF } from "@react-google-maps/api";
import { useGoogleMaps } from "@/lib/hooks/useGoogleMaps";
import { Crosshair, Loader2, MapPin } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { POPULAR_LAHORE_LOCATIONS } from "@/store/useLocationStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";
import { useSaveAddress } from "@/lib/hooks/useProfile";

const GOOGLE_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || "";

function fallbackReverseGeocode(lat, lng) {
  let closest = POPULAR_LAHORE_LOCATIONS[0];
  let bestDist = Infinity;
  for (const loc of POPULAR_LAHORE_LOCATIONS) {
    const d = Math.hypot(loc.lat - lat, loc.lng - lng);
    if (d < bestDist) {
      bestDist = d;
      closest = loc;
    }
  }
  return bestDist < 0.25
    ? closest.label
    : `Pinned Location (${lat.toFixed(4)}, ${lng.toFixed(4)}), Lahore`;
}

async function reverseGeocodeCoords(lat, lng) {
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
      // Fallback below
    }
  }
  return fallbackReverseGeocode(lat, lng);
}

function InteractivePinMapFallback({ lat, lng, onDragEnd }) {
  const boxRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const latMin = 31.34;
  const latMax = 31.58;
  const lngMin = 74.16;
  const lngMax = 74.45;

  const pctX = Math.min(92, Math.max(8, ((lng - lngMin) / (lngMax - lngMin)) * 100));
  const pctY = Math.min(90, Math.max(10, (1 - (lat - latMin) / (latMax - latMin)) * 100));

  const updatePos = (clientX, clientY, commit) => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const normX = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const normY = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    const nextLng = Number((lngMin + normX * (lngMax - lngMin)).toFixed(5));
    const nextLat = Number((latMax - normY * (latMax - latMin)).toFixed(5));
    onDragEnd(nextLat, nextLng, commit);
  };

  return (
    <div
      ref={boxRef}
      onPointerDown={(e) => {
        setDragging(true);
        updatePos(e.clientX, e.clientY, false);
      }}
      onPointerMove={(e) => {
        if (dragging) updatePos(e.clientX, e.clientY, false);
      }}
      onPointerUp={(e) => {
        if (dragging) {
          setDragging(false);
          updatePos(e.clientX, e.clientY, true);
        }
      }}
      onPointerLeave={() => {
        if (dragging) setDragging(false);
      }}
      className="relative h-52 w-full select-none overflow-hidden rounded-2xl border border-border bg-[#EFECE6] cursor-crosshair"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      <div className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-10 rounded-full bg-surface/95 px-3 py-1 text-[11px] font-bold text-text shadow-md border border-border">
        Drag to Adjust
      </div>

      <div
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${pctX}%`, top: `${pctY}%` }}
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-lg ring-4 ring-white">
          <MapPin className="h-4 w-4" />
        </div>
      </div>

      <span className="pointer-events-none absolute bottom-2 left-2.5 rounded-lg bg-surface/90 px-2 py-0.5 text-[10px] font-medium text-muted border border-border">
        {lat.toFixed(4)}, {lng.toFixed(4)}
      </span>
    </div>
  );
}

export function AddressDrawer({ open, onClose, initialAddress }) {
  const user = useAuthStore((s) => s.user);
  const addToast = useUIStore((s) => s.addToast);
  const saveMutation = useSaveAddress();

  const { isLoaded: isMapsLoaded } = useGoogleMaps();

  const [label, setLabel] = useState("Home");
  const [addressText, setAddressText] = useState("");
  const [houseNo, setHouseNo] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("Lahore");
  const [houseNote, setHouseNote] = useState("");
  const [lat, setLat] = useState(31.5204);
  const [lng, setLng] = useState(74.3587);
  const [isDefault, setIsDefault] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    Promise.resolve().then(() => {
      if (initialAddress) {
        setLabel(initialAddress.label || "Home");
        setAddressText(initialAddress.addressText || "");
        setHouseNo(initialAddress.houseNo || "");
        setStreet(initialAddress.street || "");
        setCity(initialAddress.city || "Lahore");
        setHouseNote(initialAddress.houseNote || "");
        setLat(initialAddress.lat ?? 31.5204);
        setLng(initialAddress.lng ?? 74.3587);
        setIsDefault(Boolean(initialAddress.isDefault));
      } else {
        setLabel("Home");
        setAddressText("Gulberg III, Lahore");
        setHouseNo("");
        setStreet("");
        setCity("Lahore");
        setHouseNote("");
        setLat(31.5204);
        setLng(74.3587);
        setIsDefault(false);
      }
    });
  }, [open, initialAddress]);

  const handlePinChange = async (nextLat, nextLng, commit) => {
    setLat(nextLat);
    setLng(nextLng);
    if (commit) {
      const resolved = await reverseGeocodeCoords(nextLat, nextLng);
      setAddressText(resolved);
    }
  };

  const handleLocate = () => {
    if (!navigator?.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nextLat = pos.coords.latitude;
        const nextLng = pos.coords.longitude;
        setLat(nextLat);
        setLng(nextLng);
        const resolved = await reverseGeocodeCoords(nextLat, nextLng);
        setAddressText(resolved);
        setGeoLoading(false);
      },
      () => {
        setGeoLoading(false);
        addToast("Location permission denied. Drag the pin to set your spot.", "info");
      },
      { timeout: 8000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await saveMutation.mutateAsync({
        id: initialAddress?.id || undefined,
        customer_id: user?.id,
        label: label.trim() || "Home",
        address_text:
          addressText.trim() || [houseNo, street, city].filter(Boolean).join(", "),
        house_no: houseNo.trim(),
        street: street.trim(),
        city: city.trim() || "Lahore",
        house_note: houseNote.trim(),
        lat,
        lng,
        is_default: isDefault ? 1 : 0,
      });
      addToast(
        initialAddress?.id ? "Address updated." : "New address added.",
        "success"
      );
      onClose();
    } catch (err) {
      addToast(err?.message || "Could not save address.", "error");
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={initialAddress?.id ? "Edit Address" : "Add New Address"}
      subtitle="Pin your doorstep on the map for faster delivery"
      widthClass="sm:max-w-[460px]"
    >
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        {/* Map */}
        <div className="space-y-2">
          {GOOGLE_MAPS_KEY && isMapsLoaded ? (
            <div className="relative h-52 w-full overflow-hidden rounded-2xl border border-border">
              <div className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-10 rounded-full bg-surface/95 px-3 py-1 text-[11px] font-bold text-text shadow-md border border-border">
                Drag to Adjust
              </div>
              <GoogleMap
                mapContainerStyle={{ width: "100%", height: "100%" }}
                center={{ lat, lng }}
                zoom={15}
                options={{ disableDefaultUI: true, zoomControl: true }}
              >
                <MarkerF
                  position={{ lat, lng }}
                  draggable
                  onDragEnd={(ev) => {
                    const nLat = ev.latLng?.lat?.();
                    const nLng = ev.latLng?.lng?.();
                    if (nLat != null && nLng != null) {
                      handlePinChange(nLat, nLng, true);
                    }
                  }}
                />
              </GoogleMap>
            </div>
          ) : (
            <InteractivePinMapFallback
              lat={lat}
              lng={lng}
              onDragEnd={handlePinChange}
            />
          )}

          <button
            type="button"
            onClick={handleLocate}
            disabled={geoLoading}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            {geoLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Crosshair className="h-3.5 w-3.5" />
            )}
            Use current GPS location
          </button>
        </div>

        {/* Address Label */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-text">Address Label</label>
          <div className="flex gap-2">
            {["Home", "Work", "Other"].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setLabel(opt)}
                className={`flex-1 rounded-xl border py-2 text-xs font-semibold transition-colors ${
                  label === opt
                    ? "border-primary bg-pinkSoft text-primary"
                    : "border-border bg-bg text-text hover:border-primary/40"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Reverse Geocoded Street / Full Address */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-text">Street / Area</label>
          <input
            type="text"
            required
            value={addressText}
            onChange={(e) => setAddressText(e.target.value)}
            placeholder="Street, Block, Area"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-xs text-text focus:border-primary focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-text">
              House / Flat / Floor
            </label>
            <input
              type="text"
              required
              value={houseNo}
              onChange={(e) => setHouseNo(e.target.value)}
              placeholder="e.g. House 24, 2nd Floor"
              className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-xs text-text focus:border-primary focus:bg-surface focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-text">
              Apartment / Building / Area
            </label>
            <input
              type="text"
              required
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="e.g. Block K, Gulberg III"
              className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-xs text-text focus:border-primary focus:bg-surface focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-text">City</label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Lahore"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-xs text-text focus:border-primary focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-text">
            Delivery Instructions
          </label>
          <textarea
            rows={2}
            value={houseNote}
            onChange={(e) => setHouseNote(e.target.value)}
            placeholder="e.g. Ring the bell twice, call on arrival"
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2 text-xs text-text focus:border-primary focus:bg-surface focus:outline-none"
          />
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-text cursor-pointer">
          <input
            type="checkbox"
            checked={isDefault}
            onChange={(e) => setIsDefault(e.target.checked)}
            className="accent-primary"
          />
          <span>Set as default delivery address</span>
        </label>

        <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-text hover:bg-bg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="rounded-xl bg-primary px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-primary-hover disabled:opacity-60"
          >
            {saveMutation.isPending ? "Saving..." : "Save Address"}
          </button>
        </div>
      </form>
    </Drawer>
  );
}
