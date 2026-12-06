// src/templates/beauty/roop/sections/SubcategoryCard.tsx

"use client";

import React from "react";
import Link from "next/link";
import type { UISubcategory } from "@/lib/store-data";

function slugifyVal(val: string): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function SubcategoryCard({
  base,
  categorySlug,
  subcategory,
  onSelect,
}: {
  base?: string;
  categorySlug?: string;
  subcategory: UISubcategory & Record<string, any>;
  onSelect?: (subIdentifier: string) => void;
}) {
  const subSlug = slugifyVal(subcategory?.slug || subcategory?.name || "");
  const catSlug = slugifyVal(
    categorySlug || subcategory?.categorySlug || subcategory?.category || ""
  );
  const title = String(subcategory?.name || subSlug).toUpperCase();
  const href = `${base || ""}?page=collection&category=${encodeURIComponent(
    catSlug
  )}&subcategory=${encodeURIComponent(subSlug)}`;

  const cardInner = (
    <>
      <div className="p-4 pb-3 text-left">
        <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#1E191B]">
          {title}
        </h3>
        <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-[#6B5B60]">
          {subcategory?.description ||
            "Rich pigment, velvet comfort, and radiant shine."}
        </p>
        <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#1E191B] transition group-hover:text-rose-800">
          <span>SHOP NOW</span>
          <span>→</span>
        </span>
      </div>

      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F8EAEC]">
        {subcategory?.image ? (
          <img
            src={subcategory.image}
            alt={subcategory?.name || title}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[10px] font-bold uppercase tracking-widest text-[#8D7A80]">
            {title}
          </div>
        )}
      </div>
    </>
  );

  if (onSelect) {
    return (
      <button
        type="button"
        onClick={() => onSelect(subcategory?.name || subSlug)}
        className="group flex w-full cursor-pointer flex-col justify-between overflow-hidden rounded-sm border border-rose-100 bg-white transition hover:border-rose-300"
      >
        {cardInner}
      </button>
    );
  }

  return (
    <Link
      href={href}
      className="group flex flex-col justify-between overflow-hidden rounded-sm border border-rose-100 bg-white transition hover:border-rose-300"
    >
      {cardInner}
    </Link>
  );
}

export default SubcategoryCard;