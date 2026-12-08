"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GoogleMap, MarkerF } from "@react-google-maps/api";
import { useGoogleMaps } from "@/lib/hooks/useGoogleMaps";
import {
  AlertTriangle,
  Banknote,
  Bike,
  CheckCircle2,
  Loader2,
  LogIn,
  MapPin,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import {
  useApplyVoucher,
  useCalculateCheckout,
  usePlaceOrder,
} from "@/lib/hooks/useOrders";
import { useAddresses } from "@/lib/hooks/useProfile";
import { Modal } from "@/components/ui/Modal";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { useLocationStore } from "@/store/useLocationStore";
import { useUIStore } from "@/store/useUIStore";
import { getOrCreateDeviceId } from "@/utils/device";
import { formatCurrency } from "@/utils/format";

const GOOGLE_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || "";

function AddressMapThumbnail({ lat, lng }) {
  const { isLoaded } = useGoogleMaps();

  if (GOOGLE_MAPS_KEY && isLoaded) {
    return (
      <div className="h-24 w-28 shrink-0 overflow-hidden rounded-xl border border-border">
        <GoogleMap
          mapContainerStyle={{ width: "100%", height: "100%" }}
          center={{ lat, lng }}
          zoom={14}
          options={{
            disableDefaultUI: true,
            draggable: false,
            clickableIcons: false,
          }}
        >
          <MarkerF position={{ lat, lng }} />
        </GoogleMap>
      </div>
    );
  }

  return (
    <div
      className="relative flex h-24 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-[#EFECE6]"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)",
        backgroundSize: "14px 14px",
      }}
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-md ring-4 ring-white/80">
        <MapPin className="h-4 w-4" />
      </div>
    </div>
  );
}

