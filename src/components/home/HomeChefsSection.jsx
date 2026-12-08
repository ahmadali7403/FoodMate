"use client";

import Link from "next/link";
import { ChefHat, Clock, MapPin } from "lucide-react";
import { useNearbyRestaurants } from "@/lib/hooks/useDiscovery";
import { useLocationStore } from "@/store/useLocationStore";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { StarRating } from "@/components/ui/StarRating";
import { formatCurrency } from "@/utils/format";

export function HomeChefsSection() {
  const { lat, lng } = useLocationStore();

  const {
    data: restaurants,
    isLoading,
    isError,
    refetch,
  } = useNearbyRestaurants({ lat, lng, radius: 15 });

  const homeChefs = (restaurants || []).filter((r) => Boolean(r.isHomeChef));

  if (isLoading) {
    return (
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8 space-y-5">
        <div className="flex items-center gap-2">
          <ChefHat className="h-5 w-5 text-primary" />
          <h2 className="text-xl sm:text-2xl font-bold text-text">
            Discover Home Chefs
          </h2>
        </div>
        <CardGridSkeleton count={3} />
      </section>
    );
  }

  if (isError) {
    return (
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <ErrorState
          title="Could not load home chefs"
          message="Please try again in a moment."
          onRetry={refetch}
        />
      </section>
    );
  }

  if (homeChefs.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-1">
            <ChefHat className="h-4 w-4" />
            <span>Hygienic & Homemade</span>
          </div>
          <h2 className="text-2xl font-bold text-text">Discover Home Chefs</h2>
          <p className="text-sm text-muted">
            Fresh ghar ka khana prepared daily by verified home kitchens.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {homeChefs.map((chef) => (
          <Link
            key={chef.id}
            href={`/restaurant/${chef.id}`}
            className="group overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] hover:shadow-md transition-all"
          >
            <div className="relative h-44 w-full overflow-hidden bg-bg">
              <img
                src={chef.cover || chef.logo}
                alt={chef.name}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-bold text-primary shadow-sm">
                <ChefHat className="h-3 w-3" />
                Home Chef
              </span>
              {!chef.isOpen && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <span className="rounded-full bg-surface px-3 py-1 text-xs font-bold text-text">
                    Currently Closed
                  </span>
                </div>
              )}
            </div>

            <div className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-text group-hover:text-primary transition-colors line-clamp-1">
                  {chef.name}
                </h3>
                <StarRating rating={chef.rating} showValue />
              </div>

              <p className="text-xs text-muted line-clamp-1">
                {chef.cuisine || "Home-cooked Pakistani"}
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-primary" />
                  {chef.deliveryTime}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-muted" />
                  {chef.deliveryCharges > 0
                    ? `${formatCurrency(chef.deliveryCharges)} delivery`
                    : "Free delivery"}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
