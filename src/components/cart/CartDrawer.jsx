"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Minus, Plus, ShoppingCart, Store, Trash2 } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { formatCurrency, getImageUrl } from "@/utils/format";

export function CartDrawer() {
  const {
    items,
    restaurantId,
    restaurantName,
    pendingSwitchItem,
    confirmRestaurantSwitch,
    cancelRestaurantSwitch,
    updateQuantity,
    removeItem,
  } = useCartStore();
  const { cartDrawerOpen, closeCartDrawer } = useUIStore();

  const itemCount = items.reduce((sum, i) => sum + (i.quantity || 1), 0);
  const estimatedSubtotal = items.reduce(
    (sum, i) => sum + Number(i.unit_price || 0) * (i.quantity || 1),
    0
  );

  return (
    <>
      <Modal
        open={Boolean(pendingSwitchItem)}
        onClose={cancelRestaurantSwitch}
        title="Clear previous cart?"
        subtitle="FoodMate orders are placed per restaurant"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl bg-pinkSoft/50 p-3 text-xs text-text">
            <Store className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Your cart currently has items from{" "}
              <strong className="font-bold">{restaurantName}</strong>. Clear your
              previous cart to add{" "}
              <strong className="font-bold">{pendingSwitchItem?.name}</strong> from{" "}
              <strong className="font-bold">{pendingSwitchItem?.restaurant_name}</strong>?
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={cancelRestaurantSwitch}
              className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-text hover:bg-bg"
            >
              Keep Current Cart
            </button>
            <button
              type="button"
              onClick={confirmRestaurantSwitch}
              className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-hover"
            >
              Clear &amp; Add Item
            </button>
          </div>
        </div>
      </Modal>

      <Drawer
        open={cartDrawerOpen}
        onClose={closeCartDrawer}
        title={`Your Cart (${itemCount})`}
        subtitle={restaurantName ? `From ${restaurantName}` : "Estimated totals"}
        footer={
          items.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Estimated Subtotal</span>
                <span className="font-bold text-text">
                  {formatCurrency(estimatedSubtotal)}
                </span>
              </div>
              <p className="text-[11px] text-muted">
                Exact delivery fee, tax &amp; discounts are calculated by the server at
                checkout.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={closeCartDrawer}
                  className="rounded-xl border border-border bg-surface py-2.5 text-xs font-semibold text-text hover:bg-bg"
                >
                  Continue Shopping
                </button>
                <Link
                  href="/checkout"
                  onClick={closeCartDrawer}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 text-xs font-bold text-white hover:bg-primary-hover"
                >
                  Checkout
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : null
        }
      >
        {items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ShoppingCart}
              title="Your cart is empty"
              description="Browse nearby restaurants and add dishes to see your estimated order here."
              action={
                <Link
                  href="/"
                  onClick={closeCartDrawer}
                  className="inline-block rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white hover:bg-primary-hover"
                >
                  Explore Restaurants
                </Link>
              }
            />
          </div>
        ) : (
          <div className="divide-y divide-border px-5">
            {restaurantId && (
              <div className="py-2.5 flex items-center justify-between text-xs">
                <span className="text-muted">Restaurant</span>
                <span className="font-semibold text-text">{restaurantName}</span>
              </div>
            )}
            {items.map((item) => (
              <div key={item.cartKey} className="flex gap-3 py-3.5">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-bg">
                  <Image
                    src={getImageUrl(item.photo)}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-semibold text-text truncate">
                      {item.name}
                    </h4>
                    <button
                      type="button"
                      onClick={() => removeItem(item.cartKey)}
                      aria-label={`Remove ${item.name}`}
                      className="text-muted hover:text-error p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {item.variation_name && (
                    <p className="text-[11px] font-medium text-muted">
                      {item.variation_name}
                    </p>
                  )}
                  {item.addons?.length > 0 && (
                    <p className="text-[11px] text-muted truncate">
                      + {item.addons.map((a) => a.name).join(", ")}
                    </p>
                  )}
                  {item.removables?.length > 0 && (
                    <p className="text-[11px] text-muted truncate">
                      {item.removables.join(", ")}
                    </p>
                  )}
                  {item.note && (
                    <p className="text-[11px] italic text-muted truncate">
                      &ldquo;{item.note}&rdquo;
                    </p>
                  )}
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-sm font-bold text-text">
                      {formatCurrency(item.unit_price * item.quantity)}
                    </span>
                    <div className="inline-flex items-center rounded-lg border border-border bg-bg">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartKey, -1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 text-text hover:bg-surface rounded-l-lg"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartKey, 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 text-text hover:bg-surface rounded-r-lg"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Drawer>
    </>
  );
}
