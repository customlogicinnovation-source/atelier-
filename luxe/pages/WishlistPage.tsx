// src/templates/fashion/luxe/pages/WishlistPage.tsx
"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Check,
  Settings2,
} from "lucide-react";
import { useCart } from "@/components/cart";
import { useWishlist } from "@/components/wishlist";
import { useStockContext } from "@/components/stock";
import { formatMoney } from "@/lib/format";

const LUXE_EASE = "cubic-bezier(0.19, 1, 0.22, 1)";

/* ── Native Scroll Reveal Hook ── */
function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, visible };
}

/* ── Reveal Wrapper Component ── */
function Reveal({ children, delay = 0, y = 24 }: { children: React.ReactNode; delay?: number; y?: number }) {
  const { ref, visible } = useScrollReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      }`}
      style={{ transitionDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
}

export function FashionWishlistPage({
  slug,
  store,
  products,
  stockMap: explicitStockMap = {},
}: {
  slug: string;
  store: any;
  products: any[];
  stockMap?: Record<string, number>;
}) {
  const base = `/store/${slug}`;
  const { add, lines = [] } = useCart();
  const wish = useWishlist();

  let contextStock: Record<string, number> = {};
  try {
    const stockCtx = useStockContext();
    if (stockCtx?.stockMap) {
      contextStock = stockCtx.stockMap;
    }
  } catch {
    contextStock = {};
  }

  const liveStockMap = { ...contextStock, ...explicitStockMap };

  // Cart quantity map per product
  const cartQtyMap = useMemo(() => {
    const map: Record<string, number> = {};
    (lines || []).forEach((l: any) => {
      const pid = String(l.productId);
      map[pid] = (map[pid] || 0) + Number(l.qty || 1);
    });
    return map;
  }, [lines]);

  const saved = (products || []).filter((p: any) => wish.ids.includes(String(p.id)));

  if (!wish.ready) {
    return (
      <section className="luxe-bg min-h-screen">
        <div className="mx-auto max-w-[1400px] px-5 py-32 text-center">
          <p className="text-sm text-[#6A6156]">Loading wishlist...</p>
        </div>
      </section>
    );
  }

  return (
    <div className="luxe-bg relative overflow-hidden min-h-screen">
      {/* Ambient Orbs */}
      <div aria-hidden className="pointer-events-none absolute -top-40 -right-40 z-0 h-[560px] w-[560px] rounded-full bg-[#B8935A]/15 blur-[140px]" />
      <div aria-hidden className="pointer-events-none absolute top-[45%] -left-48 z-0 h-[480px] w-[480px] rounded-full bg-[#D9C29A]/25 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 py-16 sm:px-5 lg:px-10 lg:py-24">
        
        {/* Header Section */}
        <div className="flex flex-col items-center border-b border-[#E2D8C5] pb-12 text-center">
          <Reveal y={14}>
            <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#B8935A]">
              <span className="h-px w-8 bg-[#B8935A]/60" />
              {saved.length} saved piece{saved.length !== 1 ? "s" : ""}
              <span className="h-px w-8 bg-[#B8935A]/60" />
            </p>
          </Reveal>
          <Reveal delay={0.1} y={16}>
            <h1 
              className="mt-6 text-[clamp(2.5rem,6vw,5rem)] leading-[1.02] tracking-[-0.03em] text-[#14110D]"
              style={{ fontFamily: "var(--store-display, inherit)" }}
            >
              Your <span className="italic text-[#B8935A]">Wishlist</span>
            </h1>
          </Reveal>
        </div>

        {/* Content Section */}
        <div className="mt-10 sm:mt-16">
          {saved.length === 0 ? (
            <Reveal delay={0.2}>
              <div className="mx-auto flex max-w-md flex-col items-center gap-6 rounded-[32px] border border-white/60 bg-white/40 py-20 text-center shadow-[0_8px_32px_rgba(20,17,13,0.06)] backdrop-blur-xl">
                <div className="grid h-20 w-20 place-items-center rounded-full bg-[#FAF5EB]">
                  <Heart className="h-8 w-8 text-[#B8935A]" strokeWidth={1.2} />
                </div>
                <p className="max-w-xs text-sm leading-relaxed text-[#6A6156]">
                  Nothing saved yet. Tap the heart on any piece to keep it here for later.
                </p>
                <Link
                  href={`${base}?page=products`}
                  className="mt-2 flex items-center gap-2 rounded-full bg-[#14110D] px-8 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F7F1E6] transition hover:bg-[#B8935A]"
                >
                  Discover the Collection <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-6 lg:grid-cols-4">
              {saved.map((product: any, idx: number) => {
                const liveStock = liveStockMap[String(product.id)];
                const effectiveStock =
                  liveStock !== undefined
                    ? liveStock
                    : product.stock !== undefined
                    ? Number(product.stock)
                    : product.inventory !== undefined
                    ? Number(product.inventory)
                    : undefined;

                const totalStock = effectiveStock ?? 999;
                const cartQty = cartQtyMap[String(product.id)] || 0;
                const remainingForUser = Math.max(0, totalStock - cartQty);

                return (
                  <Reveal key={product.id} delay={idx * 0.05}>
                    <WishlistCard
                      product={product}
                      base={base}
                      stock={effectiveStock}
                      cartQty={cartQty}
                      remainingForUser={remainingForUser}
                      onRemove={() => wish.remove(String(product.id))}
                      onAddToCart={() => {
                        if (remainingForUser <= 0) return;
                        add({
                          productId: String(product.id),
                          name: product.name,
                          image: product.image || "",
                          price: Number(product.price),
                          category: product.category,
                        });
                      }}
                    />
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   WISHLIST CARD (Modern Glassmorphic UI)
   ───────────────────────────────────────────────────────────── */
function WishlistCard({
  product,
  base,
  stock,
  cartQty,
  remainingForUser,
  onRemove,
  onAddToCart,
}: {
  product: any;
  base: string;
  stock?: number;
  cartQty: number;
  remainingForUser: number;
  onRemove: () => void;
  onAddToCart: () => void;
}) {
  const router = useRouter();
  const onSale = product.compareAt && Number(product.compareAt) > Number(product.price);
  const isOutOfStock = stock !== undefined && stock <= 0;
  const isMaxStockReached = !isOutOfStock && stock !== undefined && cartQty >= stock;
  const isLowStock = !isOutOfStock && !isMaxStockReached && remainingForUser <= 3 && remainingForUser > 0;

  // Check if product has variants (sizes/colors)
  const hasVariants = useMemo(() => {
    try {
      const raw = typeof product.variants === "string" ? JSON.parse(product.variants) : (product.variants || product.variantCombinations);
      return Array.isArray(raw) && raw.length > 0;
    } catch { return false; }
  }, [product]);

  const href = `${base}?page=product&product=${product.slug || product.id}`;

  const handleAction = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isOutOfStock || isMaxStockReached) return;

    if (hasVariants) {
      // ✅ If product has variants, route to product page to select options
      router.push(href);
    } else {
      // ✅ If simple product, add directly to cart
      onAddToCart();
    }
  };

  return (
    <article className="group/card relative flex flex-col">
      {/* Main Glass Container */}
      <div className="relative flex flex-col overflow-hidden rounded-[24px] border border-white/60 bg-white/40 shadow-[0_8px_32px_rgba(20,17,13,0.06)] backdrop-blur-xl transition-all duration-500 [@media(hover:hover)]:group-hover/card:-translate-y-1 [@media(hover:hover)]:group-hover/card:bg-white/50 [@media(hover:hover)]:group-hover/card:shadow-[0_20px_48px_-12px_rgba(20,17,13,0.15)]">
        
        {/* Image Area */}
        <Link href={href} className="relative m-2 block overflow-hidden rounded-[18px] bg-[#EDE4D3]/50">
          <div className="relative aspect-[3/4] overflow-hidden">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-[900ms] [@media(hover:hover)]:group-hover/card:scale-[1.04] ${
                  isOutOfStock || isMaxStockReached ? "opacity-60 grayscale-[40%]" : ""
                }`}
                style={{ transitionTimingFunction: LUXE_EASE }}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-xs uppercase tracking-widest text-[#8A7F72]">
                no image
              </div>
            )}
            
            {/* Subtle Gradient */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14110D]/30 via-transparent to-transparent opacity-0 transition-opacity duration-500 [@media(hover:hover)]:group-hover/card:opacity-100" />
          </div>
        </Link>

        {/* Status Badges */}
        <div className="pointer-events-none absolute left-4 top-4 z-20 flex flex-col items-start gap-1.5">
          {isOutOfStock ? (
            <span className="rounded-full border border-white/20 bg-[#14110D]/80 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-white shadow-sm backdrop-blur-md">
              Sold Out
            </span>
          ) : isMaxStockReached ? (
             <span className="rounded-full border border-white/20 bg-[#14110D]/80 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-white shadow-sm backdrop-blur-md">
              All in Bag
            </span>
          ) : isLowStock ? (
            <span className="rounded-full border border-white/30 bg-[#B8935A]/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-white shadow-sm backdrop-blur-md">
              {remainingForUser} left
            </span>
          ) : onSale ? (
            <span className="rounded-full border border-white/20 bg-[#B8935A]/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-white shadow-sm backdrop-blur-md">
              Sale
            </span>
          ) : null}
        </div>

        {/* Remove Button */}
        <button
          onClick={onRemove}
          aria-label="Remove from wishlist"
          className="absolute right-4 top-4 z-20 grid h-8 w-8 place-items-center rounded-full border border-white/50 bg-white/60 text-[#14110D] shadow-sm backdrop-blur-md transition-all duration-300 hover:border-red-500 hover:bg-red-500 hover:text-white active:scale-90"
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
        </button>

        {/* Add to Bag / Select Options CTA Bar */}
        <div className="mt-auto px-3 pb-3 pt-1">
          <button
            onClick={handleAction}
            disabled={isOutOfStock || isMaxStockReached}
            className={`flex h-9 w-full items-center justify-center gap-2 rounded-full border border-white/20 text-[10px] font-bold uppercase tracking-[0.14em] shadow-sm transition-all duration-200 active:scale-[0.97] ${
              isOutOfStock || isMaxStockReached
                ? "cursor-not-allowed bg-[#14110D]/5 text-[#14110D]/40"
                : "bg-[#14110D] text-[#F7F1E6] hover:bg-[#B8935A]"
            }`}
          >
            {isOutOfStock ? (
              "Out of Stock"
            ) : isMaxStockReached ? (
              <><Check className="h-3.5 w-3.5" strokeWidth={2.5} /> In Bag ({cartQty})</>
            ) : hasVariants ? (
              <><Settings2 className="h-3.5 w-3.5" /> Select Options</>
            ) : (
              <><ShoppingBag className="h-3.5 w-3.5" /> Add to Bag</>
            )}
          </button>
        </div>
      </div>

      {/* Text Block */}
      <div className="mt-3 flex flex-col gap-1 px-1 text-center">
        <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#7A6E5D]">
          {product.category || "Collection"}
        </span>
        <Link href={href} className="group/title">
          <h3
            className="line-clamp-2 text-[13px] font-medium leading-snug tracking-[-0.01em] text-[#14110D] transition-colors duration-300 [@media(hover:hover)]:group-hover/card:text-[#B8935A] sm:text-[14.5px]"
            style={{ fontFamily: "var(--store-display, inherit)" }}
          >
            {product.name}
          </h3>
        </Link>
        <div className="mt-0.5 flex items-center justify-center gap-2">
          <span className="text-[13px] font-bold tabular-nums text-[#14110D] sm:text-[14px]">
            {formatMoney(product.price)}
          </span>
          {onSale && (
            <span className="text-[11px] font-medium text-[#7A6E5D] line-through tabular-nums sm:text-[11.5px]">
              {formatMoney(product.compareAt)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default FashionWishlistPage;