// src/templates/beauty/roop/ui/ProductCard.tsx

"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useCart } from "@/components/cart";
import { useWishlist } from "@/components/wishlist";
import { useStockContext } from "@/components/stock";
import { formatMoney } from "@/lib/format";
import { resolveProductPrice } from "@/lib/discount/discount";
import {
  getSwatchHex,
  getUndertoneLabel,
  isColorOption,
  normalizeShadeToken,
} from "@/components/variation/beauty-shades";
import type { UIProduct } from "@/lib/store-data";
import { ProductCardRating } from "../sections/ProductCardRating";

function extractFirstImage(v: any): string {
  if (!v || typeof v !== "object") return "";
  if (Array.isArray(v.images) && v.images.length > 0) {
    const first = v.images[0];
    const url = typeof first === "string" ? first : first?.url || first?.src;
    if (url && String(url).trim()) return String(url).trim();
  }
  if (v.image) {
    const url =
      typeof v.image === "string" ? v.image : v.image?.url || v.image?.src;
    if (url && String(url).trim()) return String(url).trim();
  }
  return "";
}

export function ProductCard({
  product,
  base,
  index = 0,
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
  const { add, open, lines } = useCart();
  const wish = useWishlist();
  const stockCtx = useStockContext();

  const [selectedColorIndex, setSelectedColorIndex] = useState<number | null>(
    null
  );
  const [hoveredSwatchIndex, setHoveredSwatchIndex] = useState<number | null>(
    null
  );
  const [cardHovered, setCardHovered] = useState(false);
  const [adding, setAdding] = useState(false);

  const href = `${base}?page=product&product=${product.slug || product.id}`;

  const { hasVariants, minVariantPrice, swatchColors } = useMemo(() => {
    let rawVariants =
      (product as any)?.variantCombinations ||
      (product as any)?.variants ||
      [];

    if (typeof rawVariants === "string") {
      try {
        rawVariants = JSON.parse(rawVariants);
      } catch {
        rawVariants = [];
      }
    }
    if (!Array.isArray(rawVariants)) rawVariants = [];

    let lowestPrice = Number(product.price) || 0;
    const seenColors = new Set<string>();
    const colors: Array<{
      label: string;
      hex: string;
      undertone?: string | null;
      image?: string;
      price?: number;
    }> = [];

    rawVariants.forEach((v: any) => {
      if (!v || v?.name === "__SIZE_GUIDE__") return;
      const p = Number(v.price);
      if (p > 0 && (lowestPrice === 0 || p < lowestPrice)) {
        lowestPrice = p;
      }

      const vImg = extractFirstImage(v);
      const opts =
        v?.options && typeof v.options === "object" && !Array.isArray(v.options)
          ? v.options
          : {};

      const explicitUndertone =
        v?.undertone ||
        opts?.undertone ||
        opts?.Undertone ||
        getUndertoneLabel(v?.shade || v?.color || "");

      const explicitHex =
        v?.hex || v?.swatchHex || opts?.hex || opts?.swatchHex || undefined;

      Object.entries(opts).forEach(([k, val]) => {
        const cleanVal = String(val ?? "").trim();
        if (!cleanVal || !isColorOption(k)) return;
        const keyLower = normalizeShadeToken(cleanVal);
        if (!seenColors.has(keyLower)) {
          seenColors.add(keyLower);
          colors.push({
            label: cleanVal,
            hex: getSwatchHex(cleanVal, explicitHex),
            undertone:
              explicitUndertone || getUndertoneLabel(cleanVal) || null,
            image: vImg || undefined,
            price: p > 0 ? p : undefined,
          });
        } else {
          const existing = colors.find(
            (c) => normalizeShadeToken(c.label) === keyLower
          );
          if (existing && !existing.image && vImg) {
            existing.image = vImg;
          }
        }
      });
    });

    if (colors.length === 0 && Array.isArray(product.colors)) {
      product.colors.forEach((cName) => {
        const cleanVal = String(cName || "").trim();
        const keyLower = normalizeShadeToken(cleanVal);
        if (!cleanVal || seenColors.has(keyLower)) return;
        seenColors.add(keyLower);
        colors.push({
          label: cleanVal,
          hex: getSwatchHex(cleanVal),
          undertone: getUndertoneLabel(cleanVal) || null,
        });
      });
    }

    return {
      hasVariants: rawVariants.length > 0,
      minVariantPrice: lowestPrice,
      swatchColors: colors,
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

  const secondaryImage = useMemo(() => {
    const p: any = product;
    const candidates =
      p?.additionalImages ?? p?.galleryImages ?? p?.images ?? [];
    let arr: any[] = [];
    if (Array.isArray(candidates)) arr = candidates;
    else if (typeof candidates === "string") {
      try {
        arr = JSON.parse(candidates);
      } catch {}
    }
    for (const item of arr) {
      const url = typeof item === "string" ? item : item?.url || item?.src;
      if (url && String(url).trim() && String(url).trim() !== product.image) {
        return String(url).trim();
      }
    }
    return null;
  }, [product]);

  const activeSwatch =
    selectedColorIndex !== null
      ? swatchColors[selectedColorIndex]
      : hoveredSwatchIndex !== null
        ? swatchColors[hoveredSwatchIndex]
        : null;

  const basePriceForCalc =
    activeSwatch?.price && activeSwatch.price > 0
      ? activeSwatch.price
      : minVariantPrice;

  const discount = resolveProductPrice(
    { id: product.id, category: product.category, price: basePriceForCalc },
    discounts
  );

  const displayPrice = discount?.finalPrice ?? basePriceForCalc;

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

  const isMaxStockReached = !isCompletelySoldOut && cartQty >= effectiveStock;

  const actualImg = (activeSwatch?.image || product.image || "").trim();
  const shownImg =
    cardHovered && secondaryImage && secondaryImage !== actualImg
      ? secondaryImage
      : actualImg;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isCompletelySoldOut || isMaxStockReached || adding) return;

    if (hasVariants && !activeSwatch) {
      window.location.href = href;
      return;
    }

    try {
      setAdding(true);
      await add(
        {
          productId: String(product.id),
          name: product.name,
          image: actualImg,
          price: Number(displayPrice) || 0,
          category: product.category || "",
          variant: activeSwatch?.label,
          maxStock: effectiveStock,
        },
        1
      );
      setTimeout(() => open(), 250);
    } finally {
      setAdding(false);
    }
  };

  const isWishlisted = wish.has(String(product.id));

  return (
    <article
      onMouseEnter={() => setCardHovered(true)}
      onMouseLeave={() => {
        setCardHovered(false);
        setHoveredSwatchIndex(null);
      }}
      style={{
        animation: `roopCardUp 480ms cubic-bezier(0.22,1,0.36,1) ${Math.min(
          index * 50,
          400
        )}ms both`,
      }}
      className="group flex h-full flex-col bg-white"
    >
      {/* Blush Studio Frame + Gloss Sheen */}
      <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-[#F5EBEE] transition-shadow duration-300 group-hover:shadow-[0_12px_26px_-14px_rgba(142,59,82,0.28)]">
        <Link href={href} className="block h-full w-full">
          {shownImg ? (
            <img
              src={shownImg}
              alt={product.name}
              loading={priority ? "eager" : "lazy"}
              className={`h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105 ${
                isCompletelySoldOut || isMaxStockReached
                  ? "opacity-60 grayscale-[35%]"
                  : ""
              }`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[10px] font-semibold uppercase tracking-widest text-[#8D7A80]">
              No Image
            </div>
          )}
        </Link>

        <div
          className="pointer-events-none absolute inset-0 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[220%]"
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            wish.toggle(String(product.id));
          }}
          aria-label="Toggle wishlist"
          className={`absolute right-2.5 top-2.5 z-10 flex h-7 w-7 cursor-pointer items-center justify-center transition hover:scale-110 ${
            isWishlisted
              ? "text-[#8E3B52]"
              : "text-[#5A494F] hover:text-[#8E3B52]"
          }`}
        >
          <Heart
            className={`h-4 w-4 ${isWishlisted ? "fill-[#8E3B52]" : ""}`}
            strokeWidth={1.6}
          />
        </button>

        {isCompletelySoldOut && (
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 bg-[#1E191B]/85 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
            Sold Out
          </span>
        )}
      </div>

      {/* Product Meta + Dynamic Shade Swatches + ADD TO CART -> */}
      <div className="mt-2.5 flex flex-1 flex-col justify-between">
        <div>
          <Link href={href} className="block">
            <h3 className="break-words text-[12.5px] font-semibold leading-snug text-[#1E191B] transition-colors group-hover:text-[#8E3B52]">
              {product.name}
            </h3>
          </Link>

          <div className="mt-0.5 flex items-center">
            <ProductCardRating
              slug={resolvedSlug}
              productId={product.id}
              rating={(product as any)?.rating}
              reviewCount={
                (product as any)?.reviewCount ?? (product as any)?.review_count
              }
            />
          </div>

          <p className="mt-1 text-[12.5px] font-bold tabular-nums text-[#1E191B]">
            {formatMoney(displayPrice)}
          </p>

          {swatchColors.length > 0 && (
            <div className="mt-1.5 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {swatchColors.map((swatch, idx) => (
                  <button
                    key={swatch.label}
                    type="button"
                    onMouseEnter={() => setHoveredSwatchIndex(idx)}
                    onMouseLeave={() => setHoveredSwatchIndex(null)}
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedColorIndex((prev) =>
                        prev === idx ? null : idx
                      );
                    }}
                    title={
                      swatch.undertone
                        ? `${swatch.label} (${swatch.undertone})`
                        : swatch.label
                    }
                    aria-label={swatch.label}
                    className={`h-3 w-3 cursor-pointer rounded-full border border-black/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.65)] transition ${
                      selectedColorIndex === idx || hoveredSwatchIndex === idx
                        ? "scale-125 ring-1 ring-[#8E3B52] ring-offset-1"
                        : "opacity-85 hover:scale-110 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                ))}
              </div>

              {activeSwatch && (
                <p className="truncate text-[10px] font-medium text-[#6D5D62]">
                  Shade:{" "}
                  <span className="font-semibold text-[#1E191B]">
                    {activeSwatch.label}
                  </span>
                  {activeSwatch.undertone ? ` · ${activeSwatch.undertone}` : ""}
                </p>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isCompletelySoldOut || isMaxStockReached || adding}
          className="mt-2.5 inline-flex w-fit cursor-pointer items-center gap-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#3B3034] transition hover:translate-x-0.5 hover:text-[#8E3B52] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span>
            {adding
              ? "ADDING..."
              : isCompletelySoldOut
                ? "SOLD OUT"
                : isMaxStockReached
                  ? "IN BAG"
                  : "ADD TO CART →"}
          </span>
        </button>
      </div>
    </article>
  );
}

export default ProductCard;