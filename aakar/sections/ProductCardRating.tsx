// src/templates/fashion/aakar/sections/ProductCardRating.tsx

"use client";

import { useEffect, useMemo, useState } from "react";
import { Star } from "lucide-react";
import { API_ENDPOINTS } from "@/lib/constants/api-endpoints";

export interface ProductCardRatingProps {
  slug?: string;
  productId?: string | number;
  rating?: number | null;
  reviewCount?: number | null;
  size?: "sm" | "md";
}

function getReviewsUrl(slug: string, productId: string | number): string {
  const anyEp = API_ENDPOINTS as any;
  if (typeof anyEp?.db?.reviews?.list === "function") {
    return anyEp.db.reviews.list(slug, productId);
  }
  return `/api/reviews?slug=${encodeURIComponent(slug)}&productId=${encodeURIComponent(String(productId))}`;
}

export function ProductCardRating({
  slug,
  productId,
  rating,
  reviewCount,
  size = "sm",
}: ProductCardRatingProps) {
  const propRating = Number(rating ?? 0);
  const propCount = Number(reviewCount ?? 0);

  const [liveStats, setLiveStats] = useState<{
    avg: number;
    count: number;
  } | null>(null);

  useEffect(() => {
    const cleanSlug = String(slug || "").trim();
    const cleanPid = String(productId ?? "").trim();
    if (!cleanSlug || !cleanPid) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(getReviewsUrl(cleanSlug, cleanPid), {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        const list = Array.isArray(data?.reviews)
          ? data.reviews
          : Array.isArray(data?.data?.reviews)
            ? data.data.reviews
            : [];

        if (cancelled) return;

        const verified = list.filter(
          (r: any) => r?.isVerifiedBuyer !== false && Number(r?.rating || 0) > 0
        );
        const count = verified.length;
        const avg =
          count > 0
            ? Number(
                (
                  verified.reduce(
                    (sum: number, r: any) => sum + Number(r?.rating || 0),
                    0
                  ) / count
                ).toFixed(1)
              )
            : 0;

        setLiveStats({ avg, count });
      } catch {
        // Ignore network errors; rely on product props if present
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [slug, productId]);

  const { finalRating, finalCount } = useMemo(() => {
    if (liveStats) {
      return {
        finalRating: liveStats.avg,
        finalCount: liveStats.count,
      };
    }
    return {
      finalRating: propRating > 0 && propCount > 0 ? propRating : 0,
      finalCount: propRating > 0 && propCount > 0 ? propCount : 0,
    };
  }, [liveStats, propRating, propCount]);

  if (!(finalRating > 0 && finalCount > 0)) {
    return null;
  }

  const clampedRating = Math.min(5, Math.max(0, finalRating));
  const starClass = size === "md" ? "h-3 w-3" : "h-2.5 w-2.5";

  return (
    <div
      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200/80 bg-amber-50/90 px-2 py-0.5 shadow-2xs"
      title={`${clampedRating.toFixed(1)} out of 5 (${finalCount} ${
        finalCount === 1 ? "review" : "reviews"
      })`}
    >
      <span
        className={`font-bold leading-none tabular-nums text-amber-950 ${
          size === "md" ? "text-[11px]" : "text-[10.5px]"
        }`}
      >
        {clampedRating.toFixed(1)}
      </span>
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((starIndex) => {
          const fillRatio = Math.min(
            1,
            Math.max(0, clampedRating - (starIndex - 1))
          );
          const fillPercent = Math.round(fillRatio * 100);

          return (
            <span
              key={starIndex}
              className={`relative inline-flex items-center justify-center ${starClass}`}
            >
              <Star
                className={`${starClass} fill-amber-200/40 text-amber-300`}
              />
              {fillPercent > 0 && (
                <span
                  className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden"
                  style={{ width: `${fillPercent}%` }}
                >
                  <Star
                    className={`${starClass} fill-amber-400 text-amber-400`}
                  />
                </span>
              )}
            </span>
          );
        })}
      </div>
      <span
        className={`font-medium leading-none tabular-nums text-stone ${
          size === "md" ? "text-[10.5px]" : "text-[10px]"
        }`}
      >
        ({finalCount})
      </span>
    </div>
  );
}

export default ProductCardRating;