"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Bike,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Heart,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Star,
  Trash2,
} from "lucide-react";
import {
  useDeliveryCharges,
  usePopularItems,
  useRestaurant,
  useRestaurantMenu,
} from "@/lib/hooks/useDiscovery";
import { useToggleWishlist, useWishlist } from "@/lib/hooks/useProfile";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { useLocationStore } from "@/store/useLocationStore";
import { useUIStore } from "@/store/useUIStore";
import { DishCustomizationModal } from "@/components/restaurants/DishCustomizationModal";
import { ReviewsDrawer } from "@/components/restaurants/ReviewsDrawer";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import {
  formatCurrency,
  formatRating,
  parseRestaurantIdFromSlug,
} from "@/utils/format";

function DishCard({ item, isPopular = false, isClosed, onSelect, className = "" }) {
  const displayPrice = Number(item.price ?? 0);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(item)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(item);
        }
      }}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] hover:border-primary/40 hover:shadow-md transition-all cursor-pointer ${className}`}
    >
      <div className="relative h-36 w-full overflow-hidden bg-bg">
        <img
          src={item.photo}
          alt={item.name}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {(isPopular || item.isPopular) && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-orange px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
            <Flame className="h-3 w-3" />
            Popular
          </span>
        )}
        <button
          type="button"
          disabled={isClosed}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(item);
          }}
          aria-label={`Customize and add ${item.name}`}
          className="absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-md hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-muted transition-colors"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <h4 className="text-sm font-bold text-text group-hover:text-primary transition-colors line-clamp-1">
          {item.name}
        </h4>
        {item.description && (
          <p className="mt-1 text-xs text-muted line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        )}
        <div className="mt-auto pt-2.5 flex items-center justify-between">
          <span className="text-sm font-bold text-primary">
            {formatCurrency(displayPrice)}
          </span>
          {item.variations?.length > 0 && (
            <span className="text-[10px] font-medium text-muted">
              Customizable
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function AutoScrollRow({
  enabled,
  showArrows = false,
  arrowStepPx = 260,
  pauseDelayMs = 2500,
  className = "",
  children,
}) {
  const containerRef = useRef(null);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef(null);
  const [hasOverflow, setHasOverflow] = useState(false);

  const pause = (delay = pauseDelayMs) => {
    pausedRef.current = true;
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    if (delay > 0) {
      resumeTimerRef.current = setTimeout(() => {
        pausedRef.current = false;
      }, delay);
    }
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const checkOverflow = () => {
      setHasOverflow(el.scrollWidth > el.clientWidth + 4);
    };
    checkOverflow();

    const ro = new ResizeObserver(checkOverflow);
    ro.observe(el);
    window.addEventListener("resize", checkOverflow);

    if (!enabled) {
      return () => {
        ro.disconnect();
        window.removeEventListener("resize", checkOverflow);
      };
    }

    let rafId = null;
    let lastTime = performance.now();
    let direction = 1;
    let edgePauseUntil = 0;
    const speedPxPerSec = 36;

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll > 4 && !pausedRef.current && now >= edgePauseUntil) {
        const nextLeft = el.scrollLeft + direction * speedPxPerSec * dt;
        if (nextLeft >= maxScroll) {
          el.scrollLeft = maxScroll;
          direction = -1;
          edgePauseUntil = now + 1100;
        } else if (nextLeft <= 0) {
          el.scrollLeft = 0;
          direction = 1;
          edgePauseUntil = now + 1100;
        } else {
          el.scrollLeft = nextLeft;
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", checkOverflow);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, [enabled]);

  const scrollByAmount = (delta) => {
    const el = containerRef.current;
    if (!el) return;
    pause(3000);
    el.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <div className="relative group/scroll">
      {showArrows && enabled && hasOverflow && (
        <button
          type="button"
          onClick={() => scrollByAmount(-arrowStepPx)}
          aria-label="Scroll left"
          className="absolute left-1 top-1/2 -translate-y-1/2 z-10 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-border bg-surface/95 text-text shadow-md hover:bg-primary hover:text-white hover:border-primary transition-colors"
        >
          <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      )}

      <div
        ref={containerRef}
        onMouseEnter={() => pause(0)}
        onMouseLeave={() => pause(800)}
        onTouchStart={() => pause(0)}
        onTouchEnd={() => pause(pauseDelayMs)}
        onPointerDown={() => pause(pauseDelayMs)}
        onWheel={() => pause(pauseDelayMs)}
        className={`flex-nowrap ${className}`}
      >
        {children}
      </div>

      {showArrows && enabled && hasOverflow && (
        <button
          type="button"
          onClick={() => scrollByAmount(arrowStepPx)}
          aria-label="Scroll right"
          className="absolute right-1 top-1/2 -translate-y-1/2 z-10 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-border bg-surface/95 text-text shadow-md hover:bg-primary hover:text-white hover:border-primary transition-colors"
        >
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      )}
    </div>
  );
}

export function RestaurantMenuPage({ slug }) {
  const restaurantId = parseRestaurantIdFromSlug(slug);
  const { orderType } = useLocationStore();
  const { user, token } = useAuthStore();
  const {
    items: cartItems,
    restaurantId: cartRestaurantId,
    restaurantName: cartRestaurantName,
    updateQuantity,
    removeItem,
  } = useCartStore();
  const { openAuthModal, openCartDrawer, addToast } = useUIStore();

  const isLoggedIn = Boolean(user?.id && token);

  const {
    data: restaurant,
    isLoading: restLoading,
    isError: restError,
    refetch: refetchRest,
  } = useRestaurant(restaurantId);

  const {
    data: menuCategories,
    isLoading: menuLoading,
    isError: menuError,
    refetch: refetchMenu,
  } = useRestaurantMenu(restaurantId);

  const { data: popularItems } = usePopularItems(restaurantId);
  const { data: apiDeliveryCharge } = useDeliveryCharges(restaurantId);
  const { data: wishlistData } = useWishlist(user?.id, isLoggedIn);
  const toggleWishlist = useToggleWishlist();

  const [menuSearch, setMenuSearch] = useState("");
  const [activeCatId, setActiveCatId] = useState(null);
  const [selectedDish, setSelectedDish] = useState(null);
  const [reviewsOpen, setReviewsOpen] = useState(false);

  const sectionRefs = useRef({});

  const isWishlisted = useMemo(
    () => (wishlistData?.restaurants || []).some((r) => r.id === restaurantId),
    [wishlistData, restaurantId]
  );

  // Filter menu categories by search query
  const filteredCategories = useMemo(() => {
    const cats = menuCategories || [];
    const q = menuSearch.trim().toLowerCase();
    if (!q) return cats;
    return cats
      .map((cat) => ({
        ...cat,
        items: (cat.items || []).filter(
          (it) =>
            it.name.toLowerCase().includes(q) ||
            it.description?.toLowerCase().includes(q)
        ),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [menuCategories, menuSearch]);

  // Scroll-spy for category tabs
  useEffect(() => {
    if (!filteredCategories.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = Number(entry.target.getAttribute("data-cat-id"));
            if (id) setActiveCatId(id);
            break;
          }
        }
      },
      { rootMargin: "-140px 0px -65% 0px", threshold: 0.05 }
    );

    for (const cat of filteredCategories) {
      const el = sectionRefs.current[cat.id];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [filteredCategories]);

  const scrollToCategory = (catId) => {
    setActiveCatId(catId);
    const el = sectionRefs.current[catId];
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 130;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  const handleToggleWishlist = async () => {
    if (!isLoggedIn) {
      addToast("Please login to save favourite restaurants.", "info");
      openAuthModal("login");
      return;
    }
    try {
      const res = await toggleWishlist.mutateAsync({
        customerId: user.id,
        restaurantId,
        currentlyFavorite: isWishlisted,
        restaurant,
      });
      addToast(
        res?.isFavorite
          ? `${restaurant?.name} added to Favorites`
          : `${restaurant?.name} removed from Favorites`,
        "success"
      );
    } catch {
      addToast("Could not update Favorites.", "error");
    }
  };

  // Cart calculations (Estimated subtotal only — never calculate final tax/discount)
  const sameRestaurantCart = cartRestaurantId === restaurantId;
  const basketItems = sameRestaurantCart ? cartItems : [];
  const estimatedSubtotal = basketItems.reduce(
    (sum, item) => sum + Number(item.unit_price || 0) * Number(item.quantity || 1),
    0
  );
  const totalCartCount = cartItems.reduce((sum, i) => sum + (i.quantity || 1), 0);

  if (!restaurantId) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState
          icon={AlertTriangle}
          title="Restaurant not found"
          description="We could not find a restaurant matching this link."
        />
      </div>
    );
  }

  if (restLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="h-56 w-full animate-pulse rounded-2xl bg-border/60" />
        <CardGridSkeleton count={8} />
      </div>
    );
  }

  if (restError || !restaurant) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorState
          title="Could not load restaurant"
          message="Please check your connection and try again."
          onRetry={refetchRest}
        />
      </div>
    );
  }

  const isClosed = !restaurant.isOpen;
  const ratingText = formatRating(restaurant.rating);
  const hoursBadge = restaurant.isOpen
    ? "Open Now"
    : restaurant.nextOpenText || "Currently Closed";
  const popularIds = new Set((popularItems || []).map((p) => p.id));
  const deliveryFee =
    apiDeliveryCharge !== undefined
      ? apiDeliveryCharge
      : Number(restaurant.deliveryCharges ?? 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: restaurant.name,
    image: restaurant.cover || restaurant.logo,
    servesCuisine: restaurant.cuisine || "Pakistani",
    telephone: restaurant.restaurantPhone || "+92 42 35761234",
    address: {
      "@type": "PostalAddress",
      streetAddress: restaurant.address || "Lahore",
      addressCountry: "PK",
    },
    ...(restaurant.rating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(restaurant.rating),
            reviewCount: Number(restaurant.reviewCount || 1),
          },
        }
      : {}),
  };

  return (
    <div className="pb-24 lg:pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Restaurant Hero Cover + Overlapping Logo */}
      <div className="border-b border-border bg-surface">
        <div className="relative h-48 sm:h-64 w-full overflow-hidden bg-bg">
          <img
            src={restaurant.cover || restaurant.logo}
            alt={restaurant.name}
            className={`h-full w-full object-cover ${isClosed ? "grayscale" : ""}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          <div className="absolute top-4 left-4 right-4 mx-auto max-w-7xl flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-surface/95 px-3.5 py-1.5 text-xs font-semibold text-text shadow-md hover:bg-surface transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Link>

            <button
              type="button"
              onClick={handleToggleWishlist}
              disabled={toggleWishlist.isPending}
              aria-label={isWishlisted ? "Remove from favorites" : "Add to favorites"}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-surface/95 text-text shadow-md hover:scale-105 transition-transform"
            >
              <Heart
                className={`h-5 w-5 ${
                  isWishlisted ? "fill-primary text-primary" : "text-muted"
                }`}
              />
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-6">
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between -mt-10 sm:-mt-12">
            <div className="flex items-end gap-4">
              <div className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-2xl border-4 border-surface bg-surface shadow-lg">
                <img
                  src={restaurant.logo}
                  alt={`${restaurant.name} logo`}
                  className={`h-full w-full object-cover ${isClosed ? "grayscale" : ""}`}
                />
              </div>
              <div className="pt-10 sm:pt-12 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-3xl font-bold text-text">
                    {restaurant.name}
                  </h1>
                  {restaurant.isHomeChef && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-pinkSoft px-2.5 py-0.5 text-[11px] font-bold text-primary">
                      <ChefHat className="h-3 w-3" />
                      Home Chef
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-muted">
                  {restaurant.cuisine || "Pakistani Cuisine"}
                  {restaurant.address ? ` • ${restaurant.address}` : ""}
                </p>
              </div>
            </div>
          </div>

          {/* Meta Info Strip */}
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => setReviewsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg px-3 py-1.5 font-semibold text-text hover:border-primary/40 transition-colors"
            >
              <Star className="h-3.5 w-3.5 fill-orange text-orange" />
              <span>{ratingText || "New"}</span>
              <span className="text-muted">
                ({restaurant.reviewCount || 0} reviews)
              </span>
              <span className="text-primary ml-0.5">See reviews</span>
            </button>

            <span
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-semibold ${
                isClosed
                  ? "bg-error/10 text-error"
                  : "bg-success/10 text-success"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {hoursBadge}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-xl bg-bg px-3 py-1.5 font-medium text-text border border-border">
              <Bike className="h-3.5 w-3.5 text-primary" />
              {orderType === "pickup"
                ? "Free Pick-up"
                : deliveryFee === 0
                  ? "Free Delivery"
                  : `${formatCurrency(deliveryFee)} Delivery`}
            </span>

            {restaurant.deliveryTime && (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-bg px-3 py-1.5 font-medium text-text border border-border">
                <MapPin className="h-3.5 w-3.5 text-muted" />
                ETA {restaurant.deliveryTime}
              </span>
            )}
          </div>

          {isClosed && (
            <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-error/30 bg-error/10 px-4 py-3 text-xs sm:text-sm font-semibold text-error">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                This restaurant is currently closed ({hoursBadge}). Adding items is
                disabled until it reopens.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Main Content: Left Menu (8 cols) + Right Sticky Basket (4 cols) */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left Column: Search + Sticky Tabs + Dishes */}
          <div className="lg:col-span-8 space-y-6">
            {/* Sticky Category Tabs & Menu Search */}
            <div className="sticky top-16 z-20 -mx-4 px-4 py-3 bg-bg/95 backdrop-blur border-b border-border space-y-3 sm:mx-0 sm:rounded-2xl sm:border sm:px-4">
              <div className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 focus-within:border-primary">
                <Search className="h-4 w-4 text-muted shrink-0" />
                <input
                  type="text"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Search dishes in this menu..."
                  className="w-full bg-transparent text-xs sm:text-sm text-text placeholder:text-muted focus:outline-none"
                />
              </div>

              {filteredCategories.length > 0 && (
                <AutoScrollRow
                  enabled={filteredCategories.length > 4}
                  showArrows
                  arrowStepPx={200}
                  className="flex items-center gap-2 overflow-x-auto pb-0.5 px-1 no-scrollbar"
                >
                  {filteredCategories.map((cat) => {
                    const active = (activeCatId ?? filteredCategories[0]?.id) === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => scrollToCategory(cat.id)}
                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? "bg-primary text-white"
                            : "bg-surface text-text border border-border hover:border-primary/40"
                        }`}
                      >
                        {cat.name} ({cat.items.length})
                      </button>
                    );
                  })}
                </AutoScrollRow>
              )}
            </div>

            {/* Popular Items Section (when not searching) */}
            {!menuSearch.trim() && popularItems && popularItems.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <Flame className="h-5 w-5 text-orange" />
                  <h2 className="text-lg font-bold text-text">Popular Dishes</h2>
                </div>
                {popularItems.length > 4 ? (
                  <AutoScrollRow
                    enabled
                    showArrows
                    className="flex items-stretch gap-4 overflow-x-auto pb-2 px-1 no-scrollbar"
                  >
                    {popularItems.map((item) => (
                      <div
                        key={`pop-${item.id}`}
                        className="w-[210px] sm:w-[225px] shrink-0 flex"
                      >
                        <DishCard
                          item={item}
                          orderType={orderType}
                          isClosed={isClosed}
                          onSelect={setSelectedDish}
                          className="w-full"
                        />
                      </div>
                    ))}
                  </AutoScrollRow>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                    {popularItems.map((item) => (
                      <DishCard
                        key={`pop-${item.id}`}
                        item={item}
                        orderType={orderType}
                        isClosed={isClosed}
                        onSelect={setSelectedDish}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Menu Categories */}
            {menuLoading ? (
              <CardGridSkeleton count={8} />
            ) : menuError ? (
              <ErrorState
                title="Could not load menu"
                message="Please try again."
                onRetry={refetchMenu}
              />
            ) : filteredCategories.length === 0 ? (
              <EmptyState
                icon={Search}
                title="No matching dishes"
                description="Try clearing your menu search query to view all dishes."
                actionLabel={menuSearch ? "Clear Search" : undefined}
                onAction={menuSearch ? () => setMenuSearch("") : undefined}
              />
            ) : (
              <div className="space-y-8">
                {filteredCategories.map((cat) => (
                  <section
                    key={cat.id}
                    data-cat-id={cat.id}
                    ref={(el) => {
                      sectionRefs.current[cat.id] = el;
                    }}
                    className="space-y-3 scroll-mt-36"
                  >
                    <h2 className="text-lg font-bold text-text border-b border-border pb-2">
                      {cat.name}
                    </h2>
                    {cat.items.length > 4 ? (
                      <AutoScrollRow
                        enabled
                        showArrows
                        className="flex items-stretch gap-4 overflow-x-auto pb-2 px-1 no-scrollbar"
                      >
                        {cat.items.map((item) => (
                          <div
                            key={item.id}
                            className="w-[210px] sm:w-[225px] shrink-0 flex"
                          >
                            <DishCard
                              item={item}
                              isPopular={popularIds.has(item.id)}
                              isClosed={isClosed}
                              onSelect={setSelectedDish}
                              className="w-full"
                            />
                          </div>
                        ))}
                      </AutoScrollRow>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                        {cat.items.map((item) => (
                          <DishCard
                            key={item.id}
                            item={item}
                            isPopular={popularIds.has(item.id)}
                            isClosed={isClosed}
                            onSelect={setSelectedDish}
                          />
                        ))}
                      </div>
                    )}
                  </section>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Sticky "My Basket" Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-20">
            <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-primary" />
                  <h2 className="text-base font-bold text-text">My Basket</h2>
                </div>
                {basketItems.length > 0 && (
                  <span className="rounded-full bg-pinkSoft px-2.5 py-0.5 text-xs font-bold text-primary">
                    {basketItems.reduce((s, i) => s + i.quantity, 0)} items
                  </span>
                )}
              </div>

              {basketItems.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <ShoppingCart className="mx-auto h-10 w-10 text-muted/40" />
                  <p className="text-sm font-semibold text-text">
                    {cartItems.length > 0 && !sameRestaurantCart
                      ? `Cart has items from ${cartRestaurantName}`
                      : "Your basket is empty"}
                  </p>
                  <p className="text-xs text-muted">
                    Add delicious dishes from {restaurant.name} to get started.
                  </p>
                  {cartItems.length > 0 && !sameRestaurantCart && (
                    <button
                      type="button"
                      onClick={openCartDrawer}
                      className="mt-2 rounded-xl border border-primary px-4 py-1.5 text-xs font-semibold text-primary hover:bg-pinkSoft/40"
                    >
                      View Active Cart
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                    {basketItems.map((item) => (
                      <div
                        key={item.cartKey}
                        className="flex items-start gap-3 rounded-xl border border-border/70 bg-bg p-2.5"
                      >
                        {item.photo && (
                          <img
                            src={item.photo}
                            alt={item.name}
                            className="h-12 w-12 shrink-0 rounded-lg object-cover"
                          />
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold text-text line-clamp-1">
                              {item.name}
                            </p>
                            <button
                              type="button"
                              onClick={() => removeItem(item.cartKey)}
                              aria-label="Remove item"
                              className="text-muted hover:text-error"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          {item.variation_name && (
                            <p className="text-[11px] text-muted">
                              {item.variation_name}
                            </p>
                          )}
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-xs font-bold text-primary">
                              {formatCurrency(item.unit_price * item.quantity)}
                            </span>
                            <div className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-1.5 py-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.cartKey, item.quantity - 1)
                                }
                                aria-label="Decrease"
                                className="p-0.5 text-text hover:text-primary"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="text-xs font-bold px-1">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.cartKey, item.quantity + 1)
                                }
                                aria-label="Increase"
                                className="p-0.5 text-text hover:text-primary"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Estimated Totals */}
                  <div className="space-y-2 border-t border-border pt-3 text-xs">
                    <div className="flex items-center justify-between text-muted">
                      <span>Subtotal (Estimated)</span>
                      <span className="font-semibold text-text">
                        {formatCurrency(estimatedSubtotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-muted">
                      <span>Delivery</span>
                      <span className="font-semibold text-text">
                        {orderType === "pickup"
                          ? "Free (Pick-up)"
                          : deliveryFee === 0
                            ? "Free"
                            : formatCurrency(deliveryFee)}
                      </span>
                    </div>
                  </div>

                  <Link
                    href="/checkout"
                    className="flex w-full items-center justify-center rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-sm hover:bg-primary-hover transition-colors"
                  >
                    Go to Checkout
                  </Link>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Bottom Sticky "View Cart" Bar */}
      {totalCartCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-25 lg:hidden">
          <button
            type="button"
            onClick={openCartDrawer}
            className="flex w-full items-center justify-between rounded-2xl bg-primary px-5 py-3.5 text-white shadow-xl hover:bg-primary-hover transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                {totalCartCount}
              </span>
              <span className="text-sm font-bold">View Cart</span>
            </div>
            <span className="text-sm font-bold">
              {sameRestaurantCart
                ? `Est. ${formatCurrency(estimatedSubtotal)}`
                : cartRestaurantName}
            </span>
          </button>
        </div>
      )}

      {/* Dish Customization Modal */}
      <DishCustomizationModal
        item={selectedDish}
        restaurant={restaurant}
        orderType={orderType}
        open={Boolean(selectedDish)}
        onClose={() => setSelectedDish(null)}
      />

      {/* Reviews Drawer */}
      <ReviewsDrawer
        restaurant={restaurant}
        open={reviewsOpen}
        onClose={() => setReviewsOpen(false)}
      />
    </div>
  );
}
