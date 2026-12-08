"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GoogleMap, MarkerF, PolylineF } from "@react-google-maps/api";
import { useGoogleMaps } from "@/lib/hooks/useGoogleMaps";
import {
  AlertCircle,
  Check,
  ChevronRight,
  Clock,
  Home,
  LogIn,
  MapPin,
  MessageCircle,
  Phone,
  ReceiptText,
  Store,
  XCircle,
} from "lucide-react";
import { useOrderStatus, useTrackOrder } from "@/lib/hooks/useOrders";
import { mapOrderStatus } from "@/lib/api/mappers";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";
import { CancelOrderModal } from "@/components/orders/CancelOrderModal";
import { OrderRejectedModal } from "@/components/orders/OrderRejectedModal";
import { RateReviewModal } from "@/components/orders/RateReviewModal";
import { OrderChatDrawer } from "@/components/orders/OrderChatDrawer";
import { ErrorState } from "@/components/ui/ErrorState";
import { formatCurrency } from "@/utils/format";

const GOOGLE_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || "";

const STEPS = [
  "Pending",
  "Accepted",
  "Preparing",
  "Ready for Pickup",
  "Out for Delivery",
  "Delivered",
];

const TERMINAL_STATUSES = new Set([
  "delivered",
  "completed",
  "cancelled",
  "canceled",
  "rejected",
  "failed",
  "order failed",
]);

function formatCountdown(ms) {
  const clamped = Math.max(0, Math.floor(ms / 1000));
  const m = String(Math.floor(clamped / 60)).padStart(2, "0");
  const s = String(clamped % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function OrderRouteMap({ order }) {
  const { isLoaded } = useGoogleMaps();

  const restPos = {
    lat: order.restaurantLat || 31.5204,
    lng: order.restaurantLng || 74.3587,
  };
  const homePos = {
    lat: order.lat || 31.5112,
    lng: order.lng || 74.3422,
  };
  const riderLoc = order.rider?.location || null;
  const riderPos =
    riderLoc?.lat != null && riderLoc?.lng != null
      ? { lat: riderLoc.lat, lng: riderLoc.lng }
      : null;

  const center = {
    lat: (restPos.lat + homePos.lat) / 2,
    lng: (restPos.lng + homePos.lng) / 2,
  };

  if (GOOGLE_MAPS_KEY && isLoaded) {
    return (
      <div className="h-64 w-full overflow-hidden rounded-2xl border border-border">
        <GoogleMap
          mapContainerStyle={{ width: "100%", height: "100%" }}
          center={center}
          zoom={13}
          options={{ disableDefaultUI: true, zoomControl: true }}
        >
          <PolylineF
            path={[restPos, homePos]}
            options={{
              strokeColor: "#D40000",
              strokeOpacity: 0.75,
              strokeWeight: 3,
            }}
          />
          <MarkerF position={restPos} label="R" title={order.restaurantName} />
          <MarkerF position={homePos} label="H" title="Delivery Address" />
          {riderPos && <MarkerF position={riderPos} label="Rider" title="Rider" />}
        </GoogleMap>
      </div>
    );
  }

  return (
    <div
      className="relative h-60 w-full overflow-hidden rounded-2xl border border-border bg-[#EFECE6] p-4"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.04) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      <svg
        viewBox="0 0 400 180"
        className="h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M70 115 C140 50, 260 130, 330 65"
          fill="none"
          stroke="#D40000"
          strokeWidth="3.5"
          strokeDasharray="7 7"
          strokeLinecap="round"
        />
      </svg>

      {/* Restaurant Pin */}
      <div className="absolute left-6 sm:left-12 bottom-10 flex items-center gap-2 rounded-xl bg-surface px-3 py-2 shadow-md border border-border">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white">
          <Store className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[11px] font-bold text-text line-clamp-1">
            {order.restaurantName}
          </p>
          <p className="text-[10px] text-muted">Kitchen</p>
        </div>
      </div>

      {/* Home Pin */}
      <div className="absolute right-6 sm:right-12 top-8 flex items-center gap-2 rounded-xl bg-surface px-3 py-2 shadow-md border border-border">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-success text-white">
          <Home className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[11px] font-bold text-text">Your Address</p>
          <p className="text-[10px] text-muted line-clamp-1">
            {order.street || order.city || "Lahore"}
          </p>
        </div>
      </div>

      {riderPos && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange px-3 py-1 text-[11px] font-bold text-white shadow-md">
          {order.rider?.name || "Rider on the way"}
        </div>
      )}
    </div>
  );
}

