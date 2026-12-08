"use client";

import { Check, Copy, Sparkles } from "lucide-react";
import { useState } from "react";
import { useUIStore } from "@/store/useUIStore";

export function WelcomeOfferBanner({ onOrderNow }) {
  const addToast = useUIStore((s) => s.addToast);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("WELCOME30");
      setCopied(true);
      addToast("Promo code WELCOME30 copied!", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      addToast("Use code WELCOME30 at checkout.", "info");
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-[#B80000] to-[#8C0000] p-6 sm:p-8 lg:p-10 text-white shadow-lg">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl"
        />

        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5 text-warning" />
              <span>New Customer Welcome Offer</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              30% off your first 3 orders
            </h2>
            <p className="text-sm text-white/85 leading-relaxed">
              Sign up and enjoy 30% automatic welcome savings on your first 3 orders,
              or apply code{" "}
              <span className="font-bold tracking-wide text-warning">WELCOME30</span>{" "}
              at checkout.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-xl border border-dashed border-white/50 bg-white/10 px-4 py-2.5 text-sm font-bold tracking-wider text-white hover:bg-white/20 transition-colors"
            >
              <span>WELCOME30</span>
              {copied ? (
                <Check className="h-4 w-4 text-warning" />
              ) : (
                <Copy className="h-4 w-4 text-white/80" />
              )}
            </button>

            {onOrderNow && (
              <button
                type="button"
                onClick={onOrderNow}
                className="rounded-xl bg-surface px-5 py-2.5 text-sm font-bold text-primary shadow-sm hover:bg-pinkSoft transition-colors"
              >
                Find Food Now
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
