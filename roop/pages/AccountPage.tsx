// src/templates/beauty/roop/pages/AccountPage.tsx

"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Package, User } from "lucide-react";
import { useWishlist } from "@/components/wishlist";
import { useCart } from "@/components/cart";
import type { UIProduct } from "@/lib/store-data";
import { ProductCard } from "../ui/ProductCard";
import { EmptyState } from "../ui/primitives";

export function RoopAccountPage({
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
  const { lines } = useCart();
  const [activeTab, setActiveTab] = useState<"wishlist" | "bag" | "profile">(
    "wishlist"
  );

  const wishlistedProducts = useMemo(() => {
    const ids = new Set((wish?.ids || []).map(String));
    return (products || []).filter((p: any) => ids.has(String(p?.id)));
  }, [wish?.ids, products]);

  const bagItems = Array.isArray(lines) ? lines : [];

  return (
    <section className="min-h-screen bg-white px-4 py-8 text-[#1E191B] sm:px-6 lg:px-10 lg:py-12">
      <div className="mx-auto max-w-[1440px]">
        <div className="border-b border-rose-100 pb-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6D75]">
            ROOP BEAUTY MEMBER
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#1E191B]">
            My Account &amp; Wishlist
          </h1>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("wishlist")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
              activeTab === "wishlist"
                ? "bg-[#1E191B] text-white"
                : "border border-rose-200 bg-[#FBF2F3] text-[#1E191B]"
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            <span>Wishlist ({wishlistedProducts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("bag")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
              activeTab === "bag"
                ? "bg-[#1E191B] text-white"
                : "border border-rose-200 bg-[#FBF2F3] text-[#1E191B]"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Bag ({bagItems.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
              activeTab === "profile"
                ? "bg-[#1E191B] text-white"
                : "border border-rose-200 bg-[#FBF2F3] text-[#1E191B]"
            }`}
          >
            <User className="h-3.5 w-3.5" />
            <span>Beauty Profile</span>
          </button>
        </div>

        <div className="mt-8">
          {activeTab === "wishlist" && (
            <>
              {wishlistedProducts.length === 0 ? (
                <EmptyState
                  icon={<Heart className="h-6 w-6" strokeWidth={1.5} />}
                  title="No saved shades yet"
                  body="Tap the heart icon on any lip gloss, lipstick, or kit to save it here."
                  action={{ label: "Browse Beauty", href: `${base}?page=products` }}
                />
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  {wishlistedProducts.map((prod: any, i: number) => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      base={base}
                      index={i}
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
            </>
          )}

          {activeTab === "bag" && (
            <div className="rounded-sm border border-rose-200/70 bg-[#FBF2F3] p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Package className="h-4 w-4 text-[#7D4F5D]" />
                  <span>Active items in bag: {bagItems.length}</span>
                </div>
                <Link
                  href={`${base}?page=cart`}
                  className="rounded-sm bg-[#1E191B] px-4 py-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white"
                >
                  Open Full Bag
                </Link>
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="max-w-lg rounded-sm border border-rose-200/70 bg-[#FBF2F3] p-6 text-xs text-[#5C4E53]">
              <p className="font-bold uppercase tracking-[0.14em] text-[#1E191B]">
                Roop Beauty Insider
              </p>
              <p className="mt-2 leading-relaxed">
                Your saved shades, bag items, and preferences sync smoothly across
                your storefront session.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default RoopAccountPage;