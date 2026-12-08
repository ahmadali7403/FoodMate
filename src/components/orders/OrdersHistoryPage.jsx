"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import {
  FileText,
  LogIn,
  MapPin,
  ReceiptText,
  RotateCcw,
  Star,
} from "lucide-react";
import { useCustomerOrders } from "@/lib/hooks/useOrders";
import { getRestaurantMenu } from "@/lib/api/menu";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { OrderReceiptModal } from "@/components/orders/OrderReceiptModal";
import { RateReviewModal } from "@/components/orders/RateReviewModal";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { formatCurrency } from "@/utils/format";

const TABS = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
];

const ACTIVE_STATUSES = new Set([
  "pending",
  "accepted",
  "preparing",
  "ready for pickup",
  "out for delivery",
]);

const CANCELLED_STATUSES = new Set(["cancelled", "canceled", "rejected"]);

function getStatusBadge(status) {
  const lower = (status || "").toLowerCase();
  if (lower === "out for delivery") {
    return { label: "On its way", cls: "bg-orange/15 text-[#B86E00]" };
  }
  if (ACTIVE_STATUSES.has(lower)) {
    return { label: status, cls: "bg-pinkSoft text-primary" };
  }
  if (lower === "delivered" || lower === "completed") {
    return { label: "Delivered", cls: "bg-success/15 text-success" };
  }
  if (CANCELLED_STATUSES.has(lower)) {
    return { label: status, cls: "bg-error/15 text-error" };
  }
  return { label: status || "Pending", cls: "bg-bg text-text" };
}

