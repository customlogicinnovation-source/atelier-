    // src/templates/fashion/luxe/sections/OrderReviewSection.tsx

"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  MessageSquarePlus,
  Send,
  Star,
  X,
} from "lucide-react";
import { useOrderItemReview } from "@/hooks/useOrderItemReview";

export type LuxeOrderItemReviewSectionProps = {
  base?: string;
  slug: string;
  itemKey: string;
  orderId: string | number;
  orderNumber: string;
  productId: string | number;
  productName: string;
  variantLabel?: string;
  authorName?: string;
  authorEmail?: string;
  isDelivered?: boolean;
  isCancelled?: boolean;
  onStateChange?: (
    itemKey: string,
    state: {
      submitted: boolean;
      pending: boolean;
      rating?: number;
      comment?: string;
    }
  ) => void;
};

export function LuxeOrderItemReviewSection({
  base = "",
  slug,
  itemKey,
  orderId,
  orderNumber,
  productId,
  productName,
  variantLabel = "",
  authorName = "Verified Customer",
  authorEmail = "",
  isDelivered = false,
  isCancelled = false,
  onStateChange,
}: LuxeOrderItemReviewSectionProps) {
  const canReview = Boolean(isDelivered && !isCancelled);

  const rev = useOrderItemReview({
    slug,
    itemKey,
    orderId,
    orderNumber,
    productId,
    productName,
    variantLabel,
    authorName,
    authorEmail,
    isDelivered: canReview,
    isCancelled,
  });

  useEffect(() => {
    if (!canReview) {
      onStateChange?.(itemKey, {
        submitted: false,
        pending: false,
      });
      return;
    }

    onStateChange?.(itemKey, {
      submitted: rev.isSubmitted,
      pending: !rev.isSubmitted && (rev.isOpen || rev.showPromptBanner),
      rating: rev.rating,
      comment: rev.comment,
    });
  }, [
    canReview,
    itemKey,
    onStateChange,
    rev.comment,
    rev.isOpen,
    rev.isSubmitted,
    rev.rating,
    rev.showPromptBanner,
  ]);

  if (!canReview) return null;

  const myReviewsHref = base
    ? `${base}${base.includes("?") ? "&" : "?"}page=my-reviews`
    : `/store/${encodeURIComponent(slug)}?page=my-reviews`;

  const handleSubmit = async () => {
    if (!canReview || rev.submitting) return;

    const ok = await rev.submitReview();

    if (ok) {
      onStateChange?.(itemKey, {
        submitted: true,
        pending: false,
        rating: rev.rating,
        comment: rev.comment,
      });
    }
  };

  return (
    <div className="rounded-xl border border-amber-200/70 bg-amber-50/70 px-4 py-3">
      {rev.isSubmitted ? (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
          <div className="flex items-center gap-2 font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Reviewed {productName} (Order #{orderNumber})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-800">
              Reviewed
            </span>
            <Link
              href={myReviewsHref}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#292116] transition hover:border-amber-700 hover:text-amber-800"
            >
              <span>View All My Reviews</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[12px]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
              </span>

              <span className="text-stone-700">
                {rev.showPromptBanner
                  ? "Delivered item — how was "
                  : "Not reviewed yet — "}
                <strong className="text-[#292116]">{productName}</strong>?
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => rev.setIsOpen((prev) => !prev)}
                aria-expanded={rev.isOpen}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#292116] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-amber-800"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                {rev.isOpen ? "Close" : "Write Review"}
              </button>

              {!rev.isDismissStopped && (
                <button
                  type="button"
                  onClick={rev.dismissPrompt}
                  title="Dismiss review prompt"
                  aria-label="Dismiss review prompt"
                  className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-amber-200 bg-white p-1.5 text-stone-500 transition hover:border-amber-700 hover:text-[#292116]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {rev.isOpen && (
            <div className="space-y-3 border-t border-amber-200 pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Your Rating (Order #{orderNumber})
                </span>

                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => rev.setRating(starVal)}
                      className="cursor-pointer p-0.5"
                      aria-label={`Rate ${starVal} stars`}
                    >
                      <Star
                        className={`h-4 w-4 ${
                          starVal <= rev.rating
                            ? "fill-amber-400 text-amber-400"
                            : "fill-amber-100 text-amber-200"
                        }`}
                      />
                    </button>
                  ))}

                  <span className="ml-1.5 text-xs font-bold text-[#292116]">
                    {rev.rating}.0 / 5
                  </span>
                </div>
              </div>

              <input
                type="text"
                value={rev.title}
                onChange={(e) => rev.setTitle(e.target.value)}
                placeholder="Headline or suggestion topic (optional)"
                className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs text-[#292116] outline-none focus:border-amber-700"
              />

              <textarea
                rows={3}
                value={rev.comment}
                onChange={(e) => rev.setComment(e.target.value)}
                placeholder="Write your review or product suggestion..."
                className="w-full rounded-xl border border-amber-200 bg-white p-3 text-xs text-[#292116] outline-none focus:border-amber-700"
              />

              {rev.error && (
                <p className="text-xs font-medium text-red-600">{rev.error}</p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => rev.setIsOpen(false)}
                  className="cursor-pointer rounded-xl border border-amber-200 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-700 hover:text-[#292116]"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={rev.submitting}
                  onClick={handleSubmit}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#292116] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {rev.submitting ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default LuxeOrderItemReviewSection;
