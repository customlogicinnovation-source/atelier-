// src/components/ProductCard.tsx
"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Heart, Plus, Settings2, Star } from "lucide-react";
import { useCart } from "@/components/cart";
import { useWishlist } from "@/components/wishlist";
import { useStockContext } from "@/components/stock";
import { formatMoney } from "@/lib/format";
import { resolveProductPrice } from "@/lib/discount/discount";
import type { UIProduct } from "@/lib/store-data";
import { ProductCardRating } from "../sections/ProductCardRating";
export function ProductCard({
  product,
  base,
  index,
  priority = false,
  stock: explicitStock,
  discounts = [],
}: {
  product: UIProduct;
  base: string;
  index?: number;
  priority?: boolean;
  stock?: number;
  discounts?: any[];
}) {
  const router = useRouter();
  const { lines } = useCart();
  const wish = useWishlist();
  const stockCtx = useStockContext();

  const href = `${base}?page=product&product=${product.slug || product.id}`;

  // ⭐ 1. MIN PRICE & VARIANT COUNT
  const { hasVariants, minVariantPrice, hasTieredPricing } = useMemo(() => {
    let rawVariants =
      (product as any)?.variantCombinations || (product as any)?.variants || [];

    if (typeof rawVariants === "string") {
      try {
        rawVariants = JSON.parse(rawVariants);
      } catch {
        rawVariants = [];
      }
    }
    if (!Array.isArray(rawVariants)) rawVariants = [];

    let lowestPrice = Number(product.price) || 0;
    let highestPrice = lowestPrice;

    rawVariants.forEach((v: any) => {
      const p = Number(v.price);
      if (p > 0) {
        if (lowestPrice === 0 || p < lowestPrice) lowestPrice = p;
        if (p > highestPrice) highestPrice = p;
      }
    });

    return {
      hasVariants: rawVariants.length > 0,
      minVariantPrice: lowestPrice,
      hasTieredPricing: highestPrice > lowestPrice,
    };
  }, [product]);

const resolvedSlug = useMemo(
  () =>
    String(base || "")
      .replace(/^\/store\//i, "")
      .replace(/^\/+/, "")
      .split("/")[0]
      .split("?")[0]
      .trim(),
  [base]
);


  // ⭐ 2. SECONDARY HOVER IMAGE
  const secondaryImage = useMemo(() => {
    const p: any = product;
    const candidates = p?.additionalImages ?? p?.galleryImages ?? p?.images ?? [];
    let arr: any[] = [];
    if (Array.isArray(candidates)) arr = candidates;
    else if (typeof candidates === "string") {
      try {
        arr = JSON.parse(candidates);
      } catch {}
    }
    for (const item of arr) {
      const url = typeof item === "string" ? item : item?.url;
      if (url && url !== product.image) return url;
    }
    return null;
  }, [product]);

  const discount = resolveProductPrice(
    { id: product.id, category: product.category, price: minVariantPrice },
    discounts
  );

  const displayPrice = discount?.finalPrice ?? minVariantPrice;
  const originalPrice = discount?.originalPrice ?? product.compareAt;

  const hasSale =
    !!discount ||
    (!!product.compareAt && Number(product.compareAt) > Number(minVariantPrice));
  const percentOff =
    discount?.percentOff ??
    (hasSale && product.compareAt
      ? Math.round((1 - Number(minVariantPrice) / Number(product.compareAt)) * 100)
      : 0);

  // 🔥 Direct parent Stock
  let effectiveStock = 0;
  if (explicitStock !== undefined) {
    effectiveStock = explicitStock;
  } else if (stockCtx?.stockMap?.[String(product.id)] !== undefined) {
    effectiveStock = stockCtx.stockMap[String(product.id)];
  } else if ((product as any).stock !== undefined) {
    effectiveStock = Number((product as any).stock);
  } else if (product.inventory !== undefined) {
    effectiveStock = Number(product.inventory);
  }

  const isCompletelySoldOut = effectiveStock <= 0;

  const cartQty = useMemo(() => {
    return (lines || []).reduce((sum: number, l: any) => {
      if (String(l.productId) === String(product.id))
        return sum + (Number(l.qty) || 0);
      return sum;
    }, 0);
  }, [lines, product.id]);

  const remainingForUser = Math.max(0, effectiveStock - cartQty);
  const isMaxStockReached = !isCompletelySoldOut && cartQty >= effectiveStock;
  const isLowStock =
    !isCompletelySoldOut &&
    !isMaxStockReached &&
    remainingForUser <= 3 &&
    remainingForUser > 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isCompletelySoldOut || isMaxStockReached) return;
    router.push(href);
  };

  const isWishlisted = wish.has(String(product.id));

  return (
    <article className="group relative flex flex-col">
      {/* Image Container */}
      <div className="relative overflow-hidden rounded-2xl border border-line/60 bg-bone-2">
        <Link href={href}>
          <div className="relative aspect-[4/5] overflow-hidden">
            {product.image ? (
              <>
                <img
                  src={product.image}
                  alt={product.name}
                  loading={priority ? "eager" : "lazy"}
                  className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ${
                    secondaryImage
                      ? "group-hover:opacity-0 group-hover:scale-105"
                      : "group-hover:scale-105"
                  } ${
                    isCompletelySoldOut || isMaxStockReached
                      ? "opacity-60 grayscale-[30%]"
                      : ""
                  }`}
                />
                {secondaryImage && (
                  <img
                    src={secondaryImage}
                    alt={`${product.name} alternate view`}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover object-center opacity-0 scale-105 transition-all duration-700 group-hover:opacity-100 group-hover:scale-100"
                  />
                )}
              </>
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-stone">
                No Image
              </div>
            )}

            {isCompletelySoldOut && (
              <div className="absolute inset-0 flex items-center justify-center bg-bone/75 backdrop-blur-[2px]">
                <span className="rounded-md border border-ink bg-white/95 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-ink shadow-xs">
                  Sold Out
                </span>
              </div>
            )}
          </div>
        </Link>

        {/* Top-Left Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5 z-10">
          {hasSale && !isCompletelySoldOut && (
            <span className="rounded-md bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
              −{percentOff}%
            </span>
          )}
          {isLowStock && (
            <span className="rounded-md bg-ink/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-xs">
              Only {remainingForUser} left
            </span>
          )}
        </div>

        {/* Wishlist Heart Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            wish.toggle(String(product.id));
          }}
          aria-label="Toggle wishlist"
          className={`absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-200 cursor-pointer ${
            isWishlisted
              ? "border-accent/30 bg-white text-accent opacity-100 shadow-sm"
              : "border-black/5 bg-white/85 text-ink opacity-0 backdrop-blur-md group-hover:opacity-100 hover:bg-white"
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${isWishlisted ? "fill-accent" : ""}`} />
        </button>

        {/* Bottom Glassmorphic Quick Action Bar */}
        {!isCompletelySoldOut && !isMaxStockReached ? (
          <button
            type="button"
            onClick={handleQuickAdd}
            className="absolute inset-x-3 bottom-3 z-10 flex h-10 translate-y-1 items-center justify-center gap-2 rounded-xl bg-ink/95 text-[11px] font-bold uppercase tracking-[0.14em] text-white opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-accent cursor-pointer"
          >
            {hasVariants ? (
              <>
                <Settings2 className="h-3.5 w-3.5" /> Select Options
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" /> Quick View
              </>
            )}
          </button>
        ) : (
          <div className="absolute inset-x-3 bottom-3 z-10 flex h-9 items-center justify-center rounded-xl bg-stone/70 text-[10px] font-bold uppercase tracking-[0.16em] text-white opacity-0 backdrop-blur-xs transition group-hover:opacity-100">
            Out of Stock
          </div>
        )}
      </div>

      {/* Metadata Footer */}
      <div className="mt-3.5 flex flex-col gap-1 px-0.5">
      <div className="flex items-center justify-between gap-2">
  <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-stone">
    {product.category}
  </p>
  <ProductCardRating
    slug={resolvedSlug}
    productId={product.id}
    rating={(product as any)?.rating}
    reviewCount={
      (product as any)?.reviewCount ?? (product as any)?.review_count
    }
  />
</div>

        <Link href={href}>
          <h3 className="truncate text-[14.5px] font-medium text-ink transition-colors group-hover:text-accent">
            {product.name}
          </h3>
        </Link>

        <div className="mt-0.5 flex items-baseline gap-2">
          {hasTieredPricing && (
            <span className="text-[11px] font-medium text-stone">From</span>
          )}
          <span className="text-[15px] font-bold text-ink">
            {formatMoney(displayPrice)}
          </span>
          {hasSale && originalPrice && (
            <span className="text-[12px] text-stone line-through">
              {formatMoney(originalPrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

