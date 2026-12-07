"use client";

import { Star } from "lucide-react";

export interface ProductCardRatingProps {
  slug?: string;
  productId?: string | number;
  rating?: number | null;
  reviewCount?: number | null;
  size?: "sm" | "md";
}

export function ProductCardRating({
  rating,
  reviewCount,
  size = "sm",
}: ProductCardRatingProps) {
  const avg = Number(rating ?? 0);
  const count = Number(reviewCount ?? 0);

  if (!(avg > 0 && count > 0)) {
    return null;
  }

  const clampedRating = Math.min(5, Math.max(0, avg));
  const starClass = size === "md" ? "h-3 w-3" : "h-2.5 w-2.5";

  return (
    <div
      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-amber-200/70 bg-amber-50/90 px-1.5 py-0.5"
      title={`${clampedRating.toFixed(1)} out of 5 (${count} ${
        count === 1 ? "review" : "reviews"
      })`}
    >
      <span
        className={`font-bold leading-none text-amber-950 ${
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
        className={`font-medium leading-none text-stone ${
          size === "md" ? "text-[10.5px]" : "text-[10px]"
        }`}
      >
        ({count})
      </span>
    </div>
  );
}

export default ProductCardRating;