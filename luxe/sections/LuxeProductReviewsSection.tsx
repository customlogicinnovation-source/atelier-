
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  CornerDownRight,
  MessageSquare,
  Star,
} from "lucide-react";
import { API_ENDPOINTS } from "@/lib/constants/api-endpoints";

interface LuxeProductReviewsSectionProps {
  slug: string;
  productId: string;
  productName?: string;
  initialReviews?: any[];
}

type Review = {
  id?: string | number;
  _id?: string;
  authorName?: string;
  author?: string;
  rating?: number;
  title?: string;
  comment?: string;
  createdAt?: string;
  orderNumber?: string;
  isVerifiedBuyer?: boolean;
  adminReply?: string;
};

function getReviewUrls(slug: string, productId: string): string[] {
  const params = `slug=${encodeURIComponent(slug)}&productId=${encodeURIComponent(productId)}`;

  let primary = "";

  try {
    const endpoint = (API_ENDPOINTS as any)?.db?.reviews?.list;

    if (typeof endpoint === "function") {
      primary = endpoint(slug, productId);
    }
  } catch {
    primary = "";
  }

  return Array.from(
    new Set(
      [
        primary,
        `/api/db/reviews?${params}`,
        `/api/reviews?${params}`,
      ].filter(Boolean)
    )
  );
}

function getReviewList(data: any): Review[] | null {
  const possibleLists = [
    data?.reviews,
    data?.data?.reviews,
    data?.items,
    data?.data?.items,
  ];

  return possibleLists.find(Array.isArray) ?? null;
}