export function OrdersHistoryPage() {
  const queryClient = useQueryClient();
  const { user, token } = useAuthStore();
  const addItem = useCartStore((s) => s.addItem);
  const { openAuthModal, openCartDrawer, addToast } = useUIStore();

  const isLoggedIn = Boolean(user?.id && token);

  const [activeTab, setActiveTab] = useState("all");
  const [receiptOrder, setReceiptOrder] = useState(null);
  const [rateOrder, setRateOrder] = useState(null);
  const [reorderingId, setReorderingId] = useState(null);

  const {
    data: orders,
    isLoading,
    isError,
    refetch,
  } = useCustomerOrders(user?.id, {
    enabled: isLoggedIn,
  });

  const filteredOrders = useMemo(() => {
    const list = orders || [];
    if (activeTab === "all") return list;
    return list.filter((o) => {
      const lower = (o.status || "").toLowerCase();
      if (activeTab === "active") return ACTIVE_STATUSES.has(lower);
      if (activeTab === "delivered") {
        return lower === "delivered" || lower === "completed";
      }
      if (activeTab === "cancelled") return CANCELLED_STATUSES.has(lower);
      return true;
    });
  }, [orders, activeTab]);

  const handleReorder = async (order) => {
    setReorderingId(order.id);
    try {
      const categories = await queryClient.fetchQuery({
        queryKey: ["menu", order.restaurantId],
        queryFn: () => getRestaurantMenu(order.restaurantId),
      });
      const menuItems = (categories || []).flatMap((cat) => cat.items || []);

      let addedCount = 0;
      let skippedCount = 0;

      for (const ordItem of order.items || []) {
        const match = menuItems.find((m) => m.id === ordItem.itemId);
        if (!match || String(match.status).toLowerCase() === "unavailable") {
          skippedCount += 1;
          continue;
        }
        const matchedVariation = ordItem.variationName
          ? (match.variations || []).find(
              (v) => String(v.name).toLowerCase() === String(ordItem.variationName).toLowerCase()
            )
          : null;
        const groupOpts = (match.optionGroups || []).flatMap((g) => g.options || []);
        const matchedAddons = (ordItem.addons || [])
          .map((a) => {
            const name = typeof a === "string" ? a : a?.name;
            if (!name) return null;
            return (
              (match.addons || []).find((m) => m.name === name) ||
              groupOpts.find((go) => go.name === name) ||
              null
            );
          })
          .filter(Boolean);

        const unitPrice =
          (matchedVariation ? Number(matchedVariation.price) : Number(match.price)) +
          matchedAddons.reduce((s, ad) => s + Number(ad.price || 0), 0);

        addItem({
          item_id: match.id,
          variation_id: matchedVariation?.id ?? null,
          variation_name: matchedVariation?.name ?? ordItem.variationName ?? null,
          quantity: ordItem.quantity || 1,
          addons: matchedAddons,
          removables: ordItem.removables || [],
          note: "",
          name: match.name,
          photo: match.photo,
          unit_price: unitPrice,
          restaurant_id: order.restaurantId,
          restaurant_name: order.restaurantName,
        });
        addedCount += 1;
      }

      if (skippedCount > 0 && addedCount > 0) {
        addToast(
          `Added ${addedCount} item(s). ${skippedCount} unavailable item(s) skipped.`,
          "info"
        );
      } else if (skippedCount > 0 && addedCount === 0) {
        addToast("None of the items from this order are currently available.", "error");
      } else if (addedCount > 0) {
        addToast(`Added ${addedCount} item(s) from ${order.restaurantName} to cart.`, "success");
        openCartDrawer();
      }
    } catch {
      addToast("Could not fetch current menu for reorder.", "error");
    } finally {
      setReorderingId(null);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-[var(--shadow-card)] space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pinkSoft text-primary">
            <LogIn className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-text">Login to view your orders</h1>
          <p className="text-sm text-muted">
            Sign in to view past orders, track active deliveries, download
            receipts, and reorder your favorites.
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-3">
          <AccountSidebar />
        </div>

        <div className="lg:col-span-9 space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-text">My Orders</h1>
            <p className="text-xs sm:text-sm text-muted mt-1">
              Track active deliveries, view receipts, or reorder your favorite meals.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  activeTab === tab.id
                    ? "bg-primary text-white shadow-sm"
                    : "bg-surface text-text border border-border hover:border-primary/40"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Orders List */}
          {isLoading ? (
            <CardGridSkeleton count={4} />
          ) : isError ? (
            <ErrorState
              title="Could not load your orders"
              message="Please try again."
              onRetry={refetch}
            />
          ) : filteredOrders.length === 0 ? (
            <EmptyState
              icon={ReceiptText}
              title="No orders found"
              description={
                activeTab === "all"
                  ? "You haven't placed an order yet. Explore nearby restaurants to order!"
                  : `You have no ${activeTab} orders.`
              }
            />
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const badge = getStatusBadge(order.status);
                const lower = (order.status || "").toLowerCase();
                const isActive = ACTIVE_STATUSES.has(lower);
                const isDelivered = lower === "delivered" || lower === "completed";
                const itemsSummary = (order.items || [])
                  .map((i) => `${i.quantity}x ${i.name}`)
                  .join(", ");

                return (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] space-y-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-start gap-3">
                        {order.restaurantLogo && (
                          <img
                            src={order.restaurantLogo}
                            alt={order.restaurantName}
                            className="h-12 w-12 shrink-0 rounded-xl object-cover border border-border"
                          />
                        )}
                        <div className="space-y-0.5">
                          <h2 className="text-base font-bold text-text">
                            {order.restaurantName}
                          </h2>
                          <p className="text-xs text-muted">
                            Order #{order.orderNumber} •{" "}
                            {order.createdAt
                              ? new Date(order.createdAt).toLocaleDateString([], {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })
                              : "Recent"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-start sm:self-auto">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span className="text-base font-bold text-primary">
                          {formatCurrency(order.finalAmount)}
                        </span>
                      </div>
                    </div>

                    {itemsSummary && (
                      <p className="text-xs text-muted line-clamp-2 bg-bg rounded-xl px-3 py-2">
                        {itemsSummary}
                      </p>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                      {isActive && (
                        <Link
                          href={`/orders/${encodeURIComponent(order.orderNumber)}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white hover:bg-primary-hover transition-colors"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                          Track Order
                        </Link>
                      )}

                      <Link
                        href={`/orders/${encodeURIComponent(order.orderNumber)}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg px-3.5 py-2 text-xs font-semibold text-text hover:border-primary/40 transition-colors"
                      >
                        <ReceiptText className="h-3.5 w-3.5 text-muted" />
                        Order Details
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleReorder(order)}
                        disabled={reorderingId === order.id}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg px-3.5 py-2 text-xs font-semibold text-text hover:border-primary/40 hover:text-primary disabled:opacity-50 transition-colors"
                      >
                        <RotateCcw className="h-3.5 w-3.5 text-primary" />
                        {reorderingId === order.id ? "Adding..." : "Reorder"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setReceiptOrder(order)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg px-3.5 py-2 text-xs font-semibold text-text hover:border-primary/40 transition-colors"
                      >
                        <FileText className="h-3.5 w-3.5 text-muted" />
                        Receipt
                      </button>

                      {isDelivered && (
                        <button
                          type="button"
                          onClick={() => setRateOrder(order)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-orange/15 px-3.5 py-2 text-xs font-bold text-[#B86E00] hover:bg-orange/25 transition-colors"
                        >
                          <Star className="h-3.5 w-3.5 fill-orange text-orange" />
                          Rate
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Receipt Modal */}
      <OrderReceiptModal
        order={receiptOrder}
        open={Boolean(receiptOrder)}
        onClose={() => setReceiptOrder(null)}
      />

      {/* Rate & Review Modal */}
      {rateOrder && (
        <RateReviewModal
          open={Boolean(rateOrder)}
          onClose={() => setRateOrder(null)}
          onSkip={() => setRateOrder(null)}
          restaurantId={rateOrder.restaurantId}
          restaurantName={rateOrder.restaurantName}
          orderId={rateOrder.id}
        />
      )}
    </div>
  );
}
