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
        const isSuccess = toast.type === "success";
        const isDeleteOrError = toast.type === "error" || toast.type === "delete";
        const containerCls = isSuccess
          ? "border-success bg-success text-white"
          : isDeleteOrError
            ? "border-error bg-error text-white"
            : "border-border bg-surface text-text";

        const icon = isSuccess ? (
          <CheckCircle2 className="h-4 w-4 text-white shrink-0" />
        ) : isDeleteOrError ? (
          <AlertCircle className="h-4 w-4 text-white shrink-0" />
        ) : toast.type === "warning" ? (
          <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
        ) : (
          <Info className="h-4 w-4 text-primary shrink-0" />
        );

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium shadow-lg animate-fade-up ${containerCls}`}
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
                  className="rounded-lg bg-white/20 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-white/30 transition-colors"
                >
                  {toast.action.label}
                </button>
              )}
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss notification"
                className={`rounded p-0.5 ${
                  isSuccess || isDeleteOrError
                    ? "text-white/80 hover:text-white"
                    : "text-muted hover:text-text"
                }`}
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
