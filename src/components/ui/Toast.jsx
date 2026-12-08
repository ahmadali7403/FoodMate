"use client";

import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";

export function ToastContainer() {
  const { toasts, removeToast } = useUIStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-16 sm:bottom-5 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] sm:w-80 pointer-events-none"
    >
      {toasts.map((toast) => {
        const icon =
          toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
          ) : toast.type === "error" ? (
            <AlertCircle className="h-4 w-4 text-error shrink-0" />
          ) : toast.type === "warning" ? (
            <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
          ) : (
            <Info className="h-4 w-4 text-primary shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center justify-between gap-2.5 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs font-medium text-text shadow-lg animate-fade-up"
          >
            <div className="flex items-center gap-2 min-w-0">
              {icon}
              <span className="truncate">{toast.message}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    toast.action.onClick?.();
                    removeToast(toast.id);
                  }}
                  className="rounded-lg bg-pinkSoft px-2 py-0.5 text-[11px] font-bold text-primary hover:bg-primary hover:text-white transition-colors"
                >
                  {toast.action.label}
                </button>
              )}
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss notification"
                className="rounded p-0.5 text-muted hover:text-text"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
