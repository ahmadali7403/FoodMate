"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useCancelOrder } from "@/lib/hooks/useOrders";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";

const CANCEL_REASONS = [
  { code: "change_of_mind", label: "Change of mind" },
  { code: "delivery_too_long", label: "Delivery time too long" },
  { code: "wrong_order", label: "Placed wrong order" },
  { code: "better_offer", label: "Found a better offer" },
  { code: "other", label: "Other" },
];

export function CancelOrderModal({ orderNumber, open, onClose }) {
  const user = useAuthStore((s) => s.user);
  const addToast = useUIStore((s) => s.addToast);
  const cancelMutation = useCancelOrder();

  const [reasonCode, setReasonCode] = useState("");
  const [note, setNote] = useState("");

  const handleConfirm = async (e) => {
    e.preventDefault();
    try {
      await cancelMutation.mutateAsync({
        order_number: orderNumber,
        actor_role: "customer",
        actor_id: user?.id,
        reason_code: reasonCode || undefined,
        note: note.trim() || undefined,
      });
      addToast(`Order #${orderNumber} cancelled successfully.`, "success");
      onClose();
    } catch (err) {
      addToast(err?.message || "Could not cancel order.", "error");
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Cancel Order"
      subtitle={`Order #${orderNumber}`}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleConfirm} className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-xl bg-error/10 p-3 text-xs text-error">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            Orders can only be cancelled while status is Pending.
          </span>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-text">Reason for cancellation (optional)</p>
          {CANCEL_REASONS.map((r) => (
            <label
              key={r.code}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs cursor-pointer transition-colors ${
                reasonCode === r.code
                  ? "border-primary bg-pinkSoft/40 font-semibold text-text"
                  : "border-border bg-surface text-text hover:border-primary/40"
              }`}
            >
              <input
                type="radio"
                name="cancelReason"
                checked={reasonCode === r.code}
                onChange={() => setReasonCode(r.code)}
                className="accent-primary"
              />
              <span>{r.label}</span>
            </label>
          ))}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-text">
            Additional note (optional)
          </label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add details..."
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={cancelMutation.isPending}
            className="rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-text hover:bg-bg disabled:opacity-50"
          >
            Keep Order
          </button>
          <button
            type="submit"
            disabled={cancelMutation.isPending}
            className="rounded-xl bg-error px-4 py-2 text-xs font-bold text-white hover:opacity-90 disabled:opacity-60"
          >
            {cancelMutation.isPending ? "Cancelling..." : "Confirm Cancel"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
