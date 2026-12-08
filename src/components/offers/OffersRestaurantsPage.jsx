"use client";

import { useMemo } from "react";
import Link from "next/link";
import { MapPin, Percent, Tag } from "lucide-react";
import { useNearbyRestaurants, useOffers } from "@/lib/hooks/useDiscovery";
import { useWishlist } from "@/lib/hooks/useProfile";
import { useLocationStore } from "@/store/useLocationStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";
import { RestaurantCard } from "@/components/restaurants/RestaurantCard";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";

export function OffersRestaurantsPage() {
  const { lat, lng, label } = useLocationStore();
  const { user, token } = useAuthStore();
  const openLocationModal = useUIStore((s) => s.openLocationModal);
  const isLoggedIn = Boolean(user?.id && token);

  const offersQuery = useOffers({ lat, lng, radius: 10 });
  const nearbyQuery = useNearbyRestaurants({ lat, lng, radius: 10 });
  const { data: wishlistData } = useWishlist(user?.id, isLoggedIn);

  const wishlistIds = useMemo(
    () => new Set((wishlistData?.restaurants || []).map((r) => r.id)),
    [wishlistData]
  );

  // Use restaurants returned from get_offers.php; if empty, show featured/discounted nearby restaurants
  const offeredRestaurants = useMemo(() => {
    const direct = offersQuery.data || [];
    if (direct.length > 0 && direct[0]?.id) {
      return direct;
    }
    return (nearbyQuery.data || []).filter(
      (r) => r.isFeatured || r.featuredLabel || r.deliveryCharges === 0
    );
  }, [offersQuery.data, nearbyQuery.data]);

  const isLoading = offersQuery.isLoading || nearbyQuery.isLoading;
  const isError = offersQuery.isError && nearbyQuery.isError;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-5">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-pinkSoft px-3 py-1 text-xs font-bold text-primary">
            <Percent className="h-3.5 w-3.5" />
            Active Deals &amp; Offers
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">
            Restaurants with Offers
          </h1>
          <p className="text-xs sm:text-sm text-muted flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-primary" />
            Near {label}
            <button
              type="button"
              onClick={openLocationModal}
              className="font-semibold text-primary hover:underline ml-1"
            >
              Change
            </button>
          </p>
        </div>

        <Link
          href="/vouchers"
          className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-text hover:border-primary hover:text-primary transition-colors"
        >
          <Tag className="h-3.5 w-3.5 text-orange" />
          View Promo Vouchers
        </Link>
      </div>

      {isLoading ? (
        <CardGridSkeleton count={8} />
      ) : isError ? (
        <ErrorState
          title="Could not load offers"
          message="Please try again."
          onRetry={() => {
            offersQuery.refetch();
            nearbyQuery.refetch();
          }}
        />
      ) : offeredRestaurants.length === 0 ? (
        <EmptyState
          icon={Percent}
          title="No restaurant offers active in this area right now"
          description="Check back soon or try another nearby location."
          actionLabel="Browse All Restaurants"
          onAction={() => {
            window.location.href = "/";
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {offeredRestaurants.map((rest) => (
            <RestaurantCard
              key={rest.id}
              restaurant={rest}
              isWishlisted={wishlistIds.has(rest.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
