"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = "max-w-lg",
  alignTop = false,
  bottomSheetOnMobile = false,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    const prevFocused = document.activeElement;
    document.body.style.overflow = "hidden";

    const focusFirst = setTimeout(() => {
      const nodes = dialogRef.current?.querySelectorAll(FOCUSABLE_SELECTOR);
      if (nodes && nodes.length > 0) {
        nodes[0].focus();
      }
    }, 20);

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose?.();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const nodes = Array.from(
          dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        );
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(focusFirst);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (prevFocused && typeof prevFocused.focus === "function") {
        prevFocused.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-center overflow-y-auto bg-black/50 backdrop-blur-[2px] ${
        bottomSheetOnMobile
          ? "items-end sm:items-center p-0 sm:p-6"
          : alignTop
            ? "items-start p-3 pt-6 sm:p-6 sm:pt-14"
            : "items-center p-3 sm:p-6"
      }`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "modal-title" : undefined}
    >
      <div
        ref={dialogRef}
        className={`flex w-full flex-col ${maxWidth} overflow-hidden border border-border bg-surface shadow-2xl animate-modal-drop ${
          bottomSheetOnMobile
            ? "max-h-[92dvh] rounded-t-2xl sm:max-h-[86dvh] sm:rounded-2xl"
            : "max-h-[calc(100dvh-1.5rem)] sm:max-h-[86dvh] rounded-2xl"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || onClose) && (
          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-border/60 px-5 py-4">
            <div className="min-w-0">
              {title && (
                <h2 id="modal-title" className="text-base sm:text-lg font-bold text-text">
                  {title}
                </h2>
              )}
              {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="shrink-0 rounded-lg p-1.5 text-muted hover:bg-bg hover:text-text transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
