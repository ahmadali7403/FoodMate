"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useAddRestaurantReview } from "@/lib/hooks/useDiscovery";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";

const QUICK_TAGS = [
  "Fast Delivery",
  "Great Taste",
  "Hot Food",
  "Good Packaging",
  "Generous Portion",
  "Value for Money",
];

export function RateReviewModal({
  open,
  onClose,
  onSkip,
  restaurantId,
  restaurantName,
  orderId,
}) {
  const user = useAuthStore((s) => s.user);
  const addToast = useUIStore((s) => s.addToast);
  const addReviewMutation = useAddRestaurantReview();

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState([]);
  const [comment, setComment] = useState("");

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parts = [];
    if (selectedTags.length > 0) parts.push(selectedTags.join(", "));
    if (comment.trim()) parts.push(comment.trim());

    try {
      await addReviewMutation.mutateAsync({
        restaurant_id: restaurantId,
        order_id: orderId,
        customer_id: user?.id,
        rating,
        comment: parts.join(" — ") || `Rated ${rating}/5 stars`,
      });
      addToast("Thank you for your review!", "success");
      onClose();
    } catch (err) {
      addToast(err?.message || "Could not submit review.", "error");
    }
  };

  const activeStars = hoverRating || rating;

  return (
    <Modal
      open={open}
      onClose={onSkip || onClose}
      title="Rate & Review Your Order"
      subtitle={restaurantName ? `How was your food from ${restaurantName}?` : undefined}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 5 Orange Stars */}
        <div className="flex flex-col items-center gap-2 py-2">
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
                aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                className="p-1 transition-transform hover:scale-110"
              >
                <Star
                  className={`h-8 w-8 ${
                    star <= activeStars
                      ? "fill-orange text-orange"
                      : "text-border"
                  }`}
                />
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-muted">
            {activeStars} out of 5 stars
          </span>
        </div>

        {/* Quick Tags */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-text">What stood out?</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-primary bg-pinkSoft text-primary"
                      : "border-border bg-bg text-text hover:border-primary/40"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Comment */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-text">
            Your review (optional)
          </label>
          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share what you liked or what could be improved..."
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-2 pt-2">
          <button
            type="button"
            onClick={onSkip || onClose}
            disabled={addReviewMutation.isPending}
            className="rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-muted hover:text-text disabled:opacity-50"
          >
            Skip
          </button>
          <button
            type="submit"
            disabled={addReviewMutation.isPending}
            className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-primary-hover disabled:opacity-60"
          >
            {addReviewMutation.isPending ? "Submitting..." : "Submit Review"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
