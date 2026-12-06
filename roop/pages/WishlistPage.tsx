// src/templates/beauty/roop/pages/WishlistPage.tsx

"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Heart, Trash2, ArrowRight } from "lucide-react";
import { useWishlist } from "@/components/wishlist";
import type { UIProduct } from "@/lib/store-data";
import { ProductCard } from "../ui/ProductCard";
import { EmptyState } from "../ui/primitives";

export function RoopWishlistPage({
  base,
  products = [],
  stockMap = {},
  discounts = [],
}: {
  base: string;
  products?: UIProduct[];
  stockMap?: Record<string, number>;
  discounts?: any[];
}) {
  const wish = useWishlist();

  const savedProducts = useMemo(() => {
    const idSet = new Set((wish?.ids || []).map(String));
    return (products || []).filter((p: any) => idSet.has(String(p?.id)));
  }, [wish?.ids, products]);

  return (
    <section className="min-h-screen bg-white px-4 py-10 text-[#1E191B] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rose-100 pb-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6D75]">
              SAVED SHADES &amp; PICKS
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[#1E191B]">
              My Wishlist
            </h1>
          </div>

          {savedProducts.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (typeof wish?.clear === "function") {
                  wish.clear();
                } else {
                  savedProducts.forEach((p: any) => wish.toggle(String(p.id)));
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6B5B60] hover:text-rose-900"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Saved</span>
            </button>
          )}
        </div>

        <div className="mt-8">
          {savedProducts.length === 0 ? (
            <EmptyState
              icon={<Heart className="h-7 w-7" strokeWidth={1.5} />}
              title="Your wishlist is empty"
              body="Save your favourite lip glosses, matte lipsticks, and beauty kits to revisit anytime."
              action={{ label: "Explore Beauty", href: `${base}?page=products` }}
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {savedProducts.map((prod: any, idx: number) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  base={base}
                  index={idx}
                  stock={
                    stockMap[String(prod.id)] ??
                    prod?.stock ??
                    prod?.inventory
                  }
                  discounts={discounts}
                />
              ))}
            </div>
          )}
        </div>

        {savedProducts.length > 0 && (
          <div className="mt-10 flex justify-end">
            <Link
              href={`${base}?page=products`}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1E191B] hover:text-rose-900"
            >
              <span>Continue Exploring</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default RoopWishlistPage;