export function CheckoutPage() {
  const router = useRouter();
  const { user, token } = useAuthStore();
  const {
    items: cartItems,
    restaurantId,
    restaurantName,
    clearCart,
  } = useCartStore();
  const { lat, lng, label, orderType, setOrderType, setLocation } =
    useLocationStore();
  const { openAuthModal, openLocationModal, addToast } = useUIStore();

  const isLoggedIn = Boolean(user?.id && token);

  const { data: addressesData } = useAddresses(user?.id, isLoggedIn);
  const savedAddresses = useMemo(
    () => addressesData?.addresses || [],
    [addressesData],
  );

  const [houseNo, setHouseNo] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("Lahore");
  const [specialInstructions, setSpecialInstructions] = useState("");

  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState("");
  const [voucherError, setVoucherError] = useState("");

  const [quote, setQuote] = useState(null);
  const [quoteError, setQuoteError] = useState("");
  const [quoteErrorCode, setQuoteErrorCode] = useState(null);
  const [quoting, setQuoting] = useState(false);
  const [confirmOrderModalOpen, setConfirmOrderModalOpen] = useState(false);
  const submittingRef = useRef(false);

  const calculateMutation = useCalculateCheckout();
  const applyVoucherMutation = useApplyVoucher();
  const placeOrderMutation = usePlaceOrder();

  // Prompt login automatically if guest
  useEffect(() => {
    if (!isLoggedIn) {
      openAuthModal("login", "/checkout");
    }
  }, [isLoggedIn, openAuthModal]);

  // Pre-fill house/street/city from default saved address or location label
  useEffect(() => {
    const def = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
    if (def && !houseNo && !street) {
      Promise.resolve().then(() => {
        setHouseNo(def.houseNo || "");
        setStreet(def.street || def.addressText || label || "");
        setCity(def.city || "Lahore");
      });
    } else if (!street && label) {
      Promise.resolve().then(() => {
        setStreet(label);
      });
    }
  }, [savedAddresses, label, houseNo, street]);

  // Serialize cart items for API payload — server prices addons by exact NAME
  const apiItemsPayload = useMemo(
    () =>
      cartItems.map((it) => ({
        item_id: it.item_id,
        variation_id: it.variation_id ?? null,
        quantity: it.quantity || 1,
        addons: (it.addons || []).map((a) => ({
          name: typeof a === "string" ? a : a.name,
        })),
        removables: (it.removables || []).map((r) => ({
          name: typeof r === "string" ? r : r.name,
        })),
        note: it.note || "",
      })),
    [cartItems],
  );

  // Debounced server-side quote from calculate_checkout.php ONLY
  useEffect(() => {
    if (!isLoggedIn || !restaurantId || apiItemsPayload.length === 0) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setQuoting(true);
      setQuoteError("");
      setQuoteErrorCode(null);
      try {
        const res = await calculateMutation.mutateAsync({
          customer_id: user.id,
          restaurant_id: restaurantId,
          order_type: orderType,
          discount_code: appliedVoucher || undefined,
          lat,
          lng,
          device_id: getOrCreateDeviceId(),
          items: apiItemsPayload,
        });
        if (!cancelled) {
          setQuote(res);
        }
      } catch (err) {
        if (!cancelled) {
          setQuote(null);
          setQuoteErrorCode(err?.code || err?.error || null);
          setQuoteError(err?.message || "Could not calculate checkout quote.");
        }
      } finally {
        if (!cancelled) setQuoting(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isLoggedIn,
    user?.id,
    restaurantId,
    orderType,
    appliedVoucher,
    lat,
    lng,
    apiItemsPayload,
  ]);

  const handleApplyVoucher = async (e) => {
    e.preventDefault();
    setVoucherError("");
    const code = voucherInput.trim().toUpperCase();
    if (!code) return;

    try {
      await applyVoucherMutation.mutateAsync({
        code,
        restaurant_id: restaurantId,
        customer_id: user.id,
        items: apiItemsPayload,
      });
      setAppliedVoucher(code);
      setVoucherInput("");
      addToast(`Voucher ${code} applied!`, "success");
    } catch (err) {
      setVoucherError(err?.message || "Invalid or ineligible voucher code.");
    }
  };

  const handleSelectSavedAddress = (addr) => {
    setHouseNo(addr.houseNo || "");
    setStreet(addr.street || addr.addressText || "");
    setCity(addr.city || "Lahore");
    setLocation({
      lat: addr.lat || 31.5204,
      lng: addr.lng || 74.3587,
      label:
        addr.addressText ||
        [addr.houseNo, addr.street, addr.city].filter(Boolean).join(", "),
    });
  };

  const handlePlaceOrder = async () => {
    if (submittingRef.current || placeOrderMutation.isPending) return;
    if (quoteError || !quote) return;

    if (orderType === "delivery" && (!houseNo.trim() || !street.trim())) {
      addToast("Please enter your House/Flat No. and Street.", "error");
      return;
    }

    submittingRef.current = true;
    try {
      const res = await placeOrderMutation.mutateAsync({
        customer_id: user.id,
        restaurant_id: restaurantId,
        payment_method: "Cash on Delivery",
        special_instructions: specialInstructions.trim(),
        lat,
        lng,
        house_no: houseNo.trim() || "Pick-up",
        street: street.trim() || label || "Lahore",
        city: city.trim() || "Lahore",
        order_type: orderType,
        discount_code: appliedVoucher || undefined,
        device_id: getOrCreateDeviceId(),
        items: apiItemsPayload,
      });

      const orderNumber = res?.order_number || res?.order?.orderNumber;
      clearCart();
      addToast("Order placed successfully!", "success");
      if (orderNumber) {
        router.push(`/orders/${encodeURIComponent(orderNumber)}`);
      } else {
        router.push("/orders");
      }
    } catch (err) {
      addToast(err?.message || "Could not place order.", "error");
      submittingRef.current = false;
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-[var(--shadow-card)] space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pinkSoft text-primary">
            <LogIn className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-text">Login to Checkout</h1>
          <p className="text-sm text-muted">
            Sign in to confirm your delivery address, apply welcome discounts,
            and place your Cash on Delivery order.
          </p>
          <button
            type="button"
            onClick={() => openAuthModal("login", "/checkout")}
            className="rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white hover:bg-primary-hover transition-colors"
          >
            Login / Sign Up
          </button>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-[var(--shadow-card)] space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-bg text-muted">
            <ShoppingCart className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-text">Your cart is empty</h1>
          <p className="text-sm text-muted">
            Add delicious dishes from a restaurant before proceeding to
            checkout.
          </p>
          <Link
            href="/"
            className="inline-flex rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white hover:bg-primary-hover transition-colors"
          >
            Browse Restaurants
          </Link>
        </div>
      </div>
    );
  }

  const isCodBlocked =
    Boolean(user?.cod_blocked) || quoteErrorCode === "cod_blocked";

  const canPlaceOrder =
    !isCodBlocked &&
    !quoting &&
    Boolean(quote) &&
    !quoteError &&
    !placeOrderMutation.isPending;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-text">Checkout</h1>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Ordering from <strong className="text-text">{restaurantName}</strong>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left Column: Address, Mode, Note, Payment, Voucher */}
        <div className="lg:col-span-7 space-y-5">
          {/* Prominent Delivery / Pick-up Selection */}
          <div className="rounded-2xl border-2 border-primary/25 bg-gradient-to-br from-pinkSoft/35 via-surface to-surface p-5 shadow-[var(--shadow-card)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="inline-block rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  Step 1 • Select Order Type
                </span>
                <h2 className="mt-1.5 text-base font-bold text-text">
                  How would you like to receive your order?
                </h2>
              </div>
              <span className="rounded-full bg-surface px-3 py-1 text-xs font-bold text-primary border border-primary/30 shadow-xs">
                Selected: {orderType === "pickup" ? "Pick-up" : "Delivery"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setOrderType("delivery")}
                className={`animate-bounce flex items-start justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                  orderType === "delivery"
                    ? "border-primary bg-pinkSoft/45 shadow-sm"
                    : "border-border bg-surface hover:border-primary/40"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      orderType === "delivery"
                        ? "bg-primary text-white"
                        : "bg-bg text-muted"
                    }`}
                  >
                    <Bike className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-text">Delivery</p>
                    <p className="text-[11px] text-muted mt-0.5">
                      Delivered to your doorstep
                    </p>
                  </div>
                </div>
                {orderType === "delivery" && (
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setOrderType("pickup")}
                className={`animate-bounce flex items-start justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                  orderType === "pickup"
                    ? "border-primary bg-pinkSoft/45 shadow-sm"
                    : "border-border bg-surface hover:border-primary/40"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      orderType === "pickup"
                        ? "bg-primary text-white"
                        : "bg-bg text-muted"
                    }`}
                  >
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-text">Self Pick-up</p>
                    <p className="text-[11px] text-muted mt-0.5">
                      Pick up from restaurant (Rs. 0 delivery)
                    </p>
                  </div>
                </div>
                {orderType === "pickup" && (
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                )}
              </button>
            </div>
          </div>

          {/* Delivery Address Card */}
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-text">Delivery Address</h2>
              <button
                type="button"
                onClick={openLocationModal}
                className="text-xs font-bold text-primary hover:underline"
              >
                Change (Map / Saved)
              </button>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-border bg-bg p-3">
              <AddressMapThumbnail lat={lat} lng={lng} />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-xs font-bold text-text truncate">{label}</p>
                <p className="text-[11px] text-muted">
                  Coordinates: {lat.toFixed(4)}, {lng.toFixed(4)}
                </p>
              </div>
            </div>

            {/* Quick Saved Address Chips */}
            {savedAddresses.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => handleSelectSavedAddress(addr)}
                    className="rounded-full border border-border bg-bg px-3 py-1 text-[11px] font-semibold text-text hover:border-primary hover:text-primary transition-colors"
                  >
                    {addr.label} ({addr.street || addr.city})
                  </button>
                ))}
              </div>
            )}

            {orderType === "delivery" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-1">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-text">
                    House / Flat No.
                  </label>
                  <input
                    type="text"
                    value={houseNo}
                    onChange={(e) => setHouseNo(e.target.value)}
                    placeholder="House 24"
                    className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text focus:border-primary focus:bg-surface focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-text">
                    Street / Area
                  </label>
                  <input
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Street 6, Gulberg III"
                    className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text focus:border-primary focus:bg-surface focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-text">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Lahore"
                    className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text focus:border-primary focus:bg-surface focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-text">
                Delivery Note (Optional)
              </label>
              <textarea
                rows={2}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="e.g. Ring bell twice, call on arrival..."
                className="w-full rounded-xl border border-border bg-bg px-3.5 py-2 text-xs text-text focus:border-primary focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          {/* Payment Method: Cash on Delivery Only */}
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] space-y-3">
            <h2 className="text-sm font-bold text-text">Payment Method</h2>
            <div className="flex items-center justify-between rounded-xl border-2 border-primary bg-pinkSoft/30 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
                  <Banknote className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-text">
                    Cash on Delivery
                  </p>
                  <p className="text-[11px] text-muted">
                    Pay in cash when your order arrives
                  </p>
                </div>
              </div>
              <CheckCircle2 className="h-5 w-5 text-primary" />
            </div>
            {isCodBlocked && (
              <div className="rounded-xl border border-error/30 bg-error/10 p-3 text-xs font-semibold text-error">
                Cash on Delivery is currently blocked on your account. Since
                Cash on Delivery is our only payment method, checkout is
                unavailable. Please contact FoodMate support for assistance.
              </div>
            )}
          </div>

          {/* Voucher Input */}
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] space-y-3">
            <h2 className="text-sm font-bold text-text">Apply Voucher</h2>

            {appliedVoucher ? (
              quote &&
              quote.welcomeDiscountAmount > 0 &&
              quote.promoDiscountAmount === 0 ? (
                <div className="flex items-center justify-between rounded-xl border border-warning/40 bg-warning/10 px-4 py-2.5 text-xs">
                  <span className="font-semibold text-text">
                    Welcome discount applied. Promo codes can&apos;t be combined
                    with it.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedVoucher("");
                      setVoucherError("");
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-error hover:underline shrink-0 ml-2"
                  >
                    <X className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-xl border border-success/30 bg-success/10 px-4 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-2 font-bold text-success">
                    <Tag className="h-4 w-4" />
                    {appliedVoucher} applied
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedVoucher("");
                      setVoucherError("");
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-error hover:underline"
                  >
                    <X className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              )
            ) : (
              <form onSubmit={handleApplyVoucher} className="flex gap-2">
                <input
                  type="text"
                  value={voucherInput}
                  onChange={(e) => {
                    setVoucherInput(e.target.value);
                    if (voucherError) setVoucherError("");
                  }}
                  placeholder="Enter voucher code (e.g. FOODMATE100)"
                  className="flex-1 rounded-xl border border-border bg-bg px-3.5 py-2 text-xs text-text placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={
                    !voucherInput.trim() || applyVoucherMutation.isPending
                  }
                  className="rounded-xl bg-text px-5 py-2 text-xs font-bold text-white hover:bg-black disabled:opacity-50"
                >
                  {applyVoucherMutation.isPending ? "Checking..." : "Apply"}
                </button>
              </form>
            )}
            {voucherError && (
              <p className="text-xs font-medium text-error">{voucherError}</p>
            )}
          </div>
        </div>

        {/* Right Column: Sticky Order Summary from calculate_checkout.php ONLY */}
        <aside className="lg:col-span-5 sticky top-20">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] space-y-4">
            <h2 className="text-base font-bold text-text border-b border-border pb-3">
              Order Summary
            </h2>

            {/* Cart Items */}
            <div className="max-h-52 space-y-2.5 overflow-y-auto pr-1">
              {cartItems.map((it) => (
                <div
                  key={it.cartKey}
                  className="flex items-start justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-text">
                      {it.quantity}x {it.name}
                    </p>
                    {it.variation_name && (
                      <p className="text-[11px] text-muted">
                        {it.variation_name}
                      </p>
                    )}
                  </div>
                  <span className="font-semibold text-text shrink-0">
                    {formatCurrency(it.unit_price * it.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Quote Breakdown */}
            {quoting ? (
              <div className="flex items-center justify-center gap-2 border-t border-border py-6 text-xs text-muted">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span>Calculating verified server totals...</span>
              </div>
            ) : quoteError ? (
              <div className="space-y-2 rounded-xl border border-error/30 bg-error/10 p-3.5 text-xs font-semibold text-error">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{quoteError}</span>
                </div>
                {quoteErrorCode === "out_of_radius" && (
                  <button
                    type="button"
                    onClick={openLocationModal}
                    className="rounded-lg bg-surface px-3 py-1.5 text-[11px] font-bold text-primary border border-border hover:bg-pinkSoft/40"
                  >
                    Change address
                  </button>
                )}
              </div>
            ) : quote ? (
              <div className="space-y-2 border-t border-border pt-3 text-xs">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span className="font-semibold text-text">
                    {formatCurrency(quote.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Delivery Fee</span>
                  <span className="font-semibold text-text">
                    {quote.deliveryFee === 0
                      ? "Free"
                      : formatCurrency(quote.deliveryFee)}
                  </span>
                </div>
                {quote.platformFee > 0 && (
                  <div className="flex justify-between text-muted">
                    <span>Platform Fee</span>
                    <span className="font-semibold text-text">
                      {formatCurrency(quote.platformFee)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-muted">
                  <span>Tax</span>
                  <span className="font-semibold text-text">
                    {formatCurrency(quote.taxAmount)}
                  </span>
                </div>

                {quote.welcomeDiscountAmount > 0 && (
                  <div className="flex items-center justify-between text-success font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5" />
                      Welcome Discount ({quote.welcomeOrdersUsed} of 3 used)
                    </span>
                    <span>- {formatCurrency(quote.welcomeDiscountAmount)}</span>
                  </div>
                )}

                {quote.promoDiscountAmount > 0 && (
                  <div className="flex justify-between text-success font-semibold">
                    <span>Promo Discount ({appliedVoucher})</span>
                    <span>- {formatCurrency(quote.promoDiscountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-text">
                  <span>Total (Cash on Delivery)</span>
                  <span className="text-primary">
                    {formatCurrency(quote.finalAmount)}
                  </span>
                </div>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => {
                if (!canPlaceOrder) return;
                if (
                  orderType === "delivery" &&
                  (!houseNo.trim() || !street.trim())
                ) {
                  addToast(
                    "Please enter your House/Flat No. and Street.",
                    "error",
                  );
                  return;
                }
                setConfirmOrderModalOpen(true);
              }}
              disabled={!canPlaceOrder}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-white shadow-sm hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
            >
              {placeOrderMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Placing Order...</span>
                </>
              ) : (
                <span>
                  Place {orderType === "pickup" ? "Pick-up" : "Delivery"} Order
                  • Cash on Delivery
                </span>
              )}
            </button>
          </div>
        </aside>
      </div>

      {/* Final Confirmation Modal (Delivery vs Pick-up) */}
      <Modal
        open={confirmOrderModalOpen}
        onClose={() => {
          if (!placeOrderMutation.isPending) setConfirmOrderModalOpen(false);
        }}
        title={
          orderType === "pickup"
            ? "Confirm Your Pick-up Order"
            : "Confirm Your Delivery Order"
        }
        subtitle="Please double-check your order type before placing"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl border border-primary/30 bg-pinkSoft/40 p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
              {orderType === "pickup" ? (
                <ShoppingBag className="h-5 w-5" />
              ) : (
                <Bike className="h-5 w-5" />
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-muted">
                Selected Order Type
              </p>
              <p className="text-base font-bold text-primary">
                {orderType === "pickup"
                  ? "Self Pick-up (You will collect from restaurant)"
                  : "Home Delivery (Delivered to your doorstep)"}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-bg p-3.5 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-muted">Restaurant</span>
              <span className="font-bold text-text">{restaurantName}</span>
            </div>
            {orderType === "delivery" && (
              <div className="flex justify-between gap-4">
                <span className="text-muted shrink-0">Address</span>
                <span className="font-semibold text-text text-right">
                  {[houseNo, street, city].filter(Boolean).join(", ")}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted">Payment</span>
              <span className="font-bold text-text">Cash on Delivery</span>
            </div>
            {quote && (
              <div className="flex justify-between border-t border-border pt-2 text-sm font-bold">
                <span className="text-text">Final Total</span>
                <span className="text-primary">
                  {formatCurrency(quote.finalAmount)}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              disabled={placeOrderMutation.isPending}
              onClick={() => setConfirmOrderModalOpen(false)}
              className="rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-text hover:bg-bg disabled:opacity-50"
            >
              Change
            </button>
            <button
              type="button"
              disabled={placeOrderMutation.isPending}
              onClick={async () => {
                await handlePlaceOrder();
                setConfirmOrderModalOpen(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-primary-hover disabled:opacity-50"
            >
              {placeOrderMutation.isPending && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              <span>
                Yes, Place {orderType === "pickup" ? "Pick-up" : "Delivery"}{" "}
                Order
              </span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
