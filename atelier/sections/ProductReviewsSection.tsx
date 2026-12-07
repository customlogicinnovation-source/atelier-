  "use client";

  import { useCallback, useEffect, useMemo, useState } from "react";
  import { CheckCircle2, CornerDownRight, Star } from "lucide-react";
  import type { ReviewItem } from "@/lib/review/review";
  import { API_ENDPOINTS } from "@/lib/constants/api-endpoints";

  interface ProductReviewsSectionProps {
    slug: string;
    productId: string;
    productName?: string;
    initialReviews?: ReviewItem[];
  }

  function getReviewsListUrls(slug: string, productId: string): string[] {
    const anyEp = API_ENDPOINTS as any;
    const primary =
      typeof anyEp?.db?.reviews?.list === "function"
        ? anyEp.db.reviews.list({ slug, productId })
        : `/api/reviews?slug=${encodeURIComponent(slug)}&productId=${encodeURIComponent(productId)}`;
    const secondary = `/api/reviews?slug=${encodeURIComponent(slug)}&productId=${encodeURIComponent(productId)}`;
    const fallback = `/api/db/reviews?slug=${encodeURIComponent(slug)}&productId=${encodeURIComponent(productId)}`;

    return Array.from(new Set([primary, secondary, fallback]));
  }

  export default function ProductReviewsSection({
    slug,
    productId,
    productName = "Product",
    initialReviews = [],
  }: ProductReviewsSectionProps) {
    const [reviews, setReviews] = useState<ReviewItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [errorMsg, setErrorMsg] = useState<string>("");
    const [selectedStar, setSelectedStar] = useState<number | null>(null);

    const loadReviews = useCallback(async () => {
      if (!slug || !productId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setErrorMsg("");

      const urls = getReviewsListUrls(slug, productId);
      let lastError = "";

      try {
        for (const url of urls) {
          const res = await fetch(url, { cache: "no-store" });
          const data = await res.json().catch(() => ({}));
          const list =
            data?.reviews ?? data?.data?.reviews ?? data?.items ?? null;

          if (res.ok && Array.isArray(list)) {
            setReviews(list);
            return;
          }
          if (!res.ok) {
            lastError = data?.error || `Failed to load reviews (${res.status})`;
          }
        }

        if (lastError) {
          setErrorMsg(lastError);
        }
      } catch {
        setErrorMsg("Unable to load reviews right now.");
      } finally {
        setLoading(false);
      }
    }, [slug, productId]);

    useEffect(() => {
      loadReviews();
    }, [loadReviews]);

    const stats = useMemo(() => {
      const total = reviews.length;
      const starCounts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
      let sum = 0;

      for (const r of reviews) {
        const val = Math.min(5, Math.max(1, Math.round(Number(r.rating || 0))));
        starCounts[val] = (starCounts[val] || 0) + 1;
        sum += Number(r.rating || 0);
      }

      const avg = total > 0 ? (sum / total).toFixed(1) : "0.0";
      const breakdown = [5, 4, 3, 2, 1].map((star) => {
        const count = starCounts[star] || 0;
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        return { star, count, pct };
      });

      return { total, avg, breakdown };
    }, [reviews]);

    const visibleReviews = useMemo(() => {
      if (!selectedStar) return reviews;
      return reviews.filter(
        (r) => Math.round(Number(r.rating || 0)) === selectedStar
      );
    }, [reviews, selectedStar]);

    const roundedAvg = Math.round(Number(stats.avg || 0));

    return (
      <section className="mt-16 border-t border-line pt-12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-stone">
              Customer Feedback
            </p>
            <h2 className="mt-1 font-display text-[22px] sm:text-[26px] font-medium text-ink">
              Customer reviews
            </h2>
          </div>

          {selectedStar !== null && (
            <button
              type="button"
              onClick={() => setSelectedStar(null)}
              className="cursor-pointer rounded-full border border-line bg-white px-3 py-1 text-[11px] font-semibold text-ink transition hover:border-ink"
            >
              Showing {selectedStar} star · Clear filter
            </button>
          )}
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-line bg-white p-6 text-xs text-stone">
            Loading customer reviews...
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Left Side — Amazon-Style Rating Summary & Star Bars */}
            <div className="lg:col-span-4 rounded-2xl border border-line/80 bg-white p-5 sm:p-6 space-y-4 shadow-2xs lg:sticky lg:top-24">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`h-4 w-4 ${
                        n <= roundedAvg
                          ? "fill-amber-400 text-amber-400"
                          : "fill-line text-line"
                      }`}
                    />
                  ))}
                </div>
                <span className="font-display text-lg font-bold text-ink">
                  {stats.avg} out of 5
                </span>
              </div>

              <p className="text-xs text-graphite">
                {stats.total} {stats.total === 1 ? "global rating" : "global ratings"}{" "}
                for <span className="font-semibold text-ink">{productName}</span>
              </p>

              <div className="space-y-2.5 pt-1">
                {stats.breakdown.map((row) => {
                  const active = selectedStar === row.star;
                  return (
                    <button
                      key={row.star}
                      type="button"
                      onClick={() =>
                        setSelectedStar((prev) =>
                          prev === row.star ? null : row.star
                        )
                      }
                      className={`group flex w-full cursor-pointer items-center gap-3 rounded-lg px-1.5 py-1 text-left transition ${
                        active ? "bg-bone" : "hover:bg-bone/60"
                      }`}
                    >
                      <span className="w-12 shrink-0 text-xs font-semibold text-ink group-hover:text-accent">
                        {row.star} star
                      </span>
                      <div className="h-3 flex-1 overflow-hidden rounded-full border border-line/70 bg-bone">
                        <div
                          className="h-full rounded-full bg-amber-400 transition-all duration-300"
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                      <span className="w-10 shrink-0 text-right text-xs font-medium text-graphite tabular-nums">
                        {row.pct}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Side — Top Customer Reviews */}
            <div className="lg:col-span-8 space-y-4">
              <h3 className="text-sm font-bold text-ink">
                Top reviews from {productName}
              </h3>

              {visibleReviews.length === 0 ? (
                <div className="rounded-2xl border border-line bg-white p-6 text-xs text-stone">
                  {selectedStar
                    ? `No ${selectedStar}-star reviews for this product yet.`
                    : "No reviews yet for this product."}
                </div>
              ) : (
                <div className="space-y-4">
                  {visibleReviews.map((rev: any) => (
                    <article
                      key={rev.id}
                      className="rounded-2xl border border-line/80 bg-white p-5 space-y-2.5 shadow-2xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-bone-2 text-xs font-bold text-ink">
                          {(
                            rev.authorName ||
                            rev.author ||
                            "Customer"
                          )
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                        <span className="text-xs font-bold text-ink">
                          {rev.authorName || rev.author || "Verified Customer"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`h-3.5 w-3.5 ${
                                n <= Number(rev.rating || 0)
                                  ? "fill-amber-400 text-amber-400"
                                  : "fill-line text-line"
                              }`}
                            />
                          ))}
                        </span>
                        {rev.title && (
                          <span className="text-xs font-bold text-ink">
                            {rev.title}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-stone">
                        {rev.createdAt && (
                          <span>
                            Reviewed on{" "}
                            {new Date(rev.createdAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        )}
                        {rev.orderNumber && (
                          <>
                            <span>•</span>
                            <span>Order #{rev.orderNumber}</span>
                          </>
                        )}
                        {(rev.isVerifiedBuyer ?? true) && (
                          <>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" /> Verified Buyer
                            </span>
                          </>
                        )}
                      </div>

                      <p className="pt-1 text-xs leading-relaxed text-graphite">
                        {rev.comment}
                      </p>

                      {rev.adminReply && (
                        <div className="mt-2 flex items-start gap-2 rounded-xl border border-line bg-bone/70 p-3 text-xs text-graphite">
                          <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink" />
                          <div>
                            <span className="font-semibold text-ink">
                              Store Reply:{" "}
                            </span>
                            <span>{rev.adminReply}</span>
                          </div>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    );
  }