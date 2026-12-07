"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Heart,
  ShoppingBag,
  Check,
  Settings2,
  Eye,
} from "lucide-react";
import { useCart } from "@/components/cart";
import { useWishlist } from "@/components/wishlist";
import { useStockContext } from "@/components/stock";
import { formatMoney } from "@/lib/format";
import { resolveProductPrice } from "@/lib/discount/discount";
import {
  LuxeProductCardRating as ProductCardRating,
} from "../sections/LuxeProductCardRating";
type LuxeProduct = {
  id: string | number;
  slug?: string;
  name: string;
  image?: string | null;
  price: number;
  compareAt?: number | null;
  category?: string;
  subcategory?: string;
  rating?: number | null;
  reviewCount?: number | null;
  stock?: number | null;
  inventory?: number | null;
  variants?: any[] | string | null;
  variantCombinations?: any[] | string | null;
  additionalImages?: any[] | string | null;
  galleryImages?: any[] | string | null;
  images?: any[] | string | null;
};

/* ── helpers ── */
function safeArray<T = any>(v: any): T[] {
  if (Array.isArray(v)) return v;
  if (typeof v === "string") {
    try {
      const p = JSON.parse(v);
      return Array.isArray(p) ? p : [];
    } catch {
      return [];
    }
  }
  return [];
}

function imgUrl(v: any): string {
  return typeof v === "string" ? v : v?.url || "";
}

const COLOR_KEY_RE =
  /^(color|colour|shade|shades|tone|tones|tint|tints|hue|hues|finish|finishes|swatch|swatches)$/i;

const SIZE_KEY_RE = /^(size|sizes|fit|fitting)$/i;

const COLOR_HEX_MAP: Record<string, string> = {
  black: "#18181b",
  white: "#f8fafc",
  grey: "#9ca3af",
  gray: "#9ca3af",
  beige: "#e5dec9",
  cream: "#f3efe6",
  navy: "#1e3a8a",
  blue: "#2563eb",
  red: "#dc2626",
  green: "#16a34a",
  olive: "#556b2f",
  brown: "#78350f",
  tan: "#c29b61",
  pink: "#ec4899",
  maroon: "#7f1d1d",
};

