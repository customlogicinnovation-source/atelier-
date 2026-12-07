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

  const handleClick = () => {
    onSelect?.(subcategory.slug);

    if (typeof window !== "undefined") {
      const headerEl =
        document.querySelector<HTMLElement>("header.sticky") ||
        document.querySelector<HTMLElement>("header");
      const headerHeight = headerEl
        ? Math.round(headerEl.getBoundingClientRect().height)
        : 0;

      const sectionEl =
        document.querySelector<HTMLElement>("section.min-h-screen") ||
        document.querySelector<HTMLElement>("main");

      if (sectionEl) {
        const top =
          sectionEl.getBoundingClientRect().top +
          window.scrollY -
          headerHeight -
          12;
        window.scrollTo({
          top: Math.max(0, top),
          behavior: "instant" as ScrollBehavior,
        });
      }
    }
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      className="group relative mx-auto flex w-full max-w-[220px] scroll-mt-[180px] flex-col overflow-hidden rounded-xl border border-line/60 bg-bone-2 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md sm:max-w-[250px] sm:scroll-mt-[220px] sm:rounded-2xl lg:max-w-[280px] lg:scroll-mt-[250px] 2xl:max-w-none"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-100">
        {hasImage ? (
          <img
            src={subcategory.image!}
            alt={subcategory.name}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-stone-200 to-stone-300 font-display text-base font-medium tracking-widest text-stone-600 uppercase sm:text-lg lg:text-xl">
            {initials}
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95" />

        <div className="absolute top-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/85 text-ink opacity-0 backdrop-blur-xs transition-all duration-200 group-hover:opacity-100 sm:top-3 sm:right-3 sm:h-7 sm:w-7">
          <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        </div>

        <div className="absolute inset-x-2.5 bottom-2.5 flex items-end justify-between gap-1.5 sm:inset-x-3 sm:bottom-3 sm:gap-2">
          <span className="truncate font-display text-xs font-medium text-white drop-shadow-sm sm:text-sm 2xl:text-[15px]">
            {subcategory.name}
          </span>
          {typeof subcategory.count === "number" && subcategory.count > 0 && (
            <span className="shrink-0 rounded-full bg-white/20 px-1.5 py-0.5 text-[9.5px] font-medium text-white backdrop-blur-xs sm:px-2 sm:text-[10px]">
              {subcategory.count}
            </span>
          )}
        </div>
      </div>

      {isActive && <div className="h-[2px] w-full bg-ink" />}
    </Link>
  );
}

export default SubcategoryCard;