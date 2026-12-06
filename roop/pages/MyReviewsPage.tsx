// src/templates/beauty/roop/pages/MyReviewsPage.tsx

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Star, MessageSquare, CheckCircle2 } from "lucide-react";
import { API_ENDPOINTS } from "@/lib/constants/api-endpoints";
import { formatDate } from "@/lib/format";
import { EmptyState } from "../ui/primitives";

export function RoopMyReviewsPage({
  base,
  slug,
  customer,
  reviews: initialReviews = [],
}: {
  base: string;
  slug?: string;
  customer?: { id: number | string; name?: string; email?: string } | null;
  reviews?: any[];
}) {
  const [reviews, setReviews] = useState<any[]>(
    Array.isArray(initialReviews) ? initialReviews : []
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const anyEp = API_ENDPOINTS as any;
        const url =
          typeof anyEp?.db?.reviews?.list === "function"
            ? anyEp.db.reviews.list(slug, "")
            : `/api/reviews?slug=${encodeURIComponent(slug)}`;
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        const list = Array.isArray(data?.reviews)
          ? data.reviews
          : Array.isArray(data?.data?.reviews)
            ? data.data.reviews
            : null;
        if (!cancelled && Array.isArray(list)) {
          const emailKey = String(customer?.email || "").trim().toLowerCase();
          const filtered = emailKey
            ? list.filter(
                (r: any) =>
                  String(r?.email || r?.customerEmail || "")
                    .trim()
                    .toLowerCase() === emailKey
              )
            : list;
          setReviews(filtered.length > 0 ? filtered : list);
        }
      } catch {
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [slug, customer?.email]);

  return (
    <section className="min-h-screen bg-white px-4 py-10 text-[#1E191B] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1100px]">
        <div className="border-b border-rose-100 pb-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6D75]">
            VERIFIED BEAUTY FEEDBACK
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#1E191B]">
            My Reviews
          </h1>
        </div>

        {loading && reviews.length === 0 ? (
          <div className="mt-8 space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-24 animate-pulse rounded-sm border border-rose-100 bg-[#FBF2F3]"
              />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={<MessageSquare className="h-7 w-7" strokeWidth={1.5} />}
              title="No reviews submitted yet"
              body="Share your experience with our shades, textures, and finishes after trying your order."
              action={{ label: "Browse Beauty", href: `${base}?page=products` }}
            />
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {reviews.map((rev: any, idx: number) => {
              const ratingVal = Math.max(
                1,
                Math.min(5, Number(rev?.rating) || 5)
              );
              const prodHref = rev?.productSlug || rev?.productId
                ? `${base}?page=product&product=${encodeURIComponent(
                    String(rev.productSlug || rev.productId)
                  )}`
                : `${base}?page=products`;

              return (
                <article
                  key={rev?.id || idx}
                  className="rounded-sm border border-rose-200/80 bg-[#FBF2F3]/50 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={prodHref}
                      className="font-display text-base font-semibold text-[#1E191B] hover:text-rose-900"
                    >
                      {rev?.productName || "Roop Beauty Product"}
                    </Link>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < ratingVal
                                ? "fill-amber-400 text-amber-400"
                                : "text-rose-200"
                            }`}
                          />
                        ))}
                      </span>
                      {rev?.isVerifiedBuyer !== false && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-900">
                          <CheckCircle2 className="h-3 w-3" />
                          Verified
                        </span>
                      )}
                    </div>
                  </div>

                  {rev?.title && (
                    <p className="mt-2 text-xs font-bold text-[#1E191B]">
                      {rev.title}
                    </p>
                  )}

                  {(rev?.comment || rev?.body || rev?.review) && (
                    <p className="mt-1 text-xs leading-relaxed text-[#5C4E53] sm:text-sm">
                      {rev.comment || rev.body || rev.review}
                    </p>
                  )}

                  <div className="mt-3 flex items-center justify-between text-[11px] text-[#7A666C]">
                    <span>{rev?.authorName || rev?.name || "Customer"}</span>
                    {rev?.createdAt && <span>{formatDate(rev.createdAt)}</span>}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default RoopMyReviewsPage;