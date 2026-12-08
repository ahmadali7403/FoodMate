"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Bug, ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import { readMockDb, resetMockDb, writeMockDb } from "@/mocks/db";
import { useUIStore } from "@/store/useUIStore";

const ORDER_STATUSES = [
  "Pending",
  "Accepted",
  "Preparing",
  "Ready for Pickup",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export function MockControls() {
  const queryClient = useQueryClient();
  const addToast = useUIStore((s) => s.addToast);
  const [open, setOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("Restaurant closed early");
  const [, setVersion] = useState(0);

  if (process.env.NEXT_PUBLIC_USE_MOCK !== "true") {
    return null;
  }

  const db = readMockDb();
  const controls = db.controls || {};
  const latestOrder = db.orders?.[0] || null;

  const refresh = () => {
    setVersion((v) => v + 1);
    queryClient.invalidateQueries();
  };

  const toggleControl = (key) => {
    const next = readMockDb();
    next.controls = {
      ...next.controls,
      [key]: !next.controls?.[key],
    };
    writeMockDb(next);
    refresh();
  };

  const forceOrderStatus = (status) => {
    const next = readMockDb();
    if (!next.orders?.length) {
      addToast("No mock orders found.", "error");
      return;
    }
    next.orders[0] = {
      ...next.orders[0],
      status,
      updated_at: new Date().toISOString(),
    };
    writeMockDb(next);
    refresh();
    addToast(`Order #${next.orders[0].order_number} forced to ${status}`, "success");
  };

  const forceRejectOrder = () => {
    const next = readMockDb();
    if (!next.orders?.length) {
      addToast("No mock orders found.", "error");
      return;
    }
    next.orders[0] = {
      ...next.orders[0],
      status: "Cancelled",
      cancel_reason: "restaurant_rejected",
      cancel_note: rejectReason || "Rejected by restaurant",
      updated_at: new Date().toISOString(),
    };
    writeMockDb(next);
    refresh();
    addToast(`Order #${next.orders[0].order_number} rejected`, "info");
  };

  const handleReset = () => {
    resetMockDb();
    refresh();
    addToast("Mock database reset to defaults", "success");
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-xs">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full border border-border bg-text px-3.5 py-2 text-xs font-medium text-white shadow-lg hover:bg-black transition-colors"
        >
          <Bug className="h-3.5 w-3.5 text-orange" />
          <span>Mock Controls</span>
          <ChevronUp className="h-3.5 w-3.5" />
        </button>
      ) : (
        <div className="w-72 rounded-2xl border border-border bg-surface p-3.5 shadow-2xl text-xs">
          <div className="flex items-center justify-between border-b border-border pb-2 mb-2.5">
            <div className="flex items-center gap-1.5 font-semibold text-text">
              <Bug className="h-4 w-4 text-primary" />
              <span>Mock API Controls</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-muted hover:bg-bg hover:text-text"
              aria-label="Collapse mock controls"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-2 mb-3">
            {[
              { key: "autoAdvance", label: "Auto-advance orders (~20s)" },
              { key: "emptyArea", label: "Empty-area mode (0 results)" },
              { key: "simulateError", label: "Simulate network error" },
              { key: "slowNetwork", label: "Slow network (+1.5s)" },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="text-text">{item.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(controls[item.key])}
                  onChange={() => toggleControl(item.key)}
                  className="h-3.5 w-3.5 accent-primary"
                />
              </label>
            ))}
          </div>

          {latestOrder && (
            <div className="border-t border-border pt-2.5 mb-2.5 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-muted">
                <span>Latest Order:</span>
                <span className="font-semibold text-text">
                  #{latestOrder.order_number} ({latestOrder.status})
                </span>
              </div>
              <select
                value={latestOrder.status}
                onChange={(e) => forceOrderStatus(e.target.value)}
                className="w-full rounded-lg border border-border bg-bg px-2 py-1.5 text-xs text-text"
              >
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    Force: {st}
                  </option>
                ))}
              </select>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Reject reason"
                  className="flex-1 min-w-0 rounded-lg border border-border bg-bg px-2 py-1 text-xs text-text"
                />
                <button
                  type="button"
                  onClick={forceRejectOrder}
                  className="shrink-0 rounded-lg bg-error px-2.5 py-1 font-medium text-white hover:opacity-90"
                >
                  Reject
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-bg py-1.5 font-medium text-text hover:bg-pinkSoft/40 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Mock DB
          </button>
        </div>
      )}
    </div>
  );
}
