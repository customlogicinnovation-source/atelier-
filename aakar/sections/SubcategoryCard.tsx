// src/templates/fashion/aakar/sections/SubcategoryCard.tsx

"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { UISubcategory } from "@/lib/store-data";

export function SubcategoryCard({
  subcategory,
  base,
  categorySlug,
  isActive = false,
  onSelect,
}: {
  subcategory: UISubcategory;
  base: string;
  categorySlug?: string;
  isActive?: boolean;
  onSelect?: (subSlug: string) => void;
}) {
  const [imgError, setImgError] = useState(false);

  if (typeof subcategory.count === "number" && subcategory.count <= 0) {
    return null;
  }

  const catSlug = categorySlug || subcategory.slug || "";
  const href = catSlug
    ? `${base}?page=collection&category=${catSlug}&subcategory=${subcategory.slug}`
    : `${base}?page=collection&subcategory=${subcategory.slug}`;

  const initials = (subcategory.name || "SC").substring(0, 2).toUpperCase();
  const hasImage = Boolean(subcategory.image) && !imgError;

  return (
    <Link
      href={href}
      onClick={() => onSelect?.(subcategory.slug)}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-line/70 bg-bone-2 shadow-2xs transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-100">
        {hasImage ? (
          <img
            src={subcategory.image!}
            alt={subcategory.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-stone-200 to-stone-300 font-display text-xl font-medium uppercase tracking-widest text-stone-600">
            {initials}
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95" />

        <div className="absolute right-3 top-3 flex h-7 w-7 translate-y-1 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 backdrop-blur-xs transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-3.5 w-3.5" />
        </div>

        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
          <span className="truncate font-display text-sm font-medium text-white drop-shadow-sm">
            {subcategory.name}
          </span>
          {typeof subcategory.count === "number" && subcategory.count > 0 && (
            <span className="shrink-0 rounded-full border border-white/20 bg-white/15 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs tabular-nums">
              {subcategory.count}
            </span>
          )}
        </div>
      </div>

      {isActive && <div className="h-[2.5px] w-full bg-accent" />}
    </Link>
  );
}

export default SubcategoryCard;