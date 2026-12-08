"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  MapPin,
  Search,
  ShoppingCart,
  UserRound,
  Heart,
  ChevronDown,
  LogOut,
  ReceiptText,
  Tag,
  Menu,
  X,
} from "lucide-react";
import { FoodMateLogo } from "@/components/brand/FoodMateLogo";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { useLocationStore } from "@/store/useLocationStore";
import { useUIStore } from "@/store/useUIStore";
import { useSearchAll } from "@/lib/hooks/useDiscovery";
import { useWishlist } from "@/lib/hooks/useProfile";

export function Navbar() {
  const router = useRouter();
  const { user, token, logout } = useAuthStore();
  const items = useCartStore((s) => s.items);
  const { lat, lng, label: locationLabel, hasSelectedLocation } = useLocationStore();
  const { openLocationModal, openAuthModal, openCartDrawer } = useUIStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchQuery.trim()), 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const { data: suggestions, isFetching: suggestionsLoading } = useSearchAll({
    query: debouncedQuery,
    lat,
    lng,
    enabled: searchOpen && debouncedQuery.length >= 2,
  });

  const isAuthenticated = Boolean(user && token);
  const { data: wishlistData } = useWishlist(user?.id, isAuthenticated);
  const hasFavorites = isAuthenticated && (wishlistData?.restaurants?.length || 0) > 0;
  const cartCount = items.reduce((sum, i) => sum + (i.quantity || 1), 0);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/search?query=${encodeURIComponent(q)}` : "/search");
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2.5 px-4 sm:px-6 lg:px-8">
        {/* Left: Logo + Location Pill */}
        <div className="flex items-center gap-3 min-w-0">
          <FoodMateLogo />

          <button
            type="button"
            onClick={openLocationModal}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-3 py-1.5 text-xs font-medium text-text hover:border-primary/50 transition-colors min-w-0"
            aria-label="Select delivery location"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span className="max-w-[110px] sm:max-w-[160px] truncate">
              {hasSelectedLocation ? locationLabel : "Select location"}
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted" />
          </button>
        </div>

        {/* Center: Search with Debounced Suggestions */}
        <div ref={searchBoxRef} className="hidden lg:block flex-1 max-w-sm relative">
          <form
            onSubmit={handleSearch}
            className="flex items-center relative"
            role="search"
          >
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-muted" />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search restaurants or food..."
              aria-label="Search restaurants or food"
              className="w-full rounded-full border border-border bg-bg py-1.5 pl-9 pr-3 text-xs text-text placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none"
            />
          </form>

          {searchOpen && debouncedQuery.length >= 2 && (
            <div className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-2xl border border-border bg-surface shadow-xl">
              {suggestionsLoading ? (
                <div className="p-3 text-xs text-muted">Searching…</div>
              ) : !suggestions ||
                (suggestions.restaurants.length === 0 &&
                  suggestions.items.length === 0) ? (
                <div className="p-3 text-xs text-muted">
                  No quick matches for &ldquo;{debouncedQuery}&rdquo;
                </div>
              ) : (
                <div className="max-h-80 overflow-y-auto divide-y divide-border/60">
                  {suggestions.restaurants.slice(0, 3).map((rest) => (
                    <Link
                      key={`sug-r-${rest.id}`}
                      href={`/restaurant/${encodeURIComponent(rest.slug || rest.id)}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 hover:bg-bg transition-colors"
                    >
                      <img
                        src={rest.logo}
                        alt={rest.name}
                        className="h-8 w-8 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-text truncate">
                          {rest.name}
                        </p>
                        <p className="text-[11px] text-muted truncate">
                          Restaurant • {rest.cuisine}
                        </p>
                      </div>
                    </Link>
                  ))}
                  {suggestions.items.slice(0, 4).map((item) => (
                    <Link
                      key={`sug-i-${item.id}`}
                      href={`/search?query=${encodeURIComponent(item.name)}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 hover:bg-bg transition-colors"
                    >
                      <img
                        src={item.photo}
                        alt={item.name}
                        className="h-8 w-8 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-text truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-muted truncate">
                          {item.restaurantName || "Dish"}
                        </p>
                      </div>
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={handleSearch}
                    className="w-full bg-bg px-3 py-2 text-left text-xs font-bold text-primary hover:bg-pinkSoft/40 transition-colors"
                  >
                    See all results for &ldquo;{debouncedQuery}&rdquo; →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Offers | Orders | Favorites | Cart | Account */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <nav className="hidden md:flex items-center gap-4 text-xs font-semibold text-text">
            <Link
              href="/offers"
              className="inline-flex items-center gap-1 hover:text-primary transition-colors"
            >
              <Tag className="h-3.5 w-3.5 text-orange" />
              Offers
            </Link>
            <Link
              href="/orders"
              className="inline-flex items-center gap-1 hover:text-primary transition-colors"
            >
              <ReceiptText className="h-3.5 w-3.5 text-muted" />
              Orders
            </Link>
          </nav>

          {/* Favorites (Heart) */}
          <Link
            href="/favorites"
            aria-label="Favorites"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg text-text hover:border-primary hover:text-primary transition-colors"
          >
            <Heart className={`h-4 w-4 ${hasFavorites ? "text-primary" : ""}`} />
            {hasFavorites && (
              <span
                aria-hidden="true"
                className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary ring-2 ring-surface"
              />
            )}
          </Link>

          {/* Cart (Badge) */}
          <button
            type="button"
            onClick={openCartDrawer}
            aria-label={`Open cart (${cartCount} items)`}
            className="relative inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-semibold text-white hover:bg-primary-hover transition-colors shadow-sm"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-primary">
                {cartCount}
              </span>
            )}
          </button>

          {/* Account menu or Login / Sign Up */}
          {isAuthenticated ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:bg-bg transition-colors"
                aria-expanded={accountMenuOpen}
              >
                {user.photo ? (
                  <img
                    src={user.photo}
                    alt={user.name || "User"}
                    className="h-5 w-5 rounded-full object-cover"
                  />
                ) : (
                  <UserRound className="h-4 w-4 text-primary" />
                )}
                <span className="max-w-[80px] truncate">
                  {user.name?.split(" ")[0] || "Account"}
                </span>
                <ChevronDown className="h-3 w-3 text-muted" />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-48 rounded-2xl border border-border bg-surface p-1.5 shadow-lg z-50">
                  <div className="px-3 py-2 border-b border-border mb-1">
                    <p className="text-xs font-bold text-text truncate">{user.name}</p>
                    <p className="text-[11px] text-muted truncate">{user.email}</p>
                  </div>
                  <Link
                    href="/account"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-text hover:bg-bg"
                  >
                    <UserRound className="h-3.5 w-3.5 text-muted" />
                    My Account
                  </Link>
                  <Link
                    href="/orders"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-text hover:bg-bg"
                  >
                    <ReceiptText className="h-3.5 w-3.5 text-muted" />
                    My Orders
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      setAccountMenuOpen(false);
                      await logout();
                      router.push("/");
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-error hover:bg-error/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-text hover:bg-bg transition-colors"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => openAuthModal("signup")}
                className="rounded-full bg-text px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity"
              >
                Sign Up
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((p) => !p)}
            aria-label="Toggle menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border text-text md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-surface px-4 py-3 space-y-3 md:hidden">
          <form onSubmit={handleSearch} className="relative" role="search">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search restaurants or food..."
              className="w-full rounded-xl border border-border bg-bg py-2 pl-9 pr-3 text-sm text-text focus:border-primary focus:outline-none"
            />
          </form>

          <nav className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <Link
              href="/offers"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl border border-border bg-bg px-3 py-2 text-text"
            >
              Offers
            </Link>
            <Link
              href="/orders"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl border border-border bg-bg px-3 py-2 text-text"
            >
              Orders
            </Link>
            <Link
              href="/favorites"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl border border-border bg-bg px-3 py-2 text-text"
            >
              Favorites
            </Link>
            <Link
              href="/account"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl border border-border bg-bg px-3 py-2 text-text"
            >
              Account
            </Link>
          </nav>

          {!isAuthenticated ? (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal("login");
                }}
                className="rounded-xl border border-border py-2 text-xs font-semibold text-text"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal("signup");
                }}
                className="rounded-xl bg-primary py-2 text-xs font-semibold text-white"
              >
                Sign Up
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={async () => {
                setMobileMenuOpen(false);
                await logout();
                router.push("/");
              }}
              className="w-full rounded-xl bg-error/10 py-2 text-xs font-semibold text-error"
            >
              Log out
            </button>
          )}
        </div>
      )}
    </header>
  );
}
