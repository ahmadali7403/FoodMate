"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useBanners } from "@/lib/hooks/useDiscovery";
import { useLocationStore } from "@/store/useLocationStore";

export function BannerCarousel() {
  const { lat, lng } = useLocationStore();
  const { data: banners, isLoading } = useBanners({ lat, lng, radius: 10 });
  const [activeIndex, setActiveIndex] = useState(0);

  if (isLoading) {
    return (
      <div className="h-48 sm:h-60 w-full animate-pulse rounded-2xl bg-border/60" />
    );
  }

  if (!banners || banners.length === 0) {
    return null;
  }

  const safeIndex = activeIndex % banners.length;
  const current = banners[safeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % banners.length);
  };

  return (
    <section aria-label="Featured promotions" className="group relative overflow-hidden rounded-2xl border border-border bg-text shadow-[var(--shadow-card)]">
      <div className="relative h-48 sm:h-64 w-full">
        <img
          src={current.image}
          alt={current.title || "FoodMate promotion"}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />

        <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10 max-w-xl text-white space-y-2">
          <span className="inline-block w-fit rounded-full bg-primary px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide">
            Featured Offer
          </span>
          <h2 className="text-xl sm:text-3xl font-bold leading-tight">
            {current.title}
          </h2>
          {current.subtitle && (
            <p className="text-xs sm:text-sm text-white/85 line-clamp-2">
              {current.subtitle}
            </p>
          )}
          {current.restaurantId && (
            <div className="pt-1">
              <Link
                href={`/restaurant/${current.restaurantId}`}
                className="inline-flex items-center rounded-xl bg-surface px-4 py-2 text-xs font-bold text-primary shadow-sm hover:bg-pinkSoft transition-colors"
              >
                Order Now
              </Link>
            </div>
          )}
        </div>

        {banners.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous banner"
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-text shadow-md hover:bg-surface transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next banner"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-text shadow-md hover:bg-surface transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
              {banners.map((b, idx) => (
                <button
                  key={b.id || idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === safeIndex ? "w-6 bg-primary" : "w-2 bg-white/60 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
