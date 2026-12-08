"use client";

import Link from "next/link";
import { ChevronRight, Heart, LogIn } from "lucide-react";
import { useWishlist } from "@/lib/hooks/useProfile";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { RestaurantCard } from "@/components/restaurants/RestaurantCard";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";

export function FavoritesPage() {
  const { user, token } = useAuthStore();
  const openAuthModal = useUIStore((s) => s.openAuthModal);
  const isLoggedIn = Boolean(user?.id && token);

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useWishlist(user?.id, isLoggedIn);

  const favorites = data?.restaurants || [];

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-[var(--shadow-card)] space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pinkSoft text-primary">
            <LogIn className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-text">
            Login to view your favorite restaurants
          </h1>
          <p className="text-sm text-muted">
            Sign in to save kitchens you love and order from them with one tap.
          </p>
          <button
            type="button"
            onClick={() => openAuthModal("login")}
            className="rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white hover:bg-primary-hover transition-colors"
          >
            Login / Sign Up
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/account" className="hover:text-primary">
          My Account
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-text">Favorites</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-3">
          <AccountSidebar />
        </div>

        <div className="lg:col-span-9 space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-text">
              My Favorites ({favorites.length})
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1">
              Your saved Pakistani kitchens and home chefs.
            </p>
          </div>

          {isLoading ? (
            <CardGridSkeleton count={4} />
          ) : isError ? (
            <ErrorState
              title="Could not load favorites"
              message="Please try again."
              onRetry={refetch}
            />
          ) : favorites.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface p-10 text-center shadow-[var(--shadow-card)] space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pinkSoft text-primary">
                <Heart className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-text">No favorites yet!</h2>
                <p className="text-xs sm:text-sm text-muted max-w-md mx-auto">
                  Tap the heart icon on any restaurant card to save it here for
                  quick ordering.
                </p>
              </div>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-xl bg-primary px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-primary-hover transition-colors"
              >
                Find Restaurants
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {favorites.map((rest) => (
                <RestaurantCard
                  key={rest.id}
                  restaurant={rest}
                  isWishlisted
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
