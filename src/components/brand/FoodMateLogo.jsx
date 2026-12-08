"use client";

import Link from "next/link";
import { useLocationStore } from "@/store/useLocationStore";

export function FoodMateLogo({ className = "", light = false, asLink = true }) {
  const clearLocation = useLocationStore((s) => s.clearLocation);

  const content = (
    <>
      <img
        src="/images/foodmate-logo.jpg"
        alt="FoodMate logo"
        className="h-9 w-9 shrink-0 rounded-xl object-cover border border-border/60 shadow-sm"
      />
      <span
        className={`font-display text-xl font-bold tracking-tight ${
          light ? "text-white" : "text-text"
        }`}
      >
        Food<span className="text-primary">Mate</span>
      </span>
    </>
  );

  if (!asLink) {
    return (
      <div className={`inline-flex items-center gap-2 ${className}`}>
        {content}
      </div>
    );
  }

  return (
    <Link
      href="/"
      onClick={() => clearLocation()}
      className={`inline-flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg ${className}`}
      aria-label="FoodMate Home"
    >
      {content}
    </Link>
  );
}
