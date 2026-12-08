"use client";

import { useState } from "react";
import { Check, Copy, Tag } from "lucide-react";
import { useVouchers } from "@/lib/hooks/useOrders";
import { useUIStore } from "@/store/useUIStore";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { formatCurrency } from "@/utils/format";

export function VouchersPage() {
  const addToast = useUIStore((s) => s.addToast);
  const { data: vouchers, isLoading, isError, refetch } = useVouchers();
  const [copiedCode, setCopiedCode] = useState(null);

  const handleCopy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      addToast(`Voucher code ${code} copied!`, "success");
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      addToast(`Use code ${code} at checkout.`, "info");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-3">
          <AccountSidebar />
        </div>

        <div className="lg:col-span-9 space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-text">
              Available Vouchers
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1">
              Copy a voucher code and apply it at checkout to save on your order.
            </p>
          </div>

          {isLoading ? (
            <CardGridSkeleton count={4} />
          ) : isError ? (
            <ErrorState
              title="Could not load vouchers"
              message="Please try again."
              onRetry={refetch}
            />
          ) : !vouchers || vouchers.length === 0 ? (
            <EmptyState
              icon={Tag}
              title="No active vouchers right now"
              description="Check back soon for new FoodMate promo codes and seasonal deals."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {vouchers.map((v) => {
                const isCopied = copiedCode === v.code;
                return (
                  <div
                    key={v.id || v.code}
                    className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] space-y-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-pinkSoft px-3 py-1 text-xs font-bold text-primary">
                          <Tag className="h-3.5 w-3.5" />
                          {v.title}
                        </span>
                        {v.minOrder > 0 && (
                          <span className="text-[11px] font-medium text-muted">
                            Min. order {formatCurrency(v.minOrder)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-text pt-1">{v.description}</p>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-primary/40 bg-bg px-3.5 py-2.5">
                      <span className="text-sm font-bold tracking-wider text-primary">
                        {v.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(v.code)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white hover:bg-primary-hover transition-colors"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy Code
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
