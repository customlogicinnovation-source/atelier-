// src/templates/fashion/aakar/pages/AakarSubcategoryView.tsx

"use client";

import React from "react";
import { SubcategoryCard } from "../sections/SubcategoryCard";
import type { UICategory, UISubcategory } from "@/lib/store-data";

export interface AakarSubcategoryViewProps {
  base: string;
  category: UICategory;
  subcategories: UISubcategory[];
  onSelectSubcategory: (
    subIdentifier: string,
    e?: React.MouseEvent<HTMLAnchorElement>
  ) => void;
}

export function AakarSubcategoryView({
  base,
  category,
  subcategories,
  onSelectSubcategory,
}: AakarSubcategoryViewProps) {
  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-4 sm:px-6 sm:py-6 lg:px-10 lg:py-5">
      {subcategories.length > 0 ? (
        <div className="grid w-full grid-cols-2 justify-items-start gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 xl:grid-cols-5">
          {subcategories.map((sub, idx) => (
            <div
              key={sub.id || sub.name}
              style={{
                animation: `aakarCardUp 420ms cubic-bezier(0.22,1,0.36,1) ${Math.min(
                  idx * 45,
                  360
                )}ms both`,
              }}
              onClick={(e) => {
                const anchor = (e.target as HTMLElement).closest("a");
                if (anchor) {
                  e.preventDefault();
                }
                onSelectSubcategory(sub.name);
              }}
              className="w-full rounded-2xl transition-transform duration-300 ease-out hover:-translate-y-1"
            >
              <SubcategoryCard
                subcategory={sub}
                base={base}
                categorySlug={category.slug}
                isActive={false}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex animate-[aakarCardUp_360ms_cubic-bezier(0.22,1,0.36,1)_both] flex-col items-center justify-center rounded-2xl border border-stone-200/80 bg-white py-16 text-center shadow-2xs">
          <p className="font-display text-base font-medium text-stone-700">
            No subcategories in {category.name}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Select another category in the header to view its subcategories.
          </p>
        </div>
      )}
    </div>
  );
}

export default AakarSubcategoryView;