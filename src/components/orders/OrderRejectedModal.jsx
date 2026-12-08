"use client";

import Link from "next/link";
import { Home, Search, XCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";

export function OrderRejectedModal({
  open,
  onClose,
  restaurantName,
  cancelReason,
  cancelNote,
}) {
  const displayReason =
    cancelNote || cancelReason || "The restaurant could not accept this order.";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Order Could Not Be Accepted"
      subtitle={restaurantName ? `From ${restaurantName}` : undefined}
      maxWidth="max-w-md"
    >
      <div className="space-y-5 text-center py-2">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-error/15 text-error">
          <XCircle className="h-7 w-7" />
        </div>

        <div className="space-y-1.5">
          <p className="text-sm font-bold text-text">
            We&apos;re sorry — your order was rejected
          </p>
          <div className="rounded-xl border border-error/25 bg-error/10 px-3.5 py-2.5 text-xs font-medium text-error">
            {displayReason}
          </div>
          <p className="text-xs text-muted pt-1">
            Since this was a Cash on Delivery order, no amount was charged.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <Link
            href="/search"
            onClick={onClose}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white hover:bg-primary-hover transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            Browse other restaurants
          </Link>
          <Link
            href="/"
            onClick={onClose}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-bold text-text hover:bg-bg transition-colors"
          >
            <Home className="h-3.5 w-3.5" />
            Go to Homepage
          </Link>
        </div>
      </div>
    </Modal>
  );
}