function formatReviewDate(value?: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function LuxeProductReviewsSection({
  slug,
  productId,
  productName = "Product",
  initialReviews = [],
}: LuxeProductReviewsSectionProps) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [selectedStar, setSelectedStar] = useState<number | null>(null);

  const loadReviews = useCallback(async () => {
    if (!slug || !productId) {
      setReviews([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMsg("");

    const urls = getReviewUrls(slug, productId);
    let lastError = "";

    try {
      for (const url of urls) {
        try {
          const response = await fetch(url, {
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
          });

          const data = await response.json().catch(() => ({}));

          if (!response.ok) {
            lastError =
              data?.error ||
              `Unable to load reviews (${response.status})`;
            continue;
          }

          const list = getReviewList(data);

          if (list) {
            setReviews(
              list.filter(
                (review: Review) =>
                  Number(review?.rating || 0) >= 1 &&
                  Number(review?.rating || 0) <= 5
              )
            );
            return;
          }

          lastError = "Invalid reviews response.";
        } catch {
          lastError = "Unable to connect to the reviews service.";
        }
      }

      if (lastError) {
        setErrorMsg(lastError);
      }
    } finally {
      setLoading(false);
    }
  }, [slug, productId]);

  useEffect(() => {
    let active = true;

    const run = async () => {
      if (!slug || !productId) {
        setReviews([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setErrorMsg("");

      const urls = getReviewUrls(slug, productId);
      let lastError = "";

      for (const url of urls) {
        if (!active) return;

        try {
          const response = await fetch(url, {
            cache: "no-store",
            headers: { Accept: "application/json" },
          });

          const data = await response.json().catch(() => ({}));

          if (!response.ok) {
            lastError =
              data?.error ||
              `Unable to load reviews (${response.status})`;
            continue;
          }

          const list = getReviewList(data);

          if (list) {
            if (active) {
              setReviews(
                list.filter(
                  (review: Review) =>
                    Number(review?.rating || 0) >= 1 &&
                    Number(review?.rating || 0) <= 5
                )
              );
            }
            return;
          }

          lastError = "Invalid reviews response.";
        } catch {
          lastError = "Unable to connect to the reviews service.";
        }
      }

      if (active && lastError) {
        setErrorMsg(lastError);
      }
    };

    run().finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [slug, productId]);

  const stats = useMemo(() => {
    const validReviews = reviews.filter(
      (review) => Number(review.rating || 0) >= 1
    );

    const total = validReviews.length;
    const sum = validReviews.reduce(
      (acc, review) => acc + Number(review.rating || 0),
      0
    );

    const average = total > 0 ? sum / total : 0;

    const starCounts: Record<number, number> = {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0,
    };

    validReviews.forEach((review) => {
      const rating = Math.min(
        5,
        Math.max(1, Math.round(Number(review.rating || 0)))
      );

      starCounts[rating] += 1;
    });

    const breakdown = [5, 4, 3, 2, 1].map((star) => {
      const count = starCounts[star];
      const percentage =
        total > 0 ? Math.round((count / total) * 100) : 0;

      return {
        star,
        count,
        percentage,
      };
    });

    return {
      total,
      average: average.toFixed(1),
      roundedAverage: Math.round(average),
      breakdown,
    };
  }, [reviews]);

  const visibleReviews = useMemo(() => {
    if (selectedStar === null) return reviews;

    return reviews.filter(
      (review) =>
        Math.round(Number(review.rating || 0)) === selectedStar
    );
  }, [reviews, selectedStar]);

  return (
    <section className="mt-16 border-t border-amber-200/60 pt-12 sm:mt-20 sm:pt-14">
      {/* Heading */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-stone">
            <MessageSquare className="h-3.5 w-3.5 text-amber-600" />
            Customer Feedback
          </p>

          <h2 className="mt-2 font-serif text-[25px] font-semibold tracking-tight text-ink sm:text-[30px]">
            Customer Reviews
          </h2>

          <p className="mt-1.5 text-[12px] text-graphite">
            Honest feedback from customers who purchased this piece
          </p>
        </div>

        {selectedStar !== null && (
          <button
            type="button"
            onClick={() => setSelectedStar(null)}
            className="cursor-pointer rounded-full border border-amber-200 bg-white px-3.5 py-2 text-[11px] font-semibold text-amber-800 transition hover:border-amber-500 hover:bg-amber-50"
          >
            {selectedStar} Star · Clear Filter
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[12px] font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-amber-200/70 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-amber-200 border-t-amber-700" />
          <p className="mt-3 text-[12px] text-stone">
            Loading customer reviews...
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Rating summary */}
          <div className="space-y-5 rounded-2xl border border-amber-200/70 bg-white p-5 shadow-[0_2px_24px_-16px_rgba(180,120,20,0.4)] sm:p-6 lg:sticky lg:top-24 lg:col-span-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-serif text-[38px] font-semibold leading-none text-ink">
                  {stats.average}
                </span>

                <div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((number) => (
                      <Star
                        key={number}
                        className={`h-4 w-4 ${
                          number <= stats.roundedAverage
                            ? "fill-amber-400 text-amber-400"
                            : "fill-amber-100 text-amber-200"
                        }`}
                      />
                    ))}
                  </div>

                  <p className="mt-1 text-[10px] font-medium text-stone">
                    Out of 5 stars
                  </p>
                </div>
              </div>

              <p className="mt-3 text-[12px] leading-relaxed text-graphite">
                Based on{" "}
                <span className="font-bold text-ink">
                  {stats.total}{" "}
                  {stats.total === 1 ? "review" : "reviews"}
                </span>{" "}
                for{" "}
                <span className="font-semibold text-ink">
                  {productName}
                </span>
              </p>
            </div>

            <div className="border-t border-amber-100 pt-4">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-stone">
                Rating Breakdown
              </p>

              <div className="space-y-3">
                {stats.breakdown.map((row) => {
                  const active = selectedStar === row.star;

                  return (
                    <button
                      key={row.star}
                      type="button"
                      onClick={() =>
                        setSelectedStar((previous) =>
                          previous === row.star ? null : row.star
                        )
                      }
                      className={`group flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-left transition ${
                        active
                          ? "bg-amber-50"
                          : "hover:bg-amber-50/60"
                      }`}
                    >
                      <span className="w-12 shrink-0 text-[11px] font-semibold text-ink">
                        {row.star} Star
                      </span>

                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-amber-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-600 transition-all duration-500"
                          style={{
                            width: `${row.percentage}%`,
                          }}
                        />
                      </div>

                      <span className="w-9 text-right text-[11px] font-semibold tabular-nums text-stone">
                        {row.percentage}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-amber-100 pt-4 text-[10px] text-stone">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              Customer feedback for this product
            </div>
          </div>

          {/* Customer review list */}
          <div className="space-y-4 lg:col-span-8">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-serif text-[17px] font-semibold text-ink">
                {selectedStar
                  ? `${selectedStar}-Star Reviews`
                  : "What Our Customers Say"}
              </h3>

              <span className="text-[11px] font-medium text-stone">
                {visibleReviews.length}{" "}
                {visibleReviews.length === 1 ? "Review" : "Reviews"}
              </span>
            </div>

            {visibleReviews.length === 0 ? (
              <div className="rounded-2xl border border-amber-200/70 bg-white px-5 py-12 text-center shadow-sm">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-amber-200 bg-amber-50">
                  <Star className="h-5 w-5 text-amber-600" />
                </div>

                <h4 className="mt-4 font-serif text-[17px] font-semibold text-ink">
                  No Reviews Yet
                </h4>

                <p className="mx-auto mt-1.5 max-w-sm text-[12px] leading-relaxed text-stone">
                  {selectedStar !== null
                    ? `There are no ${selectedStar}-star reviews for this product yet.`
                    : "Be the first to share your experience with this product."}
                </p>

                {selectedStar !== null && (
                  <button
                    type="button"
                    onClick={() => setSelectedStar(null)}
                    className="mt-4 cursor-pointer text-[11px] font-bold text-amber-700 underline underline-offset-4"
                  >
                    View all reviews
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {visibleReviews.map((review, index) => {
                  const author =
                    review.authorName ||
                    review.author ||
                    "Verified Customer";

                  const reviewKey =
                    review.id || review._id || `${productId}-${index}`;

                  return (
                    <article
                      key={reviewKey}
                      className="rounded-2xl border border-amber-200/70 bg-white p-5 shadow-[0_2px_20px_-16px_rgba(180,120,20,0.35)] transition hover:border-amber-300 sm:p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber-200 bg-gradient-to-br from-amber-50 to-[#f5ead4] font-serif text-[15px] font-semibold text-amber-800">
                            {author.charAt(0).toUpperCase()}
                          </span>

                          <div>
                            <p className="text-[12px] font-bold text-ink">
                              {author}
                            </p>

                            {review.createdAt && (
                              <p className="mt-0.5 text-[10px] text-stone">
                                {formatReviewDate(review.createdAt)}
                              </p>
                            )}
                          </div>
                        </div>

                        {(review.isVerifiedBuyer ?? true) && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Verified Buyer
                          </span>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((number) => (
                            <Star
                              key={number}
                              className={`h-3.5 w-3.5 ${
                                number <= Number(review.rating || 0)
                                  ? "fill-amber-400 text-amber-400"
                                  : "fill-amber-100 text-amber-200"
                              }`}
                            />
                          ))}
                        </div>

                        {review.title && (
                          <span className="text-[12px] font-bold text-ink">
                            {review.title}
                          </span>
                        )}
                      </div>

                      {review.comment && (
                        <p className="mt-3 whitespace-pre-line text-[12.5px] leading-[1.8] text-graphite">
                          {review.comment}
                        </p>
                      )}

                      {review.orderNumber && (
                        <p className="mt-3 text-[10px] text-stone">
                          Order #{review.orderNumber}
                        </p>
                      )}

                      {review.adminReply && (
                        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200/60 bg-gradient-to-r from-amber-50/80 to-[#fdfaf3] p-3.5">
                          <CornerDownRight className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />

                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-amber-800">
                              Store Reply
                            </p>

                            <p className="mt-1 text-[11.5px] leading-relaxed text-graphite">
                              {review.adminReply}
                            </p>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
