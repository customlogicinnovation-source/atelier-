"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Crown,
  Gem,
  MessageSquarePlus,
  Send,
  Sparkles,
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
      onStateChange?.(itemKey, { submitted: false, pending: false });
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
    <div className="group relative overflow-hidden rounded-2xl border border-amber-200/60 bg-gradient-to-br from-[#fdfaf3] via-white to-[#fbf6ec] p-[1px] shadow-[0_1px_0_rgba(0,0,0,0.03)]">
      {/* subtle luxe sheen */}
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
        <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-amber-200/30 blur-3xl" />
        <div className="absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-rose-200/20 blur-3xl" />
      </div>

      <div className="relative rounded-2xl border border-white/60 bg-white/70 px-5 py-4 backdrop-blur-sm">
        {rev.isSubmitted ? (
          <div className="flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-100 to-amber-200 text-amber-700 ring-1 ring-amber-300/60">
                <BadgeCheck className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <p className="font-serif text-[13px] font-semibold tracking-wide text-ink">
                  Thank you for your reflection
                </p>
                <p className="text-[11px] text-stone">
                  {productName} · Order #{orderNumber}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/70 bg-amber-50 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-amber-800">
                <Crown className="h-3 w-3" />
                Reviewed
              </span>
              <Link
                href={myReviewsHref}
                className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-1.5 text-[11px] font-semibold text-ink transition hover:border-amber-400 hover:text-amber-700"
              >
                <span>My Reviews</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-100 to-amber-200 text-amber-700 ring-1 ring-amber-300/60">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div className="leading-tight">
                  <p className="font-serif text-[13px] font-semibold tracking-wide text-ink">
                    {rev.showPromptBanner
                      ? "A moment to reflect"
                      : "Your thoughts, in confidence"}
                  </p>
                  <p className="text-[11px] text-stone">
                    {rev.showPromptBanner
                      ? "How was your "
                      : "Not reviewed yet — "}
                    <strong className="font-semibold text-ink">
                      {productName}
                    </strong>
                    {variantLabel ? ` · ${variantLabel}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => rev.setIsOpen((prev) => !prev)}
                  aria-expanded={rev.isOpen}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-ink px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white shadow-sm transition hover:bg-amber-700 hover:shadow-md"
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
                    className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-line bg-white p-1.5 text-stone transition hover:border-amber-400 hover:text-amber-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {rev.isOpen && (
              <div className="space-y-3.5 border-t border-amber-200/50 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-stone">
                    <Gem className="h-3.5 w-3.5 text-amber-600" />
                    Your Rating · Order #{orderNumber}
                  </span>

                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => rev.setRating(starVal)}
                        className="group/star cursor-pointer p-0.5"
                        aria-label={`Rate ${starVal} stars`}
                      >
                        <Star
                          className={`h-5 w-5 transition-transform group-hover/star:scale-110 ${
                            starVal <= rev.rating
                              ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_4px_rgba(251,191,36,0.55)]"
                              : "fill-transparent text-line"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 font-serif text-sm font-semibold text-ink">
                      {rev.rating}.0
                      <span className="text-[10px] text-stone"> / 5</span>
                    </span>
                  </div>
                </div>

                <input
                  type="text"
                  value={rev.title}
                  onChange={(e) => rev.setTitle(e.target.value)}
                  placeholder="Headline or suggestion topic (optional)"
                  className="w-full rounded-xl border border-line bg-white/90 px-3.5 py-2 text-xs text-ink outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200/50"
                />

                <textarea
                  rows={3}
                  value={rev.comment}
                  onChange={(e) => rev.setComment(e.target.value)}
                  placeholder="Write your review or product suggestion…"
                  className="w-full rounded-xl border border-line bg-white/90 p-3.5 text-xs text-ink outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200/50"
                />

                {rev.error && (
                  <p className="text-xs font-medium text-red-600">{rev.error}</p>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => rev.setIsOpen(false)}
                    className="cursor-pointer rounded-xl border border-line bg-white px-4 py-1.5 text-xs font-medium text-graphite transition hover:text-ink"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={rev.submitting}
                    onClick={handleSubmit}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 px-4.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:from-amber-700 hover:to-amber-800 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {rev.submitting ? "Submitting…" : "Submit Review"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}