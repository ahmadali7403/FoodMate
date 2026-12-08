"use client";

import { useState } from "react";
import { Bell, CheckCircle2, MapPin } from "lucide-react";
import { useLocationStore } from "@/store/useLocationStore";
import { useUIStore } from "@/store/useUIStore";

const WAITLIST_KEY = "foodmate_launch_waitlist";

function ScooterMapIllustration() {
  return (
    <div className="mx-auto flex h-44 w-56 items-center justify-center">
      <svg
        viewBox="0 0 260 190"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        aria-hidden="true"
      >
        {/* Soft pink map backdrop */}
        <rect x="20" y="24" width="220" height="132" rx="24" fill="#FBD9DE" fillOpacity="0.65" />
        {/* Map grid roads */}
        <path
          d="M20 75 H240 M20 118 H240 M85 24 V156 M165 24 V156"
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Route dashed line */}
        <path
          d="M58 118 C95 118, 102 74, 145 74 C178 74, 192 98, 206 98"
          stroke="#D40000"
          strokeWidth="3"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
        {/* Destination Map Pin */}
        <path
          d="M206 54 C196.6 54 189 61.6 189 71 C189 83.2 206 100 206 100 C206 100 223 83.2 223 71 C223 61.6 215.4 54 206 54 Z"
          fill="#D40000"
        />
        <circle cx="206" cy="71" r="6" fill="#FFFFFF" />

        {/* Delivery Scooter */}
        <g transform="translate(52, 86)">
          {/* Rear & Front Wheels */}
          <circle cx="18" cy="44" r="11" fill="#212121" />
          <circle cx="18" cy="44" r="5" fill="#FFFFFF" />
          <circle cx="70" cy="44" r="11" fill="#212121" />
          <circle cx="70" cy="44" r="5" fill="#FFFFFF" />
          {/* Delivery Box */}
          <rect x="4" y="10" width="24" height="20" rx="5" fill="#FFA500" />
          <path d="M10 17 H22" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          {/* Scooter Body */}
          <path
            d="M14 34 H56 L66 16 H56 L48 28 H22 Z"
            fill="#D40000"
          />
          {/* Handlebar & Headlight */}
          <path d="M56 16 L61 8 H68" stroke="#212121" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="69" cy="18" r="4" fill="#FFC107" />
        </g>
      </svg>
    </div>
  );
}

export function ComingSoon({ areaLabel }) {
  const { lat, lng, label } = useLocationStore();
  const { openLocationModal, addToast } = useUIStore();

  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const displayArea = areaLabel || label || "this area";

  const handleNotifySubmit = (e) => {
    e.preventDefault();
    setError("");
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Please enter a valid email address.");
      return;
    }

    // TODO: Wire to real area launch notification endpoint when backend adds it
    try {
      const existing = JSON.parse(window.localStorage.getItem(WAITLIST_KEY) || "[]");
      existing.push({
        email: trimmed,
        area: displayArea,
        lat,
        lng,
        createdAt: new Date().toISOString(),
      });
      window.localStorage.setItem(WAITLIST_KEY, JSON.stringify(existing));
    } catch {
      // Ignore storage quota errors
    }

    setSubmitted(true);
    setEmail("");
    addToast(`We'll notify you when FoodMate launches in ${displayArea}!`, "success");
  };

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-surface p-6 sm:p-10 text-center shadow-[var(--shadow-card)] space-y-6">
      <ScooterMapIllustration />

      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-pinkSoft px-3 py-1 text-xs font-bold text-primary">
          <MapPin className="h-3.5 w-3.5" />
          Expanding Across Our Communities
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-text">
          We&apos;re coming to your area soon!
        </h2>
        <p className="text-sm text-muted max-w-lg mx-auto leading-relaxed">
          No partner kitchens are delivering to{" "}
          <span className="font-semibold text-text">{displayArea}</span> yet. We are
          bringing modern food delivery to Our Communities every week.
        </p>
      </div>

      {/* Notify Me Form */}
      {submitted ? (
        <div className="mx-auto flex max-w-md items-center justify-center gap-2 rounded-2xl border border-success/30 bg-success/10 px-4 py-3 text-xs sm:text-sm font-semibold text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>You&apos;re on the list! We&apos;ll email you when we launch here.</span>
        </div>
      ) : (
        <form
          onSubmit={handleNotifySubmit}
          className="mx-auto max-w-md space-y-2"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              placeholder="Notify me when we launch here (email)"
              aria-label="Notify me when we launch here"
              className="flex-1 rounded-xl border border-border bg-bg px-4 py-2.5 text-xs sm:text-sm text-text placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-primary-hover transition-colors"
            >
              <Bell className="h-4 w-4" />
              Notify Me
            </button>
          </div>
          {error && <p className="text-xs font-medium text-error text-left">{error}</p>}
        </form>
      )}

      <div className="pt-2">
        <button
          type="button"
          onClick={openLocationModal}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg px-5 py-2.5 text-xs sm:text-sm font-semibold text-text hover:border-primary/40 hover:text-primary transition-colors"
        >
          <MapPin className="h-4 w-4 text-primary" />
          Change location
        </button>
      </div>
    </div>
  );
}
