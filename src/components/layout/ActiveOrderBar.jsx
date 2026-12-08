"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Clock } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useCustomerOrders } from "@/lib/hooks/useOrders";

const TERMINAL_STATUSES = new Set([
  "delivered",
  "completed",
  "cancelled",
  "canceled",
  "rejected",
]);

export function ActiveOrderBar() {
  const pathname = usePathname();
  const { user, token } = useAuthStore();

  const { data: orders } = useCustomerOrders(user?.id, {
    enabled: Boolean(user?.id && token),
    refetchInterval: 10000,
  });

  if (!user || !token || !orders || orders.length === 0) return null;

  const activeOrder = orders.find(
    (o) => !TERMINAL_STATUSES.has((o.status || "").toLowerCase())
  );

  if (!activeOrder) return null;
  const orderNumber = activeOrder.orderNumber || activeOrder.order_number;
  if (pathname?.startsWith(`/orders/${orderNumber}`)) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 z-30 sm:w-96">
      <Link
        href={`/orders/${encodeURIComponent(orderNumber)}`}
        className="flex items-center justify-between gap-3 rounded-2xl border border-primary/40 bg-text px-4 py-3 text-white shadow-2xl hover:bg-black transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
            <Clock className="h-4 w-4 animate-pulse" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] text-zinc-300 truncate">
              Active Order &bull; {activeOrder.order_number}
            </p>
            <p className="text-xs font-bold capitalize truncate">
              {activeOrder.status}
              {activeOrder.restaurant_name ? ` — ${activeOrder.restaurant_name}` : ""}
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-bold text-white">
          Track
          <ArrowRight className="h-3 w-3" />
        </span>
      </Link>
    </div>
  );
}
