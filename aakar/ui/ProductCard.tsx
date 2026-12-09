// src/templates/fashion/aakar/ui/ProductCard.tsx

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Heart, ShoppingBag, SlidersHorizontal, Eye } from "lucide-react";
import { useCart } from "@/components/cart";
import { useWishlist } from "@/components/wishlist";
import { useStockContext } from "@/components/stock";
import { formatMoney } from "@/lib/format";
import { resolveProductPrice } from "@/lib/discount/discount";
import { getSwatchHex, isColorOption } from "@/components/variation/beauty-shades";
import type { UIProduct } from "@/lib/store-data";
import { ProductCardRating } from "../sections/ProductCardRating";

const CARD_PALETTES = [
  {
    topBg: "#F39C00",
    medallionBg: "#FDE2C8",
    medallionText: "#0B3253",
    haloBg: "#FDE2C8",
    dotActive: "#F39C00",
    ctaBg: "#0B3253",
    glassAccent: "#F39C00",
  },
  {
    topBg: "#009EB0",
    medallionBg: "#FDD7CC",
    medallionText: "#0B3253",
    haloBg: "#FDD7CC",
    dotActive: "#009EB0",
    ctaBg: "#0B3253",
    glassAccent: "#009EB0",
  },
  {
    topBg: "#F28B9C",
    medallionBg: "#FDE2C8",
    medallionText: "#0B3253",
    haloBg: "#FDE2C8",
    dotActive: "#F28B9C",
    ctaBg: "#0B3253",
    glassAccent: "#F28B9C",
  },
  {
    topBg: "#C87D4B",
    medallionBg: "#F6E7D8",
    medallionText: "#141210",
    haloBg: "#F6E7D8",
    dotActive: "#C87D4B",
    ctaBg: "#141210",
    glassAccent: "#C87D4B",
  },
];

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
  const [cardHovered, setCardHovered] = useState(false);
  const [adding, setAdding] = useState(false);

  const href = `${base}?page=product&product=${product.slug || product.id}`;
  const palette = CARD_PALETTES[index % CARD_PALETTES.length];
  const liquidFilterId = `aakar-liquid-glass-${String(product.id).replace(
    /[^a-zA-Z0-9_-]/g,
    ""
  )}-${index}`;

  const { hasVariants, minVariantPrice, hasTieredPricing, swatchColors } =
    useMemo(() => {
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
      let highestPrice = lowestPrice;
      const seenColors = new Set<string>();
      const colors: Array<{
        label: string;
        hex: string;
        image?: string;
        price?: number;
      }> = [];

      rawVariants.forEach((v: any) => {
        if (!v || v?.name === "__SIZE_GUIDE__") return;
        const p = Number(v.price);
        if (p > 0) {
          if (lowestPrice === 0 || p < lowestPrice) lowestPrice = p;
          if (p > highestPrice) highestPrice = p;
        }

        const vImg = extractFirstImage(v);
        const opts =
          v?.options && typeof v.options === "object" && !Array.isArray(v.options)
            ? v.options
            : {};

        Object.entries(opts).forEach(([k, val]) => {
          const cleanVal = String(val ?? "").trim();
          if (!cleanVal || !isColorOption(k)) return;
          const keyLower = cleanVal.toLowerCase();
          if (!seenColors.has(keyLower)) {
            seenColors.add(keyLower);
            colors.push({
              label: cleanVal,
              hex: getSwatchHex(cleanVal, v?.hex),
              image: vImg || undefined,
              price: p > 0 ? p : undefined,
            });
          } else {
            const existing = colors.find(
              (c) => c.label.toLowerCase() === keyLower
            );
            if (existing && !existing.image && vImg) {
              existing.image = vImg;
            }
          }
        });
      });

      return {
        hasVariants: rawVariants.length > 0,
        minVariantPrice: lowestPrice,
        hasTieredPricing: highestPrice > lowestPrice,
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
    selectedColorIndex !== null ? swatchColors[selectedColorIndex] : null;

  const basePriceForCalc =
    activeSwatch?.price && activeSwatch.price > 0
      ? activeSwatch.price
      : minVariantPrice;

  const discount = resolveProductPrice(
    { id: product.id, category: product.category, price: basePriceForCalc },
    discounts
  );

  const displayPrice = discount?.finalPrice ?? basePriceForCalc;
  const originalPrice = discount?.originalPrice ?? product.compareAt;

  const hasSale =
    !!discount ||
    (!!product.compareAt &&
      Number(product.compareAt) > Number(basePriceForCalc));
  const percentOff =
    discount?.percentOff ??
    (hasSale && product.compareAt
      ? Math.round(
          (1 - Number(basePriceForCalc) / Number(product.compareAt)) * 100
        )
      : 0);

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

  const actualImg = (activeSwatch?.image || product.image || "").trim();

  const hoverRelevantImg = useMemo(() => {
    if (!cardHovered) return actualImg;

    if (secondaryImage && secondaryImage !== actualImg) {
      return secondaryImage;
    }

    if (swatchColors.length > 1) {
      const currentIdx = selectedColorIndex ?? -1;
      for (let offset = 1; offset <= swatchColors.length; offset++) {
        const candidate =
          swatchColors[(currentIdx + offset) % swatchColors.length];
        if (candidate?.image && candidate.image.trim() !== actualImg) {
          return candidate.image.trim();
        }
      }
    }

    return actualImg;
  }, [cardHovered, actualImg, secondaryImage, swatchColors, selectedColorIndex]);

  const shownImg = hoverRelevantImg || actualImg;

  const subtitleText =
    product.description ||
    `${product.category || "Aakar Edit"} — crafted for modern elegance.`;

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
  const showViewProduct = hasVariants && !activeSwatch && !isCompletelySoldOut;

  return (
    <article
      onMouseEnter={() => setCardHovered(true)}
      onMouseLeave={() => setCardHovered(false)}
      style={{
        animation: `aakarCardUp 520ms cubic-bezier(0.22,1,0.36,1) ${Math.min(
          index * 60,
          450
        )}ms both`,
      }}
      className="group relative flex h-full flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_14px_34px_-18px_rgba(20,18,16,0.22)] transition-all duration-500 ease-out hover:-translate-y-2 hover:shadow-[0_26px_55px_-20px_rgba(20,18,16,0.3)]"
    >
      {/* SVG Liquid Glass Filter Definition */}
      <svg
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
        aria-hidden="true"
      >
        <defs>
          <filter
            id={liquidFilterId}
            x="-15%"
            y="-15%"
            width="130%"
            height="130%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.015 0.045"
              numOctaves={2}
              seed={index + 3}
              result="turbulence"
            >
              <animate
                attributeName="baseFrequency"
                dur="8s"
                values="0.012 0.04;0.022 0.06;0.012 0.04"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="turbulence"
              scale="6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* TOP ANGLED COLORED BAND + HEADER + PRICE MEDALLION */}
      <div className="relative px-3 pt-3 pb-4 sm:px-4 sm:pt-4 sm:pb-5">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[78%] transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          style={{
            backgroundColor: palette.topBg,
            clipPath: "polygon(0 0, 100% 0, 100% 68%, 0 100%)",
          }}
        />

        {/* Top Bar: Full Product Name + Subtitle (Left) & Circular Price Badge (Right) */}
        <div className="relative z-10 flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1 pr-1">
            <Link href={href} className="block">
              <h3
                title={product.name}
                className="break-words font-display text-[13.5px] font-black italic uppercase leading-tight tracking-tight text-[#0D2842] transition-transform duration-300 group-hover:translate-x-0.5 sm:text-[15.5px]"
              >
                {product.name}
              </h3>
            </Link>
            <p className="mt-1 line-clamp-2 text-[10px] font-medium leading-snug text-white/95 sm:text-[11px]">
              {subtitleText}
            </p>
          </div>

          {/* Circular Price Medallion */}
          <div
            className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-full text-center shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 sm:h-12 sm:w-12"
            style={{
              backgroundColor: palette.medallionBg,
              color: palette.medallionText,
            }}
          >
            <span className="font-display text-[10px] font-black leading-none tabular-nums sm:text-[11.5px]">
              {formatMoney(displayPrice)}
            </span>
            {hasSale && originalPrice && (
              <span className="mt-0.5 text-[7.5px] font-bold tabular-nums opacity-65 line-through sm:text-[8px]">
                {formatMoney(originalPrice)}
              </span>
            )}
          </div>
        </div>

        {/* CENTERED CIRCULAR PRODUCT FRAME */}
        <div className="relative z-10 mx-auto mt-3 flex items-center justify-center sm:mt-4">
          <span
            className="pointer-events-none absolute h-[140px] w-[140px] translate-x-1 translate-y-1 rounded-full opacity-75 transition-transform duration-500 ease-out group-hover:translate-x-2 group-hover:translate-y-2 sm:h-[160px] sm:w-[160px]"
            style={{ backgroundColor: palette.haloBg }}
          />

          <Link
            href={href}
            className="relative block h-[136px] w-[136px] overflow-hidden rounded-full border-[3px] border-white bg-bone-2 shadow-md transition-transform duration-500 ease-out group-hover:scale-105 sm:h-[156px] sm:w-[156px] sm:border-4"
          >
            {shownImg ? (
              <img
                src={shownImg}
                alt={product.name}
                loading={priority ? "eager" : "lazy"}
                className={`h-full w-full object-cover object-center transition-all duration-500 ease-out ${
                  cardHovered && shownImg !== actualImg ? "scale-105" : ""
                } ${
                  isCompletelySoldOut || isMaxStockReached
                    ? "opacity-60 grayscale-[35%]"
                    : ""
                }`}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[10px] font-bold uppercase tracking-widest text-stone">
                No Image
              </div>
            )}

            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-tr from-transparent via-white/30 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full" />

            {(isCompletelySoldOut || isMaxStockReached) && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/55 backdrop-blur-[1px]">
                <span className="rounded-full bg-white px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-ink">
                  {isCompletelySoldOut ? "Sold Out" : "In Bag"}
                </span>
              </div>
            )}
          </Link>

          {/* Floating Wishlist Button on Circle Rim */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              wish.toggle(String(product.id));
            }}
            aria-label="Toggle wishlist"
            className={`absolute bottom-0 right-[10%] z-20 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white shadow-md transition-all duration-300 active:scale-90 hover:scale-110 sm:bottom-0.5 sm:right-[14%] sm:h-8 sm:w-8 ${
              isWishlisted ? "text-rose-500" : "text-stone hover:text-rose-500"
            }`}
          >
            <Heart
              className={`h-3 w-3 transition-transform duration-200 sm:h-3.5 sm:w-3.5 ${
                isWishlisted ? "scale-110 fill-rose-500" : ""
              }`}
            />
          </button>
        </div>

        {/* Sale / Low Stock / Rating Micro Strip */}
        <div className="relative z-10 mt-2 flex items-center justify-between gap-1 px-1 sm:mt-3">
          <div className="flex flex-wrap items-center gap-1">
            {hasSale && !isCompletelySoldOut && (
              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-wider text-amber-900 sm:px-2 sm:text-[9px]">
                −{percentOff}% OFF
              </span>
            )}
            {isLowStock && (
              <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-wider text-rose-800 sm:px-2 sm:text-[9px]">
                {remainingForUser} left
              </span>
            )}
            {hasTieredPricing && !hasSale && !isLowStock && (
              <span className="text-[8.5px] font-semibold uppercase tracking-wider text-stone sm:text-[9.5px]">
                From {formatMoney(displayPrice)}
              </span>
            )}
          </div>

          <ProductCardRating
            slug={resolvedSlug}
            productId={product.id}
            rating={(product as any)?.rating}
            reviewCount={
              (product as any)?.reviewCount ?? (product as any)?.review_count
            }
          />
        </div>
      </div>

      {/* BOTTOM BAR: Color Dots + Liquid Glass View Product / Add to Cart Button */}
      <div className="mt-auto flex items-center justify-between gap-1.5 border-t border-stone-100 px-3 py-3 sm:px-4 sm:py-3.5">
        <div className="flex min-h-[14px] flex-wrap items-center gap-1.5">
          {swatchColors.map((swatch, idx) => {
            const isDotActive = selectedColorIndex === idx;
            return (
              <button
                key={swatch.label}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedColorIndex((prev) => (prev === idx ? null : idx));
                }}
                aria-label={swatch.label}
                title={swatch.label}
                className={`h-2.5 w-2.5 cursor-pointer rounded-full border border-black/20 transition-all duration-200 sm:h-3 sm:w-3 ${
                  isDotActive
                    ? "scale-125 ring-2 ring-offset-1 ring-ink"
                    : "opacity-85 hover:scale-110 hover:opacity-100"
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}
        </div>

        {showViewProduct ? (
          <Link
            href={href}
            style={
              {
                "--liquid-accent": palette.glassAccent,
                "--liquid-svg-url": `url(#${liquidFilterId})`,
              } as React.CSSProperties
            }
            className="aakar-liquid-pill-btn inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full px-3 text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#0D2842] sm:h-9 sm:gap-1.5 sm:px-4 sm:text-[10px]"
          >
            <span aria-hidden="true" className="aakar-liquid-caustic" />
            <Eye
              className="relative z-10 h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5"
              style={{ color: palette.glassAccent }}
            />
            <span className="relative z-10">View Product</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isCompletelySoldOut || isMaxStockReached || adding}
            style={
              {
                "--cta-ring": palette.glassAccent,
              } as React.CSSProperties
            }
            className="aakar-cart-glass-btn group/btn relative inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 overflow-hidden rounded-full px-3 text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#0D2842] shadow-xs transition-all duration-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 sm:h-9 sm:gap-1.5 sm:px-4 sm:text-[10px]"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full" />

            {hasVariants && !activeSwatch ? (
              <SlidersHorizontal
                className="relative h-3 w-3 shrink-0"
                style={{ color: palette.glassAccent }}
              />
            ) : (
              <ShoppingBag className="relative h-3 w-3 shrink-0" />
            )}

            <span className="relative">
              {adding
                ? "Adding..."
                : isCompletelySoldOut
                  ? "Sold Out"
                  : isMaxStockReached
                    ? "In Bag"
                    : "Add"}
            </span>
          </button>
        )}
      </div>

      {/* CSS STYLES FOR LIQUID GLASS PILL & GLASSMORPHIC BUTTONS */}
      <style jsx global>{`
        .aakar-liquid-pill-btn {
          --liquid-accent: #c87d4b;
          position: relative;
          overflow: hidden;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.65) 0%,
            rgba(255, 255, 255, 0.25) 100%
          );
          backdrop-filter: blur(14px) saturate(185%);
          -webkit-backdrop-filter: blur(14px) saturate(185%);
          border: 1px solid rgba(255, 255, 255, 0.9);
          box-shadow:
            0 8px 20px -8px rgba(13, 40, 66, 0.25),
            0 0 0 1px color-mix(in srgb, var(--liquid-accent) 35%, transparent),
            inset 0 1px 0 rgba(255, 255, 255, 0.92);
          transition:
            transform 280ms cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 280ms ease,
            border-color 280ms ease;
        }

        .aakar-liquid-caustic {
          position: absolute;
          inset: -25%;
          border-radius: 9999px;
          background: radial-gradient(
            circle at 30% 35%,
            rgba(255, 255, 255, 0.85),
            color-mix(in srgb, var(--liquid-accent) 28%, transparent) 55%,
            transparent 75%
          );
          filter: var(--liquid-svg-url);
          opacity: 0.72;
          pointer-events: none;
          transition: transform 450ms ease, opacity 350ms ease;
        }

        .aakar-liquid-pill-btn:hover {
          transform: translateY(-1.5px) scale(1.03);
          border-color: #ffffff;
          box-shadow:
            0 12px 24px -8px rgba(13, 40, 66, 0.34),
            0 0 0 1.5px color-mix(in srgb, var(--liquid-accent) 58%, transparent),
            inset 0 1px 0 #ffffff;
        }

        .aakar-liquid-pill-btn:hover .aakar-liquid-caustic {
          transform: scale(1.12) translateX(4px);
          opacity: 0.95;
        }

        .aakar-liquid-pill-btn:active {
          transform: scale(0.96);
        }

        .aakar-cart-glass-btn {
          --cta-ring: #c87d4b;
          position: relative;
          overflow: hidden;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.56) 0%,
            rgba(255, 255, 255, 0.24) 100%
          );
          backdrop-filter: blur(14px) saturate(180%);
          -webkit-backdrop-filter: blur(14px) saturate(180%);
          border: 1px solid rgba(255, 255, 255, 0.85);
          box-shadow:
            0 6px 18px -6px rgba(13, 40, 66, 0.24),
            0 0 0 1px color-mix(in srgb, var(--cta-ring) 32%, transparent),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
          transition:
            transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 260ms ease,
            border-color 260ms ease,
            background 260ms ease;
        }

        .aakar-cart-glass-btn::before {
          content: "";
          position: absolute;
          inset: 0;
          transform: translateX(-120%) skewX(-20deg);
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.65),
            transparent
          );
          transition: transform 650ms cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }

        .aakar-cart-glass-btn:hover:not(:disabled) {
          transform: translateY(-1.5px) scale(1.03);
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.78) 0%,
            rgba(255, 255, 255, 0.42) 100%
          );
          border-color: #ffffff;
          box-shadow:
            0 10px 24px -6px rgba(13, 40, 66, 0.32),
            0 0 0 1.5px color-mix(in srgb, var(--cta-ring) 55%, transparent),
            inset 0 1px 0 #ffffff;
        }

        .aakar-cart-glass-btn:hover::before {
          transform: translateX(180%) skewX(-20deg);
        }

        .aakar-cart-glass-btn:active:not(:disabled) {
          transform: scale(0.96);
        }

        .aakar-cart-glass-btn:disabled {
          filter: grayscale(0.4);
        }
      `}</style>
    </article>
  );
}

export default ProductCard;