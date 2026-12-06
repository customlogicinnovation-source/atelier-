// src/templates/beauty/roop/sections/FeaturedDrops.tsx

"use client";

import React from "react";
import Link from "next/link";
import type { UIProduct } from "@/lib/store-data";
import { ProductCard } from "../ui/ProductCard";

export function RoopFeaturedDrops({
  base,
  products = [],
  stockMap = {},
  discounts = [],
  eyebrow = "BEST SELLERS",
  heading = "Loved By",
  emphasis = "Thousands",
}: {
  base: string;
  products: UIProduct[];
  stockMap?: Record<string, number>;
  discounts?: any[];
  eyebrow?: string;
  heading?: string;
  emphasis?: string;
}) {
  const list = Array.isArray(products) ? products.slice(0, 6) : [];
  if (list.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6D75]">
            {eyebrow}
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#1E191B] sm:text-4xl">
            {heading}{" "}
            {emphasis && (
              <span className="italic font-normal text-[#3B3034]">
                {emphasis}
              </span>
            )}
          </h2>
        </div>

        <Link
          href={`${base}?page=products`}
          className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#1E191B] transition hover:text-rose-800"
        >
          VIEW ALL →
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
        {list.map((prod: any, idx: number) => (
          <ProductCard
            key={prod.id}
            product={prod}
            base={base}
            index={idx}
            priority={idx < 3}
            stock={stockMap[String(prod.id)] ?? prod?.stock ?? prod?.inventory}
            discounts={discounts}
          />
        ))}
      </div>
    </section>
  );
}

export default RoopFeaturedDrops;