export function TrackOrderPage({ orderNumber }) {
  const { user, token } = useAuthStore();
  const openAuthModal = useUIStore((s) => s.openAuthModal);
  const isLoggedIn = Boolean(user?.id && token);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [rejectedDismissed, setRejectedDismissed] = useState(false);
  const [reviewDismissed, setReviewDismissed] = useState(false);
  const [reviewManualOpen, setReviewManualOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const {
    data: order,
    isLoading,
    isError,
    refetch,
  } = useTrackOrder(orderNumber, {
    enabled: isLoggedIn && Boolean(orderNumber),
    refetchInterval: (query) => {
      const st = (query.state.data?.status || "").toLowerCase();
      return TERMINAL_STATUSES.has(st) ? false : 7000;
    },
  });

  const currentStatusLower = (order?.status || "").toLowerCase();
  const isTerminal = TERMINAL_STATUSES.has(currentStatusLower);

  const { data: liveStatusData } = useOrderStatus(order?.id, {
    enabled: isLoggedIn && Boolean(order?.id) && !isTerminal,
    refetchInterval: 7000,
  });

  const rawLower = (liveStatusData?.status || order?.rawStatus || order?.status || "pending").toLowerCase();
  const effectiveStatus = mapOrderStatus(rawLower);
  const effectiveLower = effectiveStatus.toLowerCase();
  const isPending = rawLower === "pending";
  const isAccepted = rawLower === "accepted";
  const isFailed = rawLower === "failed" || effectiveLower === "order failed";
  const isCancelledOrRejected =
    rawLower === "cancelled" ||
    rawLower === "canceled" ||
    rawLower === "rejected" ||
    effectiveLower === "cancelled";

  // Capture server_time offset once when order loads
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  useEffect(() => {
    if (order?.serverTimeMs) {
      Promise.resolve().then(() => {
        setServerOffsetMs(order.serverTimeMs - Date.now());
      });
    }
  }, [order?.serverTimeMs]);

  useEffect(() => {
    if (!isPending) return undefined;
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, [isPending]);

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-[var(--shadow-card)] space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pinkSoft text-primary">
            <LogIn className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-text">Login required</h1>
          <p className="text-sm text-muted">
            Sign in to track your live order status, chat with the restaurant, or
            cancel a pending order.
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

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-border/60" />
        <div className="h-32 w-full animate-pulse rounded-2xl bg-border/60" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 h-72 animate-pulse rounded-2xl bg-border/60" />
          <div className="lg:col-span-5 h-72 animate-pulse rounded-2xl bg-border/60" />
        </div>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorState
          title="Order not found"
          message={`We could not load tracking details for #${orderNumber}.`}
          onRetry={refetch}
        />
      </div>
    );
  }

  const timeoutMins = Number(order.orderAcceptTimeoutMinutes || 5);
  const deadlineMs = (order.createdAtMs || nowMs) + timeoutMins * 60 * 1000;
  const serverAdjustedNow = nowMs + serverOffsetMs;
  const remainingMs = deadlineMs - serverAdjustedNow;
  const countdownExpired = remainingMs <= 0;

  const cancelTitle =
    order.canceledByRole === "system"
      ? "Auto-cancelled"
      : order.canceledByRole === "customer"
        ? "Cancelled by you"
        : order.canceledByRole === "admin"
          ? "Cancelled by support"
          : isFailed
            ? "Order failed"
            : `Order ${effectiveStatus}`;

  const activeStepIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.toLowerCase() === effectiveLower)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/orders" className="hover:text-primary">
          Orders
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-text">#{order.orderNumber}</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">
            Track Your Order
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted">
            <span className="inline-flex items-center gap-1 font-semibold text-text">
              <ReceiptText className="h-3.5 w-3.5 text-primary" />
              Order #{order.orderNumber}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-primary" />
              ETA: <strong className="text-text">{order.eta}</strong>
            </span>
          </div>
        </div>

        <span
          className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
            isCancelledOrRejected
              ? "bg-error/15 text-error"
              : effectiveLower === "delivered"
                ? "bg-success/15 text-success"
                : "bg-pinkSoft text-primary"
          }`}
        >
          {effectiveStatus}
        </span>
      </div>

      {/* Red Cancel Banner with 5-minute Countdown (Only while Pending) */}
      {isPending && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-error/30 bg-error/10 p-4 text-error">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <div className="text-xs sm:text-sm">
              {countdownExpired ? (
                <p className="font-bold">
                  Auto-cancelled: restaurant did not accept in time
                </p>
              ) : (
                <>
                  <p className="font-bold">
                    Waiting for {order.restaurantName} to accept •{" "}
                    <span className="tabular-nums">
                      {formatCountdown(remainingMs)}
                    </span>
                  </p>
                  <p className="text-xs text-error/85">
                    You can cancel this order before the restaurant accepts it.
                  </p>
                </>
              )}
            </div>
          </div>

          {!countdownExpired && (
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className="shrink-0 rounded-xl bg-error px-4 py-2 text-xs font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
            >
              Cancel Order
            </button>
          )}
        </div>
      )}

      {/* Cancel / Reject / Failed Banner */}
      {(isCancelledOrRejected || isFailed) && (
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-error/30 bg-error/10 p-4 text-error">
          <div className="flex items-start gap-3">
            <XCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm space-y-0.5">
              <p className="font-bold">{cancelTitle}</p>
              <p>
                {liveStatusData?.cancel_note ||
                  order.cancelNote ||
                  liveStatusData?.cancel_reason ||
                  order.cancelReason ||
                  (isFailed
                    ? "This order could not be completed. Please contact FoodMate support."
                    : "Cancelled")}
              </p>
            </div>
          </div>
          {isFailed && (
            <Link
              href="/contact"
              className="shrink-0 rounded-xl bg-error px-3.5 py-2 text-xs font-bold text-white hover:opacity-90"
            >
              Contact Support
            </Link>
          )}
        </div>
      )}

      {/* Accepted Cancel Window (2 min) or Contact Support from Preparing onward */}
      {!isPending && !isCancelledOrRejected && !isFailed && !isTerminal && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-xs">
          {isAccepted ? (
            <>
              <span className="text-muted">
                Need to cancel? Accepted orders can only be cancelled within 2 minutes.
              </span>
              <button
                type="button"
                onClick={() => setCancelOpen(true)}
                className="shrink-0 rounded-xl border border-error/40 px-3.5 py-1.5 font-bold text-error hover:bg-error/10"
              >
                Cancel Order
              </button>
            </>
          ) : (
            <>
              <span className="text-muted">
                Your order is being prepared{order.statusSubLabel ? ` (${order.statusSubLabel})` : ""}.
              </span>
              <Link
                href="/contact"
                className="shrink-0 font-bold text-primary hover:underline"
              >
                Need help? Contact support
              </Link>
            </>
          )}
        </div>
      )}

      {/* 6-Step Progress Stepper */}
      {!isCancelledOrRejected && !isFailed && (
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] overflow-x-auto">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-6 min-w-[540px]">
            {STEPS.map((step, idx) => {
              const completed = idx < activeStepIdx || effectiveLower === "delivered";
              const current = idx === activeStepIdx && effectiveLower !== "delivered";
              return (
                <div key={step} className="flex flex-col items-center text-center gap-2">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all ${
                      completed
                        ? "bg-success text-white"
                        : current
                          ? "bg-primary text-white ring-4 ring-pinkSoft animate-pulse"
                          : "bg-bg text-muted border border-border"
                    }`}
                  >
                    {completed ? <Check className="h-4 w-4" /> : idx + 1}
                  </div>
                  <span
                    className={`text-[11px] font-semibold leading-tight ${
                      completed || current ? "text-text" : "text-muted"
                    }`}
                  >
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left: Map + Delivery Details */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)] space-y-3">
            <h2 className="text-sm font-bold text-text flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              Live Delivery Route
            </h2>
            <OrderRouteMap order={order} />
            <div className="rounded-xl bg-bg p-3 text-xs text-muted space-y-1">
              <p className="font-semibold text-text">Delivery Address</p>
              <p>
                {[order.houseNo, order.street, order.city]
                  .filter(Boolean)
                  .join(", ") || "Lahore, Pakistan"}
              </p>
              {order.specialInstructions && (
                <p className="italic">Note: {order.specialInstructions}</p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Restaurant Card + Order Items & Totals */}
        <div className="lg:col-span-5 space-y-5">
          {/* Rider Card (ONLY when rider !== null) */}
          {order.rider && (
            <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
                  Delivery Rider
                </p>
                <p className="text-sm font-bold text-text">{order.rider.name}</p>
              </div>
              {order.rider.phone && (
                <a
                  href={`tel:${order.rider.phone}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-pinkSoft px-3.5 py-2 text-xs font-bold text-primary hover:bg-primary hover:text-white transition-colors"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call Rider
                </a>
              )}
            </div>
          )}

          {/* Restaurant Card */}
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] space-y-4">
            <div className="flex items-center gap-3">
              {order.restaurantLogo && (
                <img
                  src={order.restaurantLogo}
                  alt={order.restaurantName}
                  className="h-12 w-12 rounded-xl object-cover border border-border"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-text truncate">
                  {order.restaurantName}
                </p>
                <p className="text-xs text-muted">Partner Kitchen</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-pinkSoft px-3 py-2.5 text-xs font-bold text-primary hover:bg-primary hover:text-white transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Chat with Restaurant
              </button>

              <a
                href={`tel:${order.restaurantPhone}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-bg px-3 py-2.5 text-xs font-bold text-text hover:border-primary/40 transition-colors"
              >
                <Phone className="h-4 w-4 text-primary" />
                Call Restaurant
              </a>
            </div>
          </div>

          {/* Order Items & Totals */}
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] space-y-4">
            <h2 className="text-sm font-bold text-text border-b border-border pb-2.5">
              Order Summary
            </h2>

            <div className="space-y-2.5">
              {(order.items || []).map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="flex items-start justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-text">
                      {item.quantity}x {item.name}
                    </p>
                    {item.variationName && (
                      <p className="text-[11px] text-muted">{item.variationName}</p>
                    )}
                  </div>
                  <span className="font-bold text-text shrink-0">
                    {formatCurrency(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-border pt-3 text-xs">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Delivery Fee</span>
                <span>
                  {order.deliveryFee === 0
                    ? "Free"
                    : formatCurrency(order.deliveryFee)}
                </span>
              </div>
              {order.taxAmount > 0 && (
                <div className="flex justify-between text-muted">
                  <span>Tax</span>
                  <span>{formatCurrency(order.taxAmount)}</span>
                </div>
              )}
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-success font-semibold">
                  <span>Discount</span>
                  <span>- {formatCurrency(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-text">
                <span>Total</span>
                <span className="text-primary">
                  {formatCurrency(order.finalAmount)}
                </span>
              </div>
              <div className="flex justify-between pt-1 text-xs">
                <span className="text-muted">Payment Method</span>
                <span className="font-bold text-text">Cash on Delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Modal, Rejected Modal, Review Modal & Chat Drawer */}
      <CancelOrderModal
        orderNumber={order.orderNumber}
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
      />

      <OrderRejectedModal
        open={
          !rejectedDismissed &&
          (rawLower === "rejected" ||
            (isCancelledOrRejected && order.canceledByRole === "vendor"))
        }
        onClose={() => setRejectedDismissed(true)}
        restaurantName={order.restaurantName}
        cancelReason={liveStatusData?.cancel_reason || order.cancelReason}
        cancelNote={liveStatusData?.cancel_note || order.cancelNote}
      />

      <RateReviewModal
        open={
          reviewManualOpen ||
          (!reviewDismissed && effectiveLower === "delivered")
        }
        onClose={() => {
          setReviewManualOpen(false);
          setReviewDismissed(true);
        }}
        onSkip={() => {
          setReviewManualOpen(false);
          setReviewDismissed(true);
        }}
        restaurantId={order.restaurantId}
        restaurantName={order.restaurantName}
        orderId={order.id}
      />

      <OrderChatDrawer
        customerId={user?.id}
        restaurantId={order.restaurantId}
        orderNumber={order.orderNumber}
        restaurantName={order.restaurantName}
        restaurantLogo={order.restaurantLogo}
        open={chatOpen}
        onClose={() => setChatOpen(false)}
      />
    </div>
  );
}
