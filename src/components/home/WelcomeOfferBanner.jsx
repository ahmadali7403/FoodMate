"use client";

import { Check, Copy, Sparkles } from "lucide-react";
import { useState } from "react";
import { useUIStore } from "@/store/useUIStore";
import { useHomeImages } from "@/lib/hooks/useDiscovery";
import { DEFAULT_HOME_IMAGES } from "@/lib/api/mappers";

export function WelcomeOfferBanner({ onOrderNow }) {
  const addToast = useUIStore((s) => s.addToast);
  const { data: homeImages = DEFAULT_HOME_IMAGES } = useHomeImages();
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
      <div className="group relative overflow-hidden rounded-2xl bg-[#141820] p-6 sm:p-8 lg:p-10 text-white shadow-lg">
        {/* Promotional Banner Background */}
        <img
          src={homeImages.welcomeBanner}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#12161F]/92 via-[#12161F]/55 to-black/20 md:to-transparent"
        />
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
              className="inline-flex items-center gap-2 rounded-xl border border-dashed border-amber-300/60 bg-black/50 backdrop-blur-sm px-4 py-2.5 text-sm font-bold tracking-wider text-white hover:bg-black/70 transition-colors shadow-sm"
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
                className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-sm hover:bg-amber-300 transition-colors"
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
