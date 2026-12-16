"use client";

import React from "react";
import { SubcategoryCard } from "../sections/SubcategoryCard";
import type { UICategory, UISubcategory } from "@/lib/store-data";

export interface AtelierSubcategoryViewProps {
  base: string;
  category: UICategory;
  subcategories: UISubcategory[];
  onSelectSubcategory: (
    subIdentifier: string,
    e?: React.MouseEvent<HTMLAnchorElement>
  ) => void;
}

export function AtelierSubcategoryView({
  base,
  category,
  subcategories,
  onSelectSubcategory,
}: AtelierSubcategoryViewProps) {
  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-4 sm:px-6 sm:py-6 lg:px-10 lg:py-5">
      {subcategories.length > 0 ? (
        <div className="grid w-full grid-cols-2 justify-items-start gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 xl:grid-cols-5">
          {subcategories.map((sub) => (
            <div
              key={sub.id || sub.name}
              onClick={(e) => {
                const anchor = (e.target as HTMLElement).closest("a");
                if (anchor) {
                  e.preventDefault();
                }
                onSelectSubcategory(sub.name);
              }}
              className="w-full"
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
        <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200/70 bg-white py-16 text-center">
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

export default AtelierSubcategoryView;