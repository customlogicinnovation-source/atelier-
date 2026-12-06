// src/templates/beauty/roop/sections/ProductReviewsSection.tsx

"use client";

import React, { useEffect, useState } from "react";
import { Star, CheckCircle2, Send } from "lucide-react";
import { API_ENDPOINTS } from "@/lib/constants/api-endpoints";
import { formatDate } from "@/lib/format";

export function ProductReviewsSection({
  slug,
  productId,
  productName,
  initialReviews = [],
}: {
  slug?: string;
  productId?: string | number;
  productName?: string;
  initialReviews?: any[];
}) {
  const [reviews, setReviews] = useState<any[]>(
    Array.isArray(initialReviews) ? initialReviews : []
  );
  const [rating, setRating] = useState(5);
  const [authorName, setAuthorName] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    const pid = String(productId ?? "").trim();
    const s = String(slug ?? "").trim();
    if (!pid || !s) return;

    let cancelled = false;
    (async () => {
      try {
        const anyEp = API_ENDPOINTS as any;
        const url =
          typeof anyEp?.db?.reviews?.list === "function"
            ? anyEp.db.reviews.list(s, pid)
            : `/api/reviews?slug=${encodeURIComponent(s)}&productId=${encodeURIComponent(pid)}`;
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        const list = Array.isArray(data?.reviews)
          ? data.reviews
          : Array.isArray(data?.data?.reviews)
            ? data.data.reviews
            : null;
        if (!cancelled && Array.isArray(list)) {
          setReviews(list);
        }
      } catch {}
    })();

    return () => {
      cancelled = true;
    };
  }, [slug, productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    setStatusMsg("");
    try {
      const pid = String(productId ?? "").trim();
      const s = String(slug ?? "").trim();
      if (s && pid) {
        const res = await fetch("/api/reviews", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: s,
            productId: pid,
            productName,
            authorName: authorName.trim() || "Beauty Insider",
            rating,
            comment: comment.trim(),
          }),
        });
        if (res.ok) {
          const created = await res.json().catch(() => null);
          const newItem = created?.review || {
            id: Date.now(),
            authorName: authorName.trim() || "Beauty Insider",
            rating,
            comment: comment.trim(),
            createdAt: new Date().toISOString(),
            isVerifiedBuyer: true,
          };
          setReviews((prev) => [newItem, ...prev]);
          setAuthorName("");
          setComment("");
          setRating(5);
          setStatusMsg("Review submitted.");
          return;
        }
      }
      setStatusMsg("Unable to post review right now.");
    } catch {
      setStatusMsg("Unable to post review right now.");
    } finally {
      setSubmitting(false);
    }
  };

  const verifiedReviews = reviews.filter(
    (r: any) => r?.isVerifiedBuyer !== false && Number(r?.rating || 0) > 0
  );

  const avgRating =
    verifiedReviews.length > 0
      ? Number(
          (
            verifiedReviews.reduce(
              (sum: number, r: any) => sum + Number(r?.rating || 0),
              0
            ) / verifiedReviews.length
          ).toFixed(1)
        )
      : 0;

  return (
    <div className="mt-14 border-t border-rose-100 pt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8A6D75]">
            SHADE &amp; TEXTURE REVIEWS
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#1E191B]">
            Customer Reviews
          </h2>
        </div>

        {verifiedReviews.length > 0 && (
          <div className="flex items-center gap-2 rounded-sm border border-rose-200 bg-[#FBF2F3] px-3.5 py-2 text-xs font-bold text-[#1E191B] tabular-nums">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span>{avgRating}</span>
            <span className="font-medium text-[#6B5B60]">
              ({verifiedReviews.length} reviews)
            </span>
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="rounded-sm border border-rose-200/80 bg-[#FBF2F3]/60 p-5 lg:col-span-5"
        >
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1E191B]">
            Write a Review
          </p>

          <div className="mt-3 flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((starVal) => (
              <button
                key={starVal}
                type="button"
                onClick={() => setRating(starVal)}
                aria-label={`Rate ${starVal} stars`}
                className="cursor-pointer p-0.5"
              >
                <Star
                  className={`h-4 w-4 ${
                    starVal <= rating
                      ? "fill-amber-400 text-amber-400"
                      : "text-rose-200"
                  }`}
                />
              </button>
            ))}
          </div>

          <input
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Your name (optional)"
            className="mt-3 h-10 w-full rounded-sm border border-rose-200 bg-white px-3 text-xs text-[#1E191B] outline-none focus:border-[#1E191B]"
          />

          <textarea
            rows={3}
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="How did the shade, finish, or wear feel?"
            className="mt-3 w-full rounded-sm border border-rose-200 bg-white p-3 text-xs text-[#1E191B] outline-none focus:border-[#1E191B]"
          />

          {statusMsg && (
            <p className="mt-2 text-xs font-semibold text-rose-900">
              {statusMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-3 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-sm bg-[#1E191B] px-4 text-[10.5px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-rose-900 disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{submitting ? "Posting..." : "Post Review"}</span>
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {verifiedReviews.length === 0 ? (
            <div className="rounded-sm border border-rose-100 bg-[#FBF2F3]/40 p-6 text-xs text-[#6B5B60]">
              No reviews yet. Be the first to share your thoughts on{" "}
              {productName || "this shade"}.
            </div>
          ) : (
            verifiedReviews.map((rev: any, idx: number) => {
              const rVal = Math.max(1, Math.min(5, Number(rev?.rating) || 5));
              return (
                <article
                  key={rev?.id || idx}
                  className="rounded-sm border border-rose-100 bg-white p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#1E191B]">
                        {rev?.authorName || rev?.name || "Verified Buyer"}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF2F3] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-rose-900">
                        <CheckCircle2 className="h-3 w-3" />
                        Verified
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 ${
                            i < rVal
                              ? "fill-amber-400 text-amber-400"
                              : "text-rose-200"
                          }`}
                        />
                      ))}
                    </span>
                  </div>
                  {(rev?.comment || rev?.body) && (
                    <p className="mt-2 text-xs leading-relaxed text-[#5C4E53]">
                      {rev.comment || rev.body}
                    </p>
                  )}
                  {rev?.createdAt && (
                    <p className="mt-2 text-[10.5px] text-[#8D7A80]">
                      {formatDate(rev.createdAt)}
                    </p>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductReviewsSection; 