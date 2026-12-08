"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Clock,
  Filter,
  Plus,
  Search,
  SlidersHorizontal,
  Star,
  Utensils,
} from "lucide-react";
import { useSearchAll } from "@/lib/hooks/useDiscovery";
import { useWishlist } from "@/lib/hooks/useProfile";
import { useLocationStore } from "@/store/useLocationStore";
import { useAuthStore } from "@/store/useAuthStore";
import { RestaurantCard } from "@/components/restaurants/RestaurantCard";
import { DishCustomizationModal } from "@/components/restaurants/DishCustomizationModal";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { formatCurrency, formatRating } from "@/utils/format";

function parseEtaMinutes(etaStr) {
  if (!etaStr) return 999;
  const match = String(etaStr).match(/(\d+)/);
  return match ? Number(match[1]) : 999;
}

export function SearchResultsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("query") || "";

  const { lat, lng, orderType } = useLocationStore();
  const { user, token } = useAuthStore();
  const isLoggedIn = Boolean(user?.id && token);

  const [localInput, setLocalInput] = useState(urlQuery);
  const [activeTab, setActiveTab] = useState("dishes");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Filters
  const [sortBy, setSortBy] = useState("relevance");
  const [freeDeliveryOnly, setFreeDeliveryOnly] = useState(false);
  const [promoDealsOnly, setPromoDealsOnly] = useState(false);
  const [priceTier, setPriceTier] = useState(null); // "rs" | "rsrs" | "rsrsrs"
  const [minRating, setMinRating] = useState(0); // 0 | 4.0 | 4.5
  const [maxEta, setMaxEta] = useState(null); // null | 30 | 45
  const [dietary, setDietary] = useState(null); // string | null

  // Dish customization modal state
  const [selectedDish, setSelectedDish] = useState(null);

  const { data, isLoading, isError, refetch } = useSearchAll({
    query: urlQuery,
    lat,
    lng,
    enabled: urlQuery.trim().length > 0,
  });

  const { data: wishlistData } = useWishlist(user?.id, isLoggedIn);
  const wishlistIds = useMemo(
    () => new Set((wishlistData?.restaurants || []).map((r) => r.id)),
    [wishlistData]
  );

  const hasFilters =
    sortBy !== "relevance" ||
    freeDeliveryOnly ||
    promoDealsOnly ||
    priceTier !== null ||
    minRating > 0 ||
    maxEta !== null ||
    dietary !== null;

  const clearFilters = () => {
    setSortBy("relevance");
    setFreeDeliveryOnly(false);
    setPromoDealsOnly(false);
    setPriceTier(null);
    setMinRating(0);
    setMaxEta(null);
    setDietary(null);
  };

  const filteredRestaurants = useMemo(() => {
    const base = [...(data?.restaurants || [])];
    const filtered = base.filter((r) => {
      if (freeDeliveryOnly && Number(r.deliveryCharges ?? 0) > 0) return false;
      if (minRating > 0 && Number(r.rating ?? 0) < minRating) return false;
      if (maxEta && parseEtaMinutes(r.deliveryTime) > maxEta) return false;
      if (dietary === "Home Chef" && !r.isHomeChef) return false;
      if (
        dietary &&
        dietary !== "Home Chef" &&
        !r.cuisine?.toLowerCase().includes(dietary.toLowerCase())
      ) {
        return false;
      }
      if (promoDealsOnly && !r.isFeatured && !r.isNew) return false;
      return true;
    });

    if (sortBy === "rating") {
      filtered.sort((a, b) => Number(b.rating ?? 0) - Number(a.rating ?? 0));
    } else if (sortBy === "eta") {
      filtered.sort(
        (a, b) => parseEtaMinutes(a.deliveryTime) - parseEtaMinutes(b.deliveryTime)
      );
    }
    return filtered;
  }, [data?.restaurants, freeDeliveryOnly, minRating, maxEta, dietary, promoDealsOnly, sortBy]);

  const filteredDishes = useMemo(() => {
    const base = [...(data?.items || [])];
    const filtered = base.filter((it) => {
      const price = Number(it.price ?? 0);

      if (freeDeliveryOnly && Number(it.deliveryCharges ?? 0) > 0) return false;
      if (promoDealsOnly && !it.isPopular) return false;
      if (priceTier === "rs" && price > 500) return false;
      if (priceTier === "rsrs" && (price <= 500 || price > 1200)) return false;
      if (priceTier === "rsrsrs" && price <= 1200) return false;
      if (minRating > 0 && Number(it.restaurantRating ?? 0) < minRating) return false;
      if (maxEta && parseEtaMinutes(it.deliveryTime) > maxEta) return false;
      if (
        dietary &&
        !`${it.categoryName} ${it.name} ${it.description}`
          .toLowerCase()
          .includes(dietary.toLowerCase())
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "price_asc") {
      filtered.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "rating") {
      filtered.sort(
        (a, b) => Number(b.restaurantRating ?? 0) - Number(a.restaurantRating ?? 0)
      );
    } else if (sortBy === "eta") {
      filtered.sort(
        (a, b) => parseEtaMinutes(a.deliveryTime) - parseEtaMinutes(b.deliveryTime)
      );
    }
    return filtered;
  }, [
    data?.items,
    orderType,
    freeDeliveryOnly,
    promoDealsOnly,
    priceTier,
    minRating,
    maxEta,
    dietary,
    sortBy,
  ]);

  const handleSubmitSearch = (e) => {
    e.preventDefault();
    const q = localInput.trim();
    router.push(q ? `/search?query=${encodeURIComponent(q)}` : "/search");
  };

  const totalMatches = filteredDishes.length + filteredRestaurants.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Top Search Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">
            {urlQuery ? (
              <>
                Results for{" "}
                <span className="text-primary">&ldquo;{urlQuery}&rdquo;</span>
              </>
            ) : (
              "Search FoodMate"
            )}
          </h1>
          {urlQuery && !isLoading && (
            <p className="mt-1 text-xs sm:text-sm text-muted">
              {totalMatches} match{totalMatches === 1 ? "" : "es"} found (
              {filteredRestaurants.length} restaurants, {filteredDishes.length} dishes)
            </p>
          )}
        </div>

        <form
          onSubmit={handleSubmitSearch}
          className="flex w-full sm:w-96 items-center gap-2 rounded-xl border border-border bg-surface p-1.5 shadow-sm focus-within:border-primary"
        >
          <Search className="ml-2 h-4 w-4 text-muted shrink-0" />
          <input
            type="search"
            value={localInput}
            onChange={(e) => setLocalInput(e.target.value)}
            placeholder="Search biryani, karahi, burgers..."
            className="w-full bg-transparent text-xs sm:text-sm text-text placeholder:text-muted focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-primary px-4 py-1.5 text-xs font-bold text-white hover:bg-primary-hover transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {!urlQuery.trim() ? (
        <EmptyState
          icon={Search}
          title="Search for your favorite Pakistani food"
          description="Type a dish name like Biryani, Karahi, Nihari, or a restaurant name above."
        />
      ) : isLoading ? (
        <CardGridSkeleton count={8} />
      ) : isError ? (
        <ErrorState
          title="Search failed"
          message="Could not fetch search results right now."
          onRetry={refetch}
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Mobile Filter Toggle */}
          <div className="lg:hidden flex items-center justify-between">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-text"
            >
              <SlidersHorizontal className="h-4 w-4 text-primary" />
              {mobileFiltersOpen ? "Hide Filters" : "Filters & Sort"}
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Left Filter Sidebar */}
          <aside
            className={`${
              mobileFiltersOpen ? "block" : "hidden"
            } lg:block lg:col-span-3 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] space-y-5`}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-text">
                <Filter className="h-4 w-4 text-primary" />
                <span>Filters</span>
              </div>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>

            {/* Sort By */}
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">
                Sort by
              </p>
              <div className="space-y-1.5 text-xs">
                {[
                  { id: "relevance", label: "Relevance" },
                  { id: "rating", label: "Rating (High to Low)" },
                  { id: "price_asc", label: "Price (Low to High)" },
                  { id: "eta", label: "Fastest Delivery" },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className="flex items-center gap-2 cursor-pointer text-text"
                  >
                    <input
                      type="radio"
                      name="sortBy"
                      checked={sortBy === opt.id}
                      onChange={() => setSortBy(opt.id)}
                      className="accent-primary"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Quick Toggles */}
            <div className="space-y-2 border-t border-border pt-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">
                Perks & Deals
              </p>
              <label className="flex items-center gap-2 text-xs text-text cursor-pointer">
                <input
                  type="checkbox"
                  checked={freeDeliveryOnly}
                  onChange={(e) => setFreeDeliveryOnly(e.target.checked)}
                  className="accent-primary"
                />
                <span>Free Delivery</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-text cursor-pointer">
                <input
                  type="checkbox"
                  checked={promoDealsOnly}
                  onChange={(e) => setPromoDealsOnly(e.target.checked)}
                  className="accent-primary"
                />
                <span>Promo Deals / Popular</span>
              </label>
            </div>

            {/* Price Tier */}
            <div className="space-y-2 border-t border-border pt-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">
                Price
              </p>
              <div className="flex gap-2">
                {[
                  { id: "rs", label: "Rs" },
                  { id: "rsrs", label: "RsRs" },
                  { id: "rsrsrs", label: "RsRsRs" },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() =>
                      setPriceTier((prev) => (prev === tier.id ? null : tier.id))
                    }
                    className={`flex-1 rounded-xl border py-1.5 text-xs font-semibold transition-colors ${
                      priceTier === tier.id
                        ? "border-primary bg-pinkSoft text-primary"
                        : "border-border bg-bg text-text hover:border-primary/40"
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Rating */}
            <div className="space-y-2 border-t border-border pt-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">
                Rating
              </p>
              <div className="flex gap-2">
                {[4.5, 4.0].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() =>
                      setMinRating((prev) => (prev === val ? 0 : val))
                    }
                    className={`flex-1 inline-flex items-center justify-center gap-1 rounded-xl border py-1.5 text-xs font-semibold transition-colors ${
                      minRating === val
                        ? "border-primary bg-pinkSoft text-primary"
                        : "border-border bg-bg text-text hover:border-primary/40"
                    }`}
                  >
                    <Star className="h-3 w-3 fill-orange text-orange" />
                    {val.toFixed(1)}+
                  </button>
                ))}
              </div>
            </div>

            {/* Delivery Time */}
            <div className="space-y-2 border-t border-border pt-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">
                Delivery Time
              </p>
              <div className="flex gap-2">
                {[30, 45].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setMaxEta((prev) => (prev === mins ? null : mins))}
                    className={`flex-1 rounded-xl border py-1.5 text-xs font-semibold transition-colors ${
                      maxEta === mins
                        ? "border-primary bg-pinkSoft text-primary"
                        : "border-border bg-bg text-text hover:border-primary/40"
                    }`}
                  >
                    &le; {mins} min
                  </button>
                ))}
              </div>
            </div>

            {/* Dietary / Cuisine */}
            <div className="space-y-2 border-t border-border pt-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">
                Dietary & Style
              </p>
              <div className="flex flex-wrap gap-1.5">
                {["Biryani", "Karahi", "BBQ", "Home Chef", "Burgers", "Dessert"].map(
                  (tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        setDietary((prev) => (prev === tag ? null : tag))
                      }
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        dietary === tag
                          ? "border-primary bg-pinkSoft text-primary"
                          : "border-border bg-bg text-text hover:border-primary/40"
                      }`}
                    >
                      {tag}
                    </button>
                  )
                )}
              </div>
            </div>
          </aside>

          {/* Right Results Area */}
          <div className="lg:col-span-9 space-y-6">
            {/* Restaurant Matches Horizontal Row */}
            {filteredRestaurants.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-base font-bold text-text">
                  Restaurant Matches
                </h2>
                <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                  {filteredRestaurants.map((rest) => (
                    <Link
                      key={`match-${rest.id}`}
                      href={`/restaurant/${encodeURIComponent(rest.slug || rest.id)}`}
                      className="flex w-72 shrink-0 items-center gap-3 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-card)] hover:border-primary/40 transition-colors"
                    >
                      <img
                        src={rest.logo}
                        alt={rest.name}
                        className="h-14 w-14 shrink-0 rounded-xl object-cover border border-border/60"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-sm font-bold text-text truncate">
                          {rest.name}
                        </p>
                        <p className="text-xs text-muted truncate">
                          {rest.cuisine}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] font-semibold">
                          {formatRating(rest.rating) && (
                            <span className="inline-flex items-center gap-0.5 text-[#B86E00]">
                              <Star className="h-3 w-3 fill-orange text-orange" />
                              {formatRating(rest.rating)}
                            </span>
                          )}
                          {rest.deliveryTime && (
                            <span className="inline-flex items-center gap-0.5 text-muted">
                              <Clock className="h-3 w-3" />
                              {rest.deliveryTime}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Tabs: Dishes(n) / Restaurants(n) */}
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <button
                type="button"
                onClick={() => setActiveTab("dishes")}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  activeTab === "dishes"
                    ? "bg-primary text-white shadow-sm"
                    : "bg-surface text-text border border-border hover:border-primary/40"
                }`}
              >
                Dishes ({filteredDishes.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("restaurants")}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  activeTab === "restaurants"
                    ? "bg-primary text-white shadow-sm"
                    : "bg-surface text-text border border-border hover:border-primary/40"
                }`}
              >
                Restaurants ({filteredRestaurants.length})
              </button>
            </div>

            {/* Tab Content */}
            {totalMatches === 0 ? (
              <EmptyState
                icon={Utensils}
                title={`No results for "${urlQuery}"`}
                description={
                  hasFilters
                    ? "Try clearing some filters or searching for another dish."
                    : "Try searching for biryani, karahi, BBQ, or another kitchen name."
                }
                actionLabel={hasFilters ? "Clear filters" : undefined}
                onAction={hasFilters ? clearFilters : undefined}
              />
            ) : activeTab === "dishes" ? (
              filteredDishes.length === 0 ? (
                <EmptyState
                  icon={Utensils}
                  title="No dishes match these filters"
                  description="Switch to Restaurants or clear your active filters."
                  actionLabel={hasFilters ? "Clear filters" : undefined}
                  onAction={hasFilters ? clearFilters : undefined}
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredDishes.map((item) => {
                    const price = Number(item.price ?? 0);
                    const ratingStr = formatRating(item.restaurantRating);

                    return (
                      <div
                        key={`dish-${item.id}`}
                        className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] hover:shadow-md transition-shadow"
                      >
                        <div className="relative h-40 w-full bg-bg overflow-hidden">
                          <img
                            src={item.photo}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                          {ratingStr && (
                            <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-lg bg-surface/95 px-2 py-0.5 text-[11px] font-bold text-[#B86E00] shadow-sm">
                              <Star className="h-3 w-3 fill-orange text-orange" />
                              {ratingStr}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col p-4 space-y-1.5">
                          <h3 className="text-sm font-bold text-text line-clamp-1">
                            {item.name}
                          </h3>
                          <p className="text-xs font-medium text-muted line-clamp-1">
                            {item.restaurantName || "FoodMate Kitchen"}
                          </p>
                          {item.deliveryTime && (
                            <p className="inline-flex items-center gap-1 text-[11px] text-muted">
                              <Clock className="h-3 w-3 text-primary" />
                              {item.deliveryTime}
                            </p>
                          )}

                          <div className="mt-auto pt-3 flex items-center justify-between border-t border-border/60">
                            <span className="text-sm font-bold text-primary">
                              {formatCurrency(price)}
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedDish(item)}
                              disabled={!item.isOpen}
                              className="inline-flex items-center gap-1 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-white hover:bg-primary-hover disabled:opacity-50 transition-colors"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              Add
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : filteredRestaurants.length === 0 ? (
              <EmptyState
                icon={Utensils}
                title="No restaurants match these filters"
                description="Switch to Dishes or clear your active filters."
                actionLabel={hasFilters ? "Clear filters" : undefined}
                onAction={hasFilters ? clearFilters : undefined}
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredRestaurants.map((rest) => (
                  <RestaurantCard
                    key={rest.id}
                    restaurant={rest}
                    isWishlisted={wishlistIds.has(rest.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dish Customization Modal */}
      {selectedDish && (
        <DishCustomizationModal
          item={selectedDish}
          restaurant={{
            id: selectedDish.restaurantId,
            name: selectedDish.restaurantName || "Restaurant",
            isOpen: selectedDish.isOpen,
          }}
          orderType={orderType}
          open={Boolean(selectedDish)}
          onClose={() => setSelectedDish(null)}
        />
      )}
    </div>
  );
}
