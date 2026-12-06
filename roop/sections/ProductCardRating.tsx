// src/templates/beauty/roop/sections/ProductCardRating.tsx

"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { API_ENDPOINTS } from "@/lib/constants/api-endpoints";

export function ProductCardRating({
  slug,
  productId,
  rating,
  reviewCount,
}: {
  slug?: string;
  productId?: string | number;
  rating?: number;
  reviewCount?: number;
}) {
  const [stats, setStats] = useState<{ avg: number; count: number }>(() => {
    const initialAvg = Number(rating || 0);
    const initialCount = Number(reviewCount || 0);
    return {
      avg: initialAvg > 0 ? initialAvg : 0,
      count: initialCount > 0 ? initialCount : 0,
    };
  });

  useEffect(() => {
    const pid = String(productId ?? "").trim();
    const s = String(slug ?? "").trim();
    if (!pid || !s) return;

    let cancelled = false;
    (async () => {
      try {
        const ep =
          typeof (API_ENDPOINTS as any)?.db?.reviews?.list === "function"
            ? (API_ENDPOINTS as any).db.reviews.list(s, pid)
            : `/api/reviews?slug=${encodeURIComponent(s)}&productId=${encodeURIComponent(pid)}`;

        const res = await fetch(ep, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        const rawList = Array.isArray(data?.reviews)
          ? data.reviews
          : Array.isArray(data?.data?.reviews)
            ? data.data.reviews
            : [];

        if (cancelled) return;

        const verified = rawList.filter(
          (r: any) => r?.isVerifiedBuyer !== false && Number(r?.rating || 0) > 0
        );
        if (verified.length === 0) return;

        const avg = Number(
          (
            verified.reduce(
              (sum: number, r: any) => sum + Number(r?.rating || 0),
              0
            ) / verified.length
          ).toFixed(1)
        );
        setStats({ avg, count: verified.length });
      } catch {}
    })();

    return () => {
      cancelled = true;
    };
  }, [slug, productId]);

  if (stats.avg <= 0 || stats.count <= 0) return null;

  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-[#5C4E53] tabular-nums">
      <span className="flex items-center gap-0.5 text-amber-500">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`h-2.5 w-2.5 ${
              i < Math.round(stats.avg)
                ? "fill-amber-400 text-amber-400"
                : "text-rose-200"
            }`}
          />
        ))}
      </span>
      <span>({stats.count})</span>
    </span>
  );
}

export default ProductCardRating;