export function LuxeProductCard({
  product,
  base,
  stock: explicitStock,
  discounts = [],
}: {
  product: LuxeProduct;
  base: string;
  stock?: number;
  discounts?: any[];
}) {
  const router = useRouter();
  const { add, lines } = useCart();
  const wish = useWishlist();
  const { stockMap } = useStockContext();
  const [added, setAdded] = useState(false);
  const [activeSwatch, setActiveSwatch] = useState<string | null>(null);
  const [mobileShowAlt, setMobileShowAlt] = useState(false);

  const productId = String(product.id);
  // const href = `${base}?page=product&product=${product.slug || product.id}`;
const href = `${base}?page=product&product=${encodeURIComponent(String(product.id))}`;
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
  /* ── 1. Variants, Swatches, Sizes & Pricing ── */
  const {
    variants,
    hasVariants,
    minPrice,
    hasTiered,
    totalVariantStock,
    colorSwatches,
    availableSizes,
    otherOptions,
  } = useMemo(() => {
    const raw = safeArray(
      product.variantCombinations ?? product.variants
    ).filter((v: any) => v?.name !== "__SIZE_GUIDE__");

    let lowest = Number(product.price) || 0;
    let highest = lowest;
    let stockSum = 0;

    const swatchMap = new Map<
      string,
      { label: string; image: string | null; hex: string | null }
    >();
    const sizeSet = new Set<string>();
    const otherMap = new Map<string, Set<string>>();

    raw.forEach((v: any) => {
      const p = Number(v.price);
      if (p > 0) {
        if (lowest === 0 || p < lowest) lowest = p;
        if (p > highest) highest = p;
      }
      const inv = Number(v.inventory ?? 0);
      if (inv > 0) stockSum += inv;

      if (v?.options && typeof v.options === "object") {
        Object.entries(v.options).forEach(([key, val]) => {
          if (!val) return;
          const label = String(val).trim();
          if (!label) return;

          if (COLOR_KEY_RE.test(key)) {
            const k = label.toLowerCase();
            if (!swatchMap.has(k)) {
              const vImgs = safeArray<any>(v.images);
              swatchMap.set(k, {
                label,
                image: imgUrl(vImgs[0]) || null,
                hex: COLOR_HEX_MAP[k] || null,
              });
            }
          } else if (SIZE_KEY_RE.test(key)) {
            sizeSet.add(label);
          } else {
            const keyName =
              key.charAt(0).toUpperCase() + key.slice(1).toLowerCase();
            if (!otherMap.has(keyName)) otherMap.set(keyName, new Set());
            otherMap.get(keyName)!.add(label);
          }
        });
      }
    });

    const otherOptions: { key: string; values: string[] }[] = [];
    otherMap.forEach((values, key) => {
      otherOptions.push({ key, values: Array.from(values) });
    });

    return {
      variants: raw,
      hasVariants: raw.length > 0,
      minPrice: lowest,
      hasTiered: highest > lowest,
      totalVariantStock: stockSum,
      colorSwatches: Array.from(swatchMap.values()),
      availableSizes: Array.from(sizeSet),
      otherOptions,
    };
  }, [product]);

  /* ── 2. Primary + Secondary Images ── */
  const { primaryImage, secondaryImage } = useMemo(() => {
    const swatchObj = activeSwatch
      ? colorSwatches.find(
          (s) => s.label.toLowerCase() === activeSwatch.toLowerCase()
        )
      : null;

    const baseImg = swatchObj?.image || product.image || "";

    const candidates =
      (product as any).additionalImages ??
      (product as any).galleryImages ??
      (product as any).images ??
      [];
    const arr = safeArray(candidates);

    let altImg: string | null = null;
    for (const item of arr) {
      const url = imgUrl(item);
      if (url && url !== baseImg) {
        altImg = url;
        break;
      }
    }

    if (!altImg) {
      for (const v of variants) {
        const vi = safeArray<any>((v as any).images);
        const url = imgUrl(vi[0]);
        if (url && url !== baseImg) {
          altImg = url;
          break;
        }
      }
    }

    return { primaryImage: baseImg, secondaryImage: altImg };
  }, [product, variants, activeSwatch, colorSwatches]);

  /* ── 3. Price & Discount (Atelier pricing logic, Luxe presentation) ── */
  const discount = resolveProductPrice(
    { id: product.id, category: product.category, price: minPrice },
    discounts
  );

  const displayPrice = Number(discount?.finalPrice ?? minPrice);
  const originalPrice =
    discount?.originalPrice ??
    (product.compareAt && Number(product.compareAt) > displayPrice
      ? Number(product.compareAt)
      : null);

  const onSale =
    !!discount ||
    (!!originalPrice && Number(originalPrice) > displayPrice);
  const discountPct =
    discount?.percentOff ??
    (onSale && originalPrice
      ? Math.round((1 - displayPrice / Number(originalPrice)) * 100)
      : 0);

  /* ── 4. Real-Time Stock ── */
  const effectiveStock = useMemo(() => {
    const ctx = stockMap?.[productId];
    if (ctx !== undefined && ctx !== null) return Number(ctx);
    if (explicitStock !== undefined && explicitStock !== null)
      return Number(explicitStock);
    if (hasVariants) return totalVariantStock;
    if (product.stock !== undefined && product.stock !== null)
      return Number(product.stock);
    if (product.inventory !== undefined && product.inventory !== null)
      return Number(product.inventory);
    return undefined;
  }, [
    stockMap,
    productId,
    explicitStock,
    hasVariants,
    totalVariantStock,
    product.stock,
    product.inventory,
  ]);

  const stockKnown =
    effectiveStock !== undefined && Number.isFinite(effectiveStock);
  const isCompletelySoldOut = stockKnown && (effectiveStock as number) <= 0;

  const cartQty = useMemo(() => {
    return (lines || []).reduce((sum: number, line: any) => {
      if (String(line.productId) === productId) {
        return sum + (Number(line.qty) || 0);
      }
      return sum;
    }, 0);
  }, [lines, productId]);

  const remainingForUser = stockKnown
    ? Math.max(0, (effectiveStock as number) - cartQty)
    : 0;

  const isMaxStockReached =
    stockKnown &&
    (effectiveStock as number) > 0 &&
    cartQty >= (effectiveStock as number);

  const isLowStock =
    stockKnown &&
    !isCompletelySoldOut &&
    !isMaxStockReached &&
    remainingForUser >= 1 &&
    remainingForUser <= 3;

  const wishlisted = wish.has(productId);

  const ctaVisible =
    stockKnown &&
    !isCompletelySoldOut &&
    !isMaxStockReached &&
    remainingForUser > 0;

  /* ── 5. Actions ── */
  const goToProduct = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    router.push(href);
  };

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (
      !stockKnown ||
      isCompletelySoldOut ||
      isMaxStockReached ||
      remainingForUser <= 0
    ) {
      return;
    }

    if (hasVariants) {
      router.push(href);
      return;
    }

    add({
      productId,
      name: product.name,
      image: primaryImage || "",
      price: Number(displayPrice),
      category: product.category,
    });

    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  };

  const toggleWishlist = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    wish.toggle(productId);
  };

  const MAX_SIZES = 3; // Reduced from 4 to give more room on mobile
  const displaySizes = availableSizes.slice(0, MAX_SIZES);
  const hiddenSizes = Math.max(0, availableSizes.length - MAX_SIZES);

  const displayOtherValues =
    availableSizes.length === 0 && otherOptions.length > 0
      ? otherOptions[0].values.slice(0, 3)
      : [];
  const hiddenOther =
    availableSizes.length === 0 && otherOptions.length > 0
      ? Math.max(0, otherOptions[0].values.length - 3)
      : 0;

  return (
    <article className="group flex flex-col">
      {/* Image Card */}
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100">
        <Link
          href={href}
          aria-label={`View ${product.name}`}
          className="block"
        >
          <div className="relative aspect-[3/4] overflow-hidden">
            {secondaryImage && !isCompletelySoldOut && (
              <div className="pointer-events-none absolute inset-x-3 top-2.5 z-10 flex gap-1 opacity-100 transition-opacity duration-300 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100">
                <span className="h-0.5 flex-1 rounded-full bg-white/60 transition-colors [@media(hover:hover)]:group-hover:bg-white/40" />
                <span className="h-0.5 flex-1 rounded-full bg-white/40 transition-colors [@media(hover:hover)]:group-hover:bg-zinc-900" />
              </div>
            )}

            {primaryImage ? (
              <>
                <img
                  src={primaryImage}
                  alt={product.name}
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out [@media(hover:hover)]:group-hover:scale-105 ${
                    secondaryImage
                      ? mobileShowAlt
                        ? "opacity-0 [@media(hover:hover)]:opacity-100 [@media(hover:hover)]:group-hover:opacity-0"
                        : "opacity-100"
                      : ""
                  } ${
                    isCompletelySoldOut || isMaxStockReached
                      ? "opacity-60 grayscale-[25%]"
                      : ""
                  }`}
                />
                {secondaryImage && (
                  <img
                    src={secondaryImage}
                    alt={`${product.name} alternate view`}
                    loading="lazy"
                    className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out [@media(hover:hover)]:group-hover:scale-105 ${
                      mobileShowAlt
                        ? "opacity-100"
                        : "opacity-0 [@media(hover:hover)]:group-hover:opacity-100"
                    }`}
                  />
                )}
              </>
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-zinc-100 text-zinc-300">
                <ShoppingBag className="h-10 w-10" strokeWidth={1.2} />
              </div>
            )}

            {isCompletelySoldOut && (
              <div className="absolute inset-0 z-[5] flex items-center justify-center bg-white/65 backdrop-blur-[2px]">
                <span className="rounded-full border border-zinc-300 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-zinc-800 shadow-xs">
                  Sold Out
                </span>
              </div>
            )}

            {isMaxStockReached && !isCompletelySoldOut && (
              <div className="absolute inset-0 z-[5] flex items-center justify-center bg-white/55 backdrop-blur-[1px]">
                <span className="rounded-full border border-zinc-300 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-zinc-800 shadow-xs">
                  All in Bag
                </span>
              </div>
            )}

            {secondaryImage && !isCompletelySoldOut && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setMobileShowAlt((v) => !v);
                }}
                aria-label="Toggle alternate image"
                className="absolute inset-x-0 bottom-0 z-[6] h-8 opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:pointer-events-none"
              />
            )}
          </div>
        </Link>

        {/* Top-Left badges */}
        {!isCompletelySoldOut && (
          <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
            {onSale && (
              <span className="rounded-full bg-rose-500 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-xs">
                -{discountPct}%
              </span>
            )}
            {isLowStock && (
              <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-xs">
                Only {remainingForUser} left
              </span>
            )}
          </div>
        )}

        {/* Top-Right actions */}
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
          <button
            type="button"
            onClick={toggleWishlist}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={wishlisted}
            className={`grid h-8 w-8 place-items-center rounded-full border shadow-xs backdrop-blur-xs transition ${
              wishlisted
                ? "border-rose-500 bg-rose-500 text-white"
                : "border-zinc-200/80 bg-white/90 text-zinc-700 hover:border-zinc-300 hover:bg-white hover:text-zinc-950"
            }`}
          >
            <Heart
              className="h-3.5 w-3.5"
              fill={wishlisted ? "currentColor" : "none"}
              strokeWidth={1.8}
            />
          </button>

          <Link
            href={href}
            aria-label={`Quick view ${product.name}`}
            className="grid h-8 w-8 translate-y-0 place-items-center rounded-full border border-zinc-200/80 bg-white/90 text-zinc-700 opacity-100 shadow-xs backdrop-blur-xs transition-all duration-200 hover:border-zinc-300 hover:bg-white hover:text-zinc-950 [@media(hover:hover)]:translate-y-1 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100"
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={1.8} />
          </Link>
        </div>

        {/* ── BOTTOM BAR: always visible on touch, hover-reveal on desktop ── */}
        {ctaVisible && (
          <div className="absolute inset-x-2 bottom-2 sm:inset-x-3 sm:bottom-3 z-20 translate-y-0 opacity-100 transition-all duration-300 [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100">
            {hasVariants &&
            (availableSizes.length > 0 || displayOtherValues.length > 0) ? (
              <div className="flex h-10 sm:h-11 w-full items-center justify-between overflow-hidden rounded-full bg-[#1a1a1a]/95 shadow-lg backdrop-blur-md px-1">
                {/* Mobile par text hide karke sirf icon dikhaya taaki size buttons ko jagah mile */}
                <button
                  type="button"
                  onClick={goToProduct}
                  className="flex h-full shrink-0 items-center justify-center gap-1.5 border-r border-white/15 px-3 sm:px-4 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-white/10"
                >
                  <ShoppingBag className="h-3.5 w-3.5" strokeWidth={2} />
                  <span className="hidden sm:inline">Quick Add</span>
                </button>

                <div className="flex h-full flex-1 items-center justify-end gap-0.5 pr-0.5 sm:pr-1.5 overflow-hidden">
                  {displaySizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={goToProduct}
                      title={`Select size ${size}`}
                      className="flex h-8 min-w-[28px] sm:min-w-[30px] items-center justify-center rounded-full px-1.5 sm:px-2.5 text-[11px] sm:text-[12px] font-semibold text-white transition hover:bg-white hover:text-[#1a1a1a] active:scale-95 shrink-0"
                    >
                      {size}
                    </button>
                  ))}
                  {hiddenSizes > 0 && (
                    <button
                      type="button"
                      onClick={goToProduct}
                      className="flex h-8 items-center justify-center rounded-full px-1.5 sm:px-2 text-[10px] sm:text-[11px] font-bold text-white/60 transition hover:text-white shrink-0"
                    >
                      +{hiddenSizes}
                    </button>
                  )}

                  {displayOtherValues.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={goToProduct}
                      title={val}
                      className="flex h-8 max-w-[50px] sm:max-w-[64px] items-center justify-center truncate rounded-full px-1.5 sm:px-2 text-[10px] sm:text-[11px] font-semibold text-white transition hover:bg-white hover:text-[#1a1a1a] shrink-0"
                    >
                      {val}
                    </button>
                  ))}
                  {hiddenOther > 0 && (
                    <button
                      type="button"
                      onClick={goToProduct}
                      className="flex h-8 items-center justify-center rounded-full px-1.5 sm:px-2 text-[10px] sm:text-[11px] font-bold text-white/60 transition hover:text-white shrink-0"
                    >
                      +{hiddenOther}
                    </button>
                  )}
                </div>
              </div>
            ) : hasVariants ? (
              <button
                type="button"
                onClick={goToProduct}
                className="flex h-10 sm:h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[#1a1a1a]/95 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-white shadow-lg backdrop-blur-md transition hover:bg-[#1a1a1a]"
              >
                <Settings2 className="h-3.5 w-3.5" />
                Select Options
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAddToCart}
                className={`flex h-10 sm:h-11 w-full items-center justify-center gap-1.5 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] shadow-lg backdrop-blur-md transition ${
                  added
                    ? "bg-emerald-600 text-white"
                    : "bg-[#1a1a1a]/95 text-white hover:bg-[#1a1a1a]"
                }`}
              >
                {added ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Added
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Quick Add
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="mt-3 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-500">
          <span className="truncate">
            {product.subcategory || product.category || "Collection"}
          </span>
          <ProductCardRating
            slug={resolvedSlug}
            productId={product.id}
            rating={product.rating}
            reviewCount={product.reviewCount ?? (product as any).review_count}
          />
        </div>

        <Link href={href} className="group/title">
          <h3 className="line-clamp-1 text-sm font-semibold text-zinc-900 transition group-hover/title:text-[#384959]">
            {product.name}
          </h3>
        </Link>

        <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
          {hasTiered && (
            <span className="text-[11px] font-medium text-zinc-400">From</span>
          )}
          <span className="text-sm font-bold text-zinc-900">
            {formatMoney(displayPrice)}
          </span>
          {onSale && (
            <>
              <span className="text-xs font-medium text-rose-400 line-through">
                {formatMoney(Number(originalPrice))}
              </span>
              <span className="text-[11px] font-semibold text-rose-500">
                {discountPct}% Off
              </span>
            </>
          )}
        </div>

        {/* Color swatches */}
        {colorSwatches.length > 0 && (
          <div className="mt-1.5 flex items-center gap-1.5">
            {colorSwatches.slice(0, 5).map((sw) => {
              const isSelected =
                activeSwatch?.toLowerCase() === sw.label.toLowerCase();
              return (
                <button
                  key={sw.label}
                  type="button"
                  title={sw.label}
                  aria-label={`Preview ${sw.label}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveSwatch(isSelected ? null : sw.label);
                  }}
                  className={`h-4 w-4 rounded-full border p-0.5 transition ${
                    isSelected
                      ? "border-zinc-900 ring-1 ring-zinc-900"
                      : "border-zinc-300 hover:border-zinc-500"
                  }`}
                >
                  {sw.image ? (
                    <img
                      src={sw.image}
                      alt={sw.label}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <span
                      className="block h-full w-full rounded-full bg-zinc-200"
                      style={sw.hex ? { backgroundColor: sw.hex } : undefined}
                    />
                  )}
                </button>
              );
            })}
            {colorSwatches.length > 5 && (
              <span className="text-[10px] font-medium text-zinc-400">
                +{colorSwatches.length - 5}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export default LuxeProductCard;