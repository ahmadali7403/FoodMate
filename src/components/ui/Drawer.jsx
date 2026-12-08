"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  widthClass = "max-w-md",
  headerContent = null,
}) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`relative z-10 flex h-dvh w-full ${widthClass} flex-col bg-surface shadow-2xl animate-drawer-slide`}
        role="dialog"
        aria-modal="true"
        aria-label={title || "Drawer"}
      >
        {headerContent ? (
          headerContent
        ) : (
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
            <div>
              {title && <h2 className="text-base font-bold text-text">{title}</h2>}
              {subtitle && <p className="text-[11px] text-muted">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="rounded-lg p-1.5 text-muted hover:bg-bg hover:text-text transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto">{children}</div>

        {footer && (
          <div className="border-t border-border bg-bg p-5">{footer}</div>
        )}
      </aside>
    </div>
  );
}
