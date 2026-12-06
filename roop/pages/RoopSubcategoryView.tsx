// src/templates/beauty/roop/pages/RoopSubcategoryView.tsx

"use client";

import React from "react";
import type { UICategory, UISubcategory } from "@/lib/store-data";

function slugifyVal(val: string): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function RoopSubcategoryView({
  category,
  subcategories = [],
  onSelectSubcategory,
}: {
  base?: string;
  category: UICategory;
  subcategories?: UISubcategory[];
  onSelectSubcategory: (subIdentifier: string) => void;
}) {
  if (!subcategories || subcategories.length === 0) {
    return (
      <div className="w-full rounded-sm border border-rose-200/70 bg-[#FBF2F3] p-10 text-center">
        <p className="font-display text-xl font-semibold text-[#1E191B]">
          {category.name}
        </p>
        <p className="mt-1.5 text-xs text-[#6B5B60]">
          No sub-collections available under this category right now.
        </p>
      </div>
    );
  }

  return (
    <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {subcategories.map((sub: any) => {
        const subSlug = slugifyVal(sub.slug || sub.name || "");
        const subTitle = String(sub.name || subSlug).toUpperCase();

        return (
          <div
            key={sub.id || subSlug}
            className="group flex flex-col justify-between overflow-hidden rounded-sm border border-rose-100 bg-white transition hover:border-rose-300"
          >
            <div className="p-4 pb-3">
              <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#1E191B]">
                {subTitle}
              </h2>
              <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-[#6B5B60]">
                {sub.description ||
                  "Explore curated shades, pigments, and textures."}
              </p>
              <button
                type="button"
                onClick={() => onSelectSubcategory(sub.name || subSlug)}
                className="mt-3 inline-flex cursor-pointer items-center gap-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#1E191B] transition hover:text-rose-800"
              >
                <span>SHOP NOW</span>
                <span>→</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onSelectSubcategory(sub.name || subSlug)}
              className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[#F8EAEC]"
            >
              {sub.image ? (
                <img
                  src={sub.image}
                  alt={sub.name || subTitle}
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[10px] font-bold uppercase tracking-widest text-[#8D7A80]">
                  {subTitle}
                </div>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default RoopSubcategoryView;