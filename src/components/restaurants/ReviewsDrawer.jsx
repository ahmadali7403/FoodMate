"use client";

import { MessageSquare, Star } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { StarRating } from "@/components/ui/StarRating";
import { useRestaurantReviews } from "@/lib/hooks/useDiscovery";
import { formatRating } from "@/utils/format";

export function ReviewsDrawer({ restaurant, open, onClose }) {
  const { data, isLoading, isError, refetch } = useRestaurantReviews(
    restaurant?.id,
    open && Boolean(restaurant?.id)
  );

  const reviews = data?.reviews || [];
  const ratingText = formatRating(restaurant?.rating);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={`Reviews • ${restaurant?.name || "Restaurant"}`}
    >
      <div className="space-y-4">
        {/* Summary Card */}
        <div className="flex items-center justify-between rounded-2xl border border-border bg-bg p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange/15 text-orange">
              <Star className="h-6 w-6 fill-orange text-orange" />
            </div>
            <div>
              <p className="text-xl font-bold text-text">
                {ratingText || "New"} <span className="text-xs font-normal text-muted">/ 5.0</span>
              </p>
              <p className="text-xs text-muted">
                {restaurant?.reviewCount || reviews.length} customer reviews
              </p>
            </div>
          </div>
        </div>

        {/* Reviews List */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-bg" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            title="Could not load reviews"
            message="Please try again."
            onRetry={refetch}
          />
        ) : reviews.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No reviews yet"
            description="Be the first customer to review this kitchen after your order."
          />
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-border bg-surface p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-text">
                    {rev.customerName}
                  </span>
                  <StarRating rating={rev.rating} showValue />
                </div>
                {rev.comment && (
                  <p className="text-xs text-muted leading-relaxed">{rev.comment}</p>
                )}
                {rev.createdAt && (
                  <p className="text-[11px] text-muted/70">{rev.createdAt}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Drawer>
  );
}
