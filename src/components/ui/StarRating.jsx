"use client";

import { Star } from "lucide-react";

export function StarRating({
  rating = 0,
  max = 5,
  interactive = false,
  onChange,
  size = "sm",
  showValue = false,
}) {
  const num = Number(rating) || 0;
  const iconClass = size === "lg" ? "h-5 w-5" : size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";

  if (!interactive) {
    return (
      <span className="inline-flex items-center gap-1">
        <Star className={`${iconClass} fill-orange text-orange`} />
        {showValue && (
          <span className="text-xs font-bold text-text">{num.toFixed(1)}</span>
        )}
      </span>
    );
  }

  return (
    <div className="inline-flex items-center gap-1" role="radiogroup" aria-label="Rating">
      {Array.from({ length: max }).map((_, idx) => {
        const value = idx + 1;
        const filled = value <= num;
        return (
          <button
            key={value}
            type="button"
            onClick={() => onChange?.(value)}
            aria-label={`Rate ${value} out of ${max}`}
            className="p-0.5 transition-transform hover:scale-110"
          >
            <Star
              className={`${iconClass} ${
                filled ? "fill-orange text-orange" : "text-border"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
