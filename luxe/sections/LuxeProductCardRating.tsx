"use client";

import { useEffect, useMemo, useState } from "react";
import { Star } from "lucide-react";
import { API_ENDPOINTS } from "@/lib/constants/api-endpoints";

export interface LuxeProductCardRatingProps {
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

export function LuxeProductCardRating({
  slug,
  productId,
  rating,
  reviewCount,
  size = "sm",
}: LuxeProductCardRatingProps) {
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
      return { finalRating: liveStats.avg, finalCount: liveStats.count };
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
      className={`group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-300/60 bg-gradient-to-r from-[#fdfaf3] via-white to-[#fbf6ec] px-2 py-0.5 shadow-[0_1px_0_rgba(0,0,0,0.03)] ring-1 ring-white/60 transition hover:border-amber-400/80 hover:shadow-[0_2px_8px_-4px_rgba(180,120,20,0.35)] ${
        size === "md" ? "gap-2 px-2.5 py-1" : ""
      }`}
      title={`${clampedRating.toFixed(1)} out of 5 (${finalCount} ${
        finalCount === 1 ? "review" : "reviews"
      })`}
    >
      {/* serif numeral — reads as a boutique seal */}
      <span
        className={`font-serif font-semibold leading-none tracking-tight text-amber-900 ${
          size === "md" ? "text-[12px]" : "text-[11px]"
        }`}
      >
        {clampedRating.toFixed(1)}
      </span>

      <span className="h-3 w-px bg-amber-300/50" aria-hidden />

      <div className="flex items-center gap-[1.5px]">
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
              {/* track star — muted champagne */}
              <Star
                className={`${starClass} fill-amber-100/70 text-amber-200/90`}
              />
              {/* filled overlay — warm gold with faint glow */}
              {fillPercent > 0 && (
                <span
                  className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden"
                  style={{ width: `${fillPercent}%` }}
                >
                  <Star
                    className={`${starClass} fill-amber-400 text-amber-400 drop-shadow-[0_0_2px_rgba(251,191,36,0.45)]`}
                  />
                </span>
              )}
            </span>
          );
        })}
      </div>

      <span
        className={`leading-none text-stone/90 ${
          size === "md" ? "text-[11px]" : "text-[10px]"
        }`}
      >
        <span className="font-light">·</span>{" "}
        <span className="font-medium">{finalCount}</span>
      </span>
    </div>
  );
}

export default LuxeProductCardRating;