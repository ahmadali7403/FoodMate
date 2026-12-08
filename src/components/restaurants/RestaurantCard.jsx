"use client";

import Link from "next/link";
import { ChefHat, Clock, Heart, Star } from "lucide-react";
import { formatCurrency, formatRating } from "@/utils/format";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";
import { useToggleWishlist } from "@/lib/hooks/useProfile";

export function RestaurantCard({ restaurant, isWishlisted = false }) {
  const { user, token } = useAuthStore();
  const { openAuthModal, addToast } = useUIStore();
  const toggleWishlist = useToggleWishlist();

  const isClosed = !restaurant.isOpen;
  const ratingText = formatRating(restaurant.rating);
  const opensText = restaurant.nextOpenText || "Currently closed";
  const href = `/restaurant/${encodeURIComponent(restaurant.slug || restaurant.id)}`;

  const handleHeartClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user?.id || !token) {
      addToast("Please login to save favourite restaurants.", "info");
      openAuthModal("login");
      return;
    }

    try {
      const res = await toggleWishlist.mutateAsync({
        customerId: user.id,
        restaurantId: restaurant.id,
        currentlyFavorite: isWishlisted,
        restaurant,
      });
      if (res?.isFavorite) {
        addToast(`${restaurant.name} added to Favorites`, "success");
      } else {
        addToast(`${restaurant.name} removed from Favorites`, "info", {
          label: "Undo",
          onClick: () =>
            toggleWishlist.mutate({
              customerId: user.id,
              restaurantId: restaurant.id,
              currentlyFavorite: false,
              restaurant,
            }),
        });
      }
    } catch {
      addToast("Could not update Favorites right now.", "error");
    }
  };

  return (
    <Link
      href={href}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] transition-all hover:shadow-md ${
        isClosed ? "opacity-80" : ""
      }`}
    >
      {/* Cover Image + Overlapping Logo + Badges */}
      <div className="relative h-40 w-full overflow-hidden bg-bg">
        <img
          src={restaurant.cover || restaurant.logo}
          alt={restaurant.name}
          className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
            isClosed ? "grayscale" : ""
          }`}
        />

        {/* Top-left Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 max-w-[78%]">
          {(restaurant.offerText || restaurant.offerTitle) && (
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold text-white shadow-md">
              {restaurant.offerText || restaurant.offerTitle}
              {restaurant.voucherCode ? ` • ${restaurant.voucherCode}` : ""}
            </span>
          )}
          {restaurant.isHomeChef && (
            <span className="inline-flex items-center gap-1 rounded-full bg-surface/95 px-2.5 py-0.5 text-[11px] font-bold text-primary shadow-sm">
              <ChefHat className="h-3 w-3" />
              Home Chef
            </span>
          )}
          {restaurant.isNew && !isClosed && !restaurant.offerText && (
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
              New
            </span>
          )}
        </div>

        {/* Heart Wishlist Toggle */}
        <button
          type="button"
          onClick={handleHeartClick}
          disabled={toggleWishlist.isPending}
          aria-label={isWishlisted ? "Remove from favorites" : "Add to favorites"}
          className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-surface/95 text-text shadow-sm hover:scale-105 transition-transform"
        >
          <Heart
            className={`h-4 w-4 ${
              isWishlisted ? "fill-primary text-primary" : "text-muted"
            }`}
          />
        </button>

        {/* Closed Banner */}
        {isClosed && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55 p-2 text-center">
            <span className="rounded-xl bg-surface/95 px-3 py-1.5 text-xs font-bold text-text shadow-md">
              Closed – {opensText}
            </span>
          </div>
        )}
      </div>

      {/* Card Body with Overlapping Logo */}
      <div className="relative flex flex-1 flex-col p-4 pt-6">
        {/* Overlapping Brand Logo */}
        <div className="absolute -top-6 left-4 h-12 w-12 overflow-hidden rounded-xl border-2 border-surface bg-surface shadow-md">
          <img
            src={restaurant.logo}
            alt={`${restaurant.name} logo`}
            className={`h-full w-full object-cover ${isClosed ? "grayscale" : ""}`}
          />
        </div>

        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-bold text-text group-hover:text-primary transition-colors line-clamp-1">
            {restaurant.name}
          </h3>
          {ratingText && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-orange/15 px-1.5 py-0.5 text-xs font-bold text-[#B86E00]">
              <Star className="h-3 w-3 fill-orange text-orange" />
              {ratingText}
            </span>
          )}
        </div>

        <p className="mt-1 text-xs text-muted line-clamp-1">
          {restaurant.cuisine || "Pakistani Cuisine"}
        </p>

        <div className="mt-auto flex items-center justify-between pt-3 border-t border-border/60 text-xs text-muted">
          <span className="font-semibold text-text">
            {restaurant.deliveryCharges === 0
              ? "Free Delivery"
              : restaurant.deliveryCharges != null
                ? `${formatCurrency(restaurant.deliveryCharges)} Delivery`
                : "Delivery"}
          </span>
          {restaurant.deliveryTime && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-primary" />
              {restaurant.deliveryTime}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
