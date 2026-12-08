"use client";

import { Download, Printer } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { formatCurrency } from "@/utils/format";

export function OrderReceiptModal({ order, open, onClose }) {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const fullAddress =
    [order.houseNo, order.street, order.city].filter(Boolean).join(", ") ||
    "Lahore, Pakistan";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Order Receipt"
      subtitle={`Order #${order.orderNumber}`}
      maxWidth="max-w-lg"
    >
      <div className="print-receipt-area space-y-4">
        {/* Restaurant & Meta Header */}
        <div className="rounded-2xl border border-border bg-bg p-4 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-text">
              {order.restaurantName}
            </h3>
            <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-bold text-text border border-border">
              {order.status}
            </span>
          </div>
          <p className="text-xs text-muted">
            Order #{order.orderNumber} •{" "}
            {order.createdAt
              ? new Date(order.createdAt).toLocaleString()
              : "Recent order"}
          </p>
          <p className="text-xs text-muted">
            <strong className="text-text">Delivery Address:</strong> {fullAddress}
          </p>
          <p className="text-xs text-muted">
            <strong className="text-text">Payment:</strong> Cash on Delivery
          </p>
        </div>

        {/* Itemized Lines */}
        <div className="rounded-2xl border border-border bg-surface p-4 space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">
            Items
          </p>
          <div className="divide-y divide-border/60">
            {(order.items || []).map((it, idx) => (
              <div
                key={it.id || idx}
                className="flex items-start justify-between gap-2 py-2 text-xs"
              >
                <div>
                  <p className="font-semibold text-text">
                    {it.quantity}x {it.name}
                  </p>
                  {it.variationName && (
                    <p className="text-[11px] text-muted">{it.variationName}</p>
                  )}
                </div>
                <span className="font-bold text-text shrink-0">
                  {formatCurrency(it.lineTotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 border-t border-border pt-3 text-xs">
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
              <div className="flex justify-between font-semibold text-success">
                <span>Discount</span>
                <span>- {formatCurrency(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-text">
              <span>Total (Cash on Delivery)</span>
              <span className="text-primary">
                {formatCurrency(order.finalAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="print-hidden flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-text hover:bg-bg transition-colors"
          >
            <Download className="h-3.5 w-3.5 text-primary" />
            Download PDF
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-hover transition-colors"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>
        </div>
      </div>
    </Modal>
  );
}
