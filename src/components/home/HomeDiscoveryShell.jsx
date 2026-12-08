"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  Bike,
  ChefHat,
  Clock,
  MapPin,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  Utensils,
} from "lucide-react";
import {
  useBrands,
  useCategories,
  useNearbyRestaurantsPage,
  useNewRestaurants,
  useRestaurantsByCategory,
  useTopRestaurants,
} from "@/lib/hooks/useDiscovery";
import { useCustomerOrders } from "@/lib/hooks/useOrders";
import { useWishlist } from "@/lib/hooks/useProfile";
import { useLocationStore } from "@/store/useLocationStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { BannerCarousel } from "@/components/home/BannerCarousel";
import { ComingSoon } from "@/components/home/ComingSoon";
import { RestaurantCard } from "@/components/restaurants/RestaurantCard";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { formatCurrency } from "@/utils/format";

export function HomeDiscoveryShell() {
  const { lat, lng, label, orderType, setOrderType, clearLocation } =
    useLocationStore();
  const { user, token } = useAuthStore();
  const addItem = useCartStore((s) => s.addItem);
  const { openLocationModal, addToast } = useUIStore();

  const isLoggedIn = Boolean(user?.id && token);

  // Active pill mode: "all" | "top" | "new" | "pickup" | "homechef" | `cat-${id}`
  const [activePill, setActivePill] = useState("all");
  const [selectedBrandId, setSelectedBrandId] = useState(null);
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [rating4Plus, setRating4Plus] = useState(false);
  const [nearbyLimit, setNearbyLimit] = useState(10);

  const selectedCategoryId = activePill.startsWith("cat-")
    ? Number(activePill.replace("cat-", ""))
    : null;

  const { data: categories } = useCategories();
  const { data: brands } = useBrands();
  const { data: wishlistData } = useWishlist(user?.id, isLoggedIn);
  const { data: pastOrders } = useCustomerOrders(user?.id, {
    enabled: isLoggedIn,
  });

  const nearbyPageQuery = useNearbyRestaurantsPage({
    lat,
    lng,
    radius: 10,
    limit: nearbyLimit,
    offset: 0,
    brandId: selectedBrandId || undefined,
    homeChef: activePill === "homechef" ? true : undefined,
    enabled: activePill === "all" || activePill === "pickup" || activePill === "homechef",
  });
  const nearbyQuery = {
    ...nearbyPageQuery,
    data: nearbyPageQuery.data?.restaurants || [],
    totalCount: nearbyPageQuery.data?.count ?? 0,
  };
  const topQuery = useTopRestaurants({
    lat,
    lng,
    radius: 10,
    enabled: activePill === "top",
  });
  const newQuery = useNewRestaurants({
    lat,
    lng,
    enabled: activePill === "new",
  });
  const categoryQuery = useRestaurantsByCategory({
    categoryId: selectedCategoryId,
    lat,
    lng,
    enabled: Boolean(selectedCategoryId),
  });

  const activeQuery =
    activePill === "top"
      ? topQuery
      : activePill === "new"
        ? newQuery
        : selectedCategoryId
          ? categoryQuery
          : nearbyQuery;

  const wishlistIds = useMemo(
    () => new Set((wishlistData?.restaurants || []).map((r) => r.id)),
    [wishlistData]
  );

  // Reorder items from past orders
  const reorderCards = useMemo(() => {
    if (!isLoggedIn || !pastOrders || pastOrders.length === 0) return [];
    const seen = new Set();
    const result = [];
    for (const order of pastOrders) {
      for (const item of order.items || []) {
        const key = `${order.restaurantId}-${item.itemId}`;
        if (!seen.has(key)) {
          seen.add(key);
          result.push({
            key,
            itemId: item.itemId,
            name: item.name,
            price: item.price,
            photo: item.photo || order.restaurantLogo,
            variationName: item.variationName,
            restaurantId: order.restaurantId,
            restaurantName: order.restaurantName,
          });
        }
      }
    }
    return result.slice(0, 8);
  }, [isLoggedIn, pastOrders]);

  // Apply client-side filter chips & brand/pill filters
  const filteredRestaurants = useMemo(() => {
    const base = activeQuery.data || [];
    return base.filter((rest) => {
      if (activePill === "homechef" && !rest.isHomeChef) return false;
      if (selectedBrandId && rest.brandId !== selectedBrandId) return false;
      if (openNowOnly && !rest.isOpen) return false;
      if (rating4Plus && (!rest.rating || rest.rating < 4)) return false;
      return true;
    });
  }, [activeQuery.data, activePill, selectedBrandId, openNowOnly, rating4Plus]);

  const handleQuickReorderAdd = (card) => {
    addItem({
      item_id: card.itemId,
      variation_id: null,
      variation_name: card.variationName || null,
      quantity: 1,
      addons: [],
      removables: [],
      note: "",
      name: card.name,
      photo: card.photo,
      unit_price: card.price,
      restaurant_id: card.restaurantId,
      restaurant_name: card.restaurantName,
    });
    addToast(`${card.name} added to cart`, "success");
  };

  const resetFilters = () => {
    setActivePill("all");
    setSelectedBrandId(null);
    setOpenNowOnly(false);
    setRating4Plus(false);
  };

  const hasActiveFilters =
    activePill !== "all" || selectedBrandId !== null || openNowOnly || rating4Plus;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-8">
      {/* Compact Location & Delivery/Pick-up Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5 font-bold text-text">
            <MapPin className="h-4 w-4 text-primary" />
            {label}
          </span>
          <button
            type="button"
            onClick={openLocationModal}
            className="text-xs font-semibold text-primary hover:underline"
          >
            Change location
          </button>
          <button
            type="button"
            onClick={clearLocation}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-medium text-muted hover:text-text"
          >
            <RotateCcw className="h-3 w-3" />
            Landing
          </button>
        </div>

        <div className="inline-flex self-start rounded-xl bg-surface p-1 border border-border shadow-sm">
          <button
            type="button"
            onClick={() => setOrderType("delivery")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              orderType === "delivery"
                ? "bg-primary text-white"
                : "text-muted hover:text-text"
            }`}
          >
            <Bike className="h-3.5 w-3.5" />
            Delivery
          </button>
          <button
            type="button"
            onClick={() => setOrderType("pickup")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              orderType === "pickup"
                ? "bg-primary text-white"
                : "text-muted hover:text-text"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Pick-up
          </button>
        </div>
      </div>

      {/* 1. Banner Carousel */}
      <BannerCarousel />

      {/* 2. Category Pill Strip */}
      <section aria-label="Categories" className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 no-scrollbar">
          <button
            type="button"
            onClick={() => setActivePill("all")}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
              activePill === "all"
                ? "border-primary bg-primary text-white"
                : "border-border bg-surface text-text hover:border-primary/40"
            }`}
          >
            <Utensils className="h-3.5 w-3.5" />
            All
          </button>

          <Link
            href="/offers"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-pinkSoft/60 px-4 py-2 text-xs font-semibold text-primary hover:bg-pinkSoft transition-colors"
          >
            <Tag className="h-3.5 w-3.5" />
            Offers
          </Link>

          <button
            type="button"
            onClick={() => setActivePill("top")}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
              activePill === "top"
                ? "border-primary bg-primary text-white"
                : "border-border bg-surface text-text hover:border-primary/40"
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            Top Restaurants
          </button>

          <button
            type="button"
            onClick={() => setActivePill("new")}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
              activePill === "new"
                ? "border-primary bg-primary text-white"
                : "border-border bg-surface text-text hover:border-primary/40"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            New
          </button>

          <button
            type="button"
            onClick={() => {
              setOrderType("pickup");
              setActivePill("pickup");
            }}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
              activePill === "pickup"
                ? "border-primary bg-primary text-white"
                : "border-border bg-surface text-text hover:border-primary/40"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Pick-up
          </button>

          <button
            type="button"
            onClick={() => setActivePill("homechef")}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
              activePill === "homechef"
                ? "border-primary bg-primary text-white"
                : "border-border bg-surface text-text hover:border-primary/40"
            }`}
          >
            <ChefHat className="h-3.5 w-3.5" />
            Home Chef
          </button>

          {(categories || []).map((cat) => {
            const key = `cat-${cat.id}`;
            const active = activePill === key;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActivePill(key)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-surface text-text hover:border-primary/40"
                }`}
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-5 w-5 rounded-full object-cover"
                />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Reorder Your Favourites (Logged-in with past orders only) */}
      {reorderCards.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold text-text">
              Reorder your favourites
            </h2>
            <Link
              href="/orders"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View all orders
            </Link>
          </div>
          <div className="flex gap-3.5 overflow-x-auto pb-2 no-scrollbar">
            {reorderCards.map((card) => (
              <div
                key={card.key}
                className="flex w-64 shrink-0 items-center gap-3 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-card)]"
              >
                <img
                  src={card.photo}
                  alt={card.name}
                  className="h-16 w-16 shrink-0 rounded-xl object-cover bg-bg"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-[11px] font-medium text-muted truncate">
                    {card.restaurantName}
                  </p>
                  <p className="text-xs font-bold text-text truncate">{card.name}</p>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-xs font-bold text-primary">
                      {formatCurrency(card.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuickReorderAdd(card)}
                      className="inline-flex items-center gap-1 rounded-lg bg-pinkSoft px-2.5 py-1 text-[11px] font-bold text-primary hover:bg-primary hover:text-white transition-colors"
                    >
                      <Plus className="h-3 w-3" />
                      Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Popular Brands */}
      {brands && brands.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold text-text">
              Popular brands
            </h2>
            {selectedBrandId && (
              <button
                type="button"
                onClick={() => setSelectedBrandId(null)}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Clear brand filter
              </button>
            )}
          </div>
          <div className="flex gap-3.5 overflow-x-auto pb-2 no-scrollbar">
            {brands.map((brand) => {
              const selected = selectedBrandId === brand.id;
              return (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() =>
                    setSelectedBrandId((prev) => (prev === brand.id ? null : brand.id))
                  }
                  className={`flex w-28 shrink-0 flex-col items-center gap-2 rounded-2xl border p-3 transition-all ${
                    selected
                      ? "border-primary bg-pinkSoft/40 shadow-sm"
                      : "border-border bg-surface hover:border-primary/40"
                  }`}
                >
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="h-14 w-14 rounded-xl object-cover border border-border/60"
                  />
                  <span className="text-xs font-semibold text-text text-center line-clamp-1">
                    {brand.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. Nearby Restaurants + Filter Chips */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-text">
              {activePill === "top"
                ? "Top restaurants"
                : activePill === "new"
                  ? "New on FoodMate"
                  : activePill === "homechef"
                    ? "Home Chefs near you"
                    : "Nearby restaurants"}
            </h2>
            {!activeQuery.isLoading && (
              <p className="text-xs text-muted">
                {filteredRestaurants.length} kitchen
                {filteredRestaurants.length === 1 ? "" : "s"} found
              </p>
            )}
          </div>

          {/* Client-side Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOpenNowOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                openNowOnly
                  ? "border-primary bg-pinkSoft text-primary"
                  : "border-border bg-surface text-text hover:border-primary/40"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              Open Now
            </button>

            <button
              type="button"
              onClick={() => setRating4Plus((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                rating4Plus
                  ? "border-primary bg-pinkSoft text-primary"
                  : "border-border bg-surface text-text hover:border-primary/40"
              }`}
            >
              <Star className="h-3.5 w-3.5 fill-orange text-orange" />
              Rating 4+
            </button>

            <button
              type="button"
              onClick={() =>
                setOrderType(orderType === "delivery" ? "pickup" : "delivery")
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-text hover:border-primary/40 transition-colors"
            >
              {orderType === "delivery" ? (
                <>
                  <Bike className="h-3.5 w-3.5 text-primary" />
                  Mode: Delivery
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5 text-primary" />
                  Mode: Pick-up
                </>
              )}
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-primary hover:underline px-1"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* 4-column Restaurant Grid / Loading / Error / Empty */}
        {activeQuery.isLoading ? (
          <CardGridSkeleton count={8} />
        ) : activeQuery.isError ? (
          <ErrorState
            title="Could not load restaurants"
            message="Something went wrong while fetching nearby kitchens."
            onRetry={activeQuery.refetch}
          />
        ) : filteredRestaurants.length === 0 ? (
          hasActiveFilters ? (
            <EmptyState
              icon={Utensils}
              title="No restaurants match your filters"
              description="Try clearing active filters to see nearby kitchens."
              actionLabel="Reset Filters"
              onAction={resetFilters}
            />
          ) : (
            <ComingSoon areaLabel={label} />
          )
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredRestaurants.map((rest) => (
                <RestaurantCard
                  key={rest.id}
                  restaurant={rest}
                  isWishlisted={wishlistIds.has(rest.id)}
                />
              ))}
            </div>
            {(activePill === "all" || activePill === "pickup" || activePill === "homechef") &&
              nearbyQuery.data.length < nearbyQuery.totalCount && (
                <div className="flex justify-center pt-4">
                  <button
                    type="button"
                    onClick={() => setNearbyLimit((prev) => prev + 10)}
                    disabled={nearbyPageQuery.isFetching}
                    className="rounded-xl border border-border bg-surface px-6 py-2.5 text-xs font-bold text-text shadow-sm hover:border-primary hover:text-primary disabled:opacity-50 transition-colors"
                  >
                    {nearbyPageQuery.isFetching ? "Loading..." : "Load more restaurants"}
                  </button>
                </div>
              )}
          </>
        )}
      </section>
    </div>
  );
}
