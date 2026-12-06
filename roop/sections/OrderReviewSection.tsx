// src/templates/beauty/roop/sections/OrderReviewSection.tsx

"use client";

import React, { useState } from "react";
import { Star, Send, CheckCircle2 } from "lucide-react";

export function OrderReviewSection({
  slug,
  orderNumber,
  productId,
  productName,
}: {
  slug?: string;
  orderNumber?: string;
  productId?: string | number;
  productName?: string;
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      if (slug) {
        await fetch("/api/reviews", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug,
            orderNumber,
            productId,
            productName,
            rating,
            comment: comment.trim(),
          }),
        }).catch(() => null);
      }
      setSubmitted(true);
      setComment("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-4 rounded-sm border border-rose-200/80 bg-[#FBF2F3]/60 p-4">
      <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#1E191B]">
        Rate Your Order{productName ? ` · ${productName}` : ""}
      </p>

      {submitted ? (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>Thank you for reviewing your order!</span>
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-2.5 space-y-2.5">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setRating(val)}
                aria-label={`Rate ${val}`}
                className="cursor-pointer"
              >
                <Star
                  className={`h-4 w-4 ${
                    val <= rating
                      ? "fill-amber-400 text-amber-400"
                      : "text-rose-200"
                  }`}
                />
              </button>
            ))}
          </div>

          <input
            type="text"
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share quick feedback on shade & delivery..."
            className="h-9 w-full rounded-sm border border-rose-200 bg-white px-3 text-xs outline-none focus:border-[#1E191B]"
          />

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm bg-[#1E191B] px-3.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white disabled:opacity-40"
          >
            <Send className="h-3 w-3" />
            <span>{submitting ? "Submitting..." : "Submit Feedback"}</span>
          </button>
        </form>
      )}
    </div>
  );
}

export default OrderReviewSection;