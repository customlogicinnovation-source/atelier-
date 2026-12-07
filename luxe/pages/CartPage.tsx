// src/templates/fashion/luxe/pages/CartPage.tsx
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ShoppingBag,
  ArrowRight,
  Trash2,
  Minus,
  Plus,
  Truck,
  RotateCcw,
  ShieldCheck,
  Lock,
  AlertTriangle,
} from "lucide-react";
import { useCart } from "@/components/cart";
import { useStockContext } from "@/components/stock";
import { formatMoney } from "@/lib/format";

const FREE_SHIPPING_OVER = 5000;
const SHIPPING_FEE = 99;
const shippingFor = (subtotal: number) =>
  subtotal >= FREE_SHIPPING_OVER || subtotal === 0 ? 0 : SHIPPING_FEE;

function extractUrl(v: any): string {
  if (!v) return "";
  if (typeof v === "string") return v.trim();
  if (typeof v === "object") return String(v.url || v.src || "").trim();
  return "";
}

function getLineImage(line: any): string {
  const variantStr = String(line?.variant ?? "").trim();

  let parsedVariants: any[] = line?.variants || [];
  if (typeof parsedVariants === "string") {
    try {
      parsedVariants = JSON.parse(parsedVariants);
    } catch {
      parsedVariants = [];
    }
  }

  if (Array.isArray(parsedVariants) && parsedVariants.length > 0 && variantStr) {
    const selectedTokens = variantStr
      .split("/")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    if (selectedTokens.length > 0) {
      // 1. Exact variant combination match
      const exactVariant = parsedVariants.find((v: any) => {
        if (!v?.options || typeof v.options !== "object") return false;
        const optVals = Object.values(v.options).map((val) =>
          String(val ?? "").trim().toLowerCase()
        );
        return selectedTokens.every((tok) => optVals.includes(tok));
      });

      const exactImg =
        extractUrl(exactVariant?.images?.[0]) || extractUrl(exactVariant?.image);
      if (exactImg) return exactImg;

      // 2. Partial match (e.g. Color/Shade variant holds the image)
      const partialVariant = parsedVariants.find((v: any) => {
        if (!v?.options || typeof v.options !== "object") return false;
        const hasImg =
          (Array.isArray(v.images) && v.images.length > 0) || Boolean(v.image);
        if (!hasImg) return false;
        const optVals = Object.values(v.options).map((val) =>
          String(val ?? "").trim().toLowerCase()
        );
        return selectedTokens.some((tok) => optVals.includes(tok));
      });

      const partialImg =
        extractUrl(partialVariant?.images?.[0]) ||
        extractUrl(partialVariant?.image);
      if (partialImg) return partialImg;
    }
  }

  return extractUrl(line?.image);
}

function buildLineProductHref(base: string, line: any): string {
  const params = new URLSearchParams();
  params.set("page", "product");
  params.set("product", String(line.productId));

  const variantStr = String(line?.variant ?? "").trim();
  let parsedVariants: any[] = line?.variants || [];
  if (typeof parsedVariants === "string") {
    try {
      parsedVariants = JSON.parse(parsedVariants);
    } catch {
      parsedVariants = [];
    }
  }

  if (Array.isArray(parsedVariants) && parsedVariants.length > 0 && variantStr) {
    const selectedTokens = variantStr
      .split("/")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    const exactVariant = parsedVariants.find((v: any) => {
      if (!v?.options || typeof v.options !== "object") return false;
      const optVals = Object.values(v.options).map((val) =>
        String(val ?? "").trim().toLowerCase()
      );
      return selectedTokens.every((tok) => optVals.includes(tok));
    });

    if (exactVariant?.options && typeof exactVariant.options === "object") {
      Object.entries(exactVariant.options).forEach(([k, v]) => {
        if (v != null && String(v).trim() !== "") {
          params.set(k.toLowerCase(), String(v).trim());
        }
      });
    }
  }

  const sep = base.includes("?") ? "&" : "?";
  return `${base}${sep}${params.toString()}`;
}

interface FashionCartPageProps {
  slug: string;
  store: any;
  customer: any | null;
  stockMap?: Record<string, number>;
}

export function FashionCartPage({
  slug,
  store,
  customer,
  stockMap = {},
}: FashionCartPageProps) {
  const base = `/store/${slug}`;
  const { lines, subtotal, setQty, remove, hydrated, count } = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  let contextStock: Record<string, number> = {};
  let contextVariantsMap: Record<string, Record<string, number>> = {};
  try {
    const stockCtx = useStockContext() as any;
    if (stockCtx?.stockMap) {
      contextStock = stockCtx.stockMap;
    }
    if (stockCtx?.variantsMap) {
      contextVariantsMap = stockCtx.variantsMap;
    }
  } catch {
    contextStock = {};
    contextVariantsMap = {};
  }

  const liveStockMap = { ...contextStock, ...stockMap };

  const isLoggedIn = !!customer;
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;
  const remaining = Math.max(0, FREE_SHIPPING_OVER - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_OVER) * 100);

  const normVariant = (s: unknown) =>
    String(s ?? "")
      .toLowerCase()
      .split("/")
      .map((p) => p.trim())
      .filter(Boolean)
      .sort()
      .join("|");

  // Exact variant stock resolution (separate from total product inventory)
  const getLineStock = (line: any) => {
    const pid = String(line?.productId ?? "");
    const hasVariantOnLine =
      !!line?.variant && String(line.variant).trim() !== "";
    const cleanVariant = String(line?.variant ?? "").trim().toLowerCase();

    // 0. Live variantsMap from StockContext
    if (hasVariantOnLine && pid && contextVariantsMap[pid]) {
      const pVarMap = contextVariantsMap[pid];
      if (pVarMap[cleanVariant] !== undefined) {
        return Math.max(0, Number(pVarMap[cleanVariant]) || 0);
      }

      const targetKey = normVariant(line.variant);
      const matchedEntry = Object.entries(pVarMap).find(
        ([k]) => normVariant(k) === targetKey
      );
      if (matchedEntry) {
        return Math.max(0, Number(matchedEntry[1]) || 0);
      }
    }

    // 1. Check variant JSON saved from PDP
    let parsedVariants = line?.variants || [];
    if (typeof parsedVariants === "string") {
      try {
        parsedVariants = JSON.parse(parsedVariants);
      } catch {
        parsedVariants = [];
      }
    }

    if (
      Array.isArray(parsedVariants) &&
      parsedVariants.length > 0 &&
      hasVariantOnLine
    ) {
      const target = normVariant(line.variant);

      const matchedVariant = parsedVariants.find((v: any) => {
        if (!v?.options || typeof v.options !== "object") return false;
        const vals = Object.values(v.options)
          .map((x) => String(x ?? "").trim())
          .filter(Boolean);
        if (vals.length === 0) return false;
        return normVariant(vals.join(" / ")) === target;
      });

      if (matchedVariant) {
        return Math.max(0, Number(matchedVariant.inventory) || 0);
      }
    }

    // 2. Fallback to maxStock saved on cart line
    if (line?.maxStock !== undefined && line?.maxStock !== null) {
      return Math.max(0, Number(line.maxStock) || 0);
    }

    // 3. Fallback to live stock map (only for non-variant items)
    if (!hasVariantOnLine) {
      const live = liveStockMap[pid];
      if (live !== undefined) {
        return live;
      }
    }

    return 999;
  };

  const hasOutOfStockItems = lines.some((l: any) => getLineStock(l) <= 0);
  const hasExcessQuantityItems = lines.some((l: any) => {
    const stock = getLineStock(l);
    return stock > 0 && l.qty > stock;
  });

  const isCheckoutDisabled = hasOutOfStockItems || hasExcessQuantityItems;

  const checkoutHref = isLoggedIn
    ? `${base}?page=checkout`
    : `${base}?page=account-login&redirect=${encodeURIComponent(`${base}?page=checkout`)}`;

  const handleUpdateQty = (line: any, nextQty: number) => {
    const targetQty = Math.max(0, nextQty);
    if (targetQty === 0) {
      handleRemoveItem(line);
      return;
    }

    const maxStock = getLineStock(line);
    const clampedQty =
      maxStock !== 999 ? Math.min(targetQty, maxStock) : targetQty;

    if (typeof setQty === "function") {
      if ((setQty as any).length >= 3) {
        (setQty as any)(
          line.productId,
          line.variant,
          clampedQty,
          maxStock !== 999 ? maxStock : null
        );
      } else {
        (setQty as any)(line.id || line.productId, clampedQty);
      }
    }
  };

  const handleRemoveItem = (line: any) => {
    if (typeof remove === "function") {
      if ((remove as any).length >= 2) {
        (remove as any)(line.productId, line.variant);
      } else {
        (remove as any)(line.id || line.productId);
      }
    }
  };

  if (!mounted || !hydrated) {
    return (
      <section className="bg-[#FAF7F2]">
        <div className="mx-auto max-w-[1400px] px-5 py-20 lg:px-10">
          <div className="mb-10 animate-pulse">
            <div className="h-3 w-24 bg-[#E5DDD0]" />
            <div className="mt-4 h-12 w-64 bg-[#E5DDD0]" />
          </div>
        </div>
      </section>
    );
  }

  if (lines.length === 0) {
    return (
      <section className="bg-[#FAF7F2]">
        <div className="mx-auto max-w-md px-5 py-28 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#E5DDD0] bg-white">
            <ShoppingBag className="h-7 w-7 text-[#8F6E3D]" strokeWidth={1.5} />
          </div>
          <h2 className="mt-8 font-[family-name:var(--store-display)] text-3xl font-medium tracking-tight text-[#1A1815]">
            your bag is <span className="italic">empty</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#6A6156]">
            nothing in here yet. start with the featured collection.
          </p>
          <Link
            href={`${base}?page=products`}
            className="mt-8 inline-flex items-center gap-3 bg-[#1A1815] px-8 py-4 text-[10px] font-bold uppercase tracking-[0.28em] text-white transition hover:bg-[#8F6E3D]"
          >
            start shopping
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-[#FAF7F2]">
      <div className="border-b border-[#E5DDD0] bg-[#FAF7F2]">
        <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-12 lg:px-10 lg:pb-14 lg:pt-16">
          <nav className="mb-6 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8A7F72]">
            <Link href={base} className="hover:text-[#1A1815]">home</Link>
            <span className="text-[#E5DDD0]">/</span>
            <span className="text-[#1A1815]">bag</span>
          </nav>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#8F6E3D]">checkout · step 1 of 2</p>
              <h1 className="mt-3 font-[family-name:var(--store-display)] text-[clamp(2.5rem,5vw,4rem)] leading-[1] tracking-[-0.03em] text-[#1A1815]">
                your <span className="italic">bag</span>
              </h1>
            </div>
            <span className="font-[family-name:var(--store-display)] text-xl italic text-[#1A1815]">
              {count} {count === 1 ? "item" : "items"}
            </span>
          </div>
        </div>
      </div>

      <div className="border-b border-[#E5DDD0] bg-white">
        <div className="mx-auto max-w-[1400px] px-5 py-4 lg:px-10">
          <div className="flex items-center justify-between gap-3 text-[11px]">
            {shipping === 0 && subtotal > 0 ? (
              <p className="flex items-center gap-2 font-semibold uppercase tracking-[0.16em] text-[#8F6E3D]">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#B8935A] text-white">✓</span>
                complimentary shipping unlocked
              </p>
            ) : (
              <p className="text-[#6A6156]">
                add <strong className="text-[#1A1815]">{formatMoney(remaining)}</strong> more for free shipping
              </p>
            )}
            <span className="font-semibold text-[#1A1815]">
              {formatMoney(subtotal)} / {formatMoney(FREE_SHIPPING_OVER)}
            </span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#F0EAE0]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#B8935A] to-[#8F6E3D] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-5 py-12 lg:px-10 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[1fr_400px]">
          <div>
            <ul className="divide-y divide-[#E5DDD0]">
              {lines.map((l: any, i: number) => {
                const availableStock = getLineStock(l);
                const isOutOfStock = availableStock <= 0;
                const exceedsStock = l.qty > availableStock && !isOutOfStock;
                const atLimit = l.qty >= availableStock && !isOutOfStock;
                const remainingForUser = Math.max(0, availableStock - l.qty);
                const lowStock = remainingForUser <= 3 && remainingForUser > 0;
                const lineImg = getLineImage(l);
                const productHref = buildLineProductHref(base, l);

                return (
                  <li
                    key={`${l.productId}-${l.variant ?? ""}-${i}`}
                    className="grid gap-4 py-6 md:grid-cols-[1fr_160px_120px_40px] md:items-center"
                  >
                    <div className="flex gap-5">
                      <Link
                        href={productHref}
                        className="relative h-32 w-24 shrink-0 overflow-hidden bg-[#F1EBE0]"
                      >
                        {lineImg && (
                          <img
                            src={lineImg}
                            alt={l.name}
                            className={`h-full w-full object-cover transition duration-700 hover:scale-105 ${
                              isOutOfStock ? "opacity-50 grayscale" : ""
                            }`}
                          />
                        )}
                        {isOutOfStock && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/60 p-1 text-center">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-white">sold out</span>
                          </div>
                        )}
                      </Link>
                      <div className="flex flex-col justify-center">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8F6E3D]">
                          {l.category || "signature"}
                        </p>
                        <Link
                          href={productHref}
                          className="mt-1 font-[family-name:var(--store-display)] text-xl font-medium text-[#1A1815] transition hover:text-[#8F6E3D]"
                        >
                          {l.name}
                        </Link>
                        {l.variant && <p className="mt-1 text-xs text-[#8A7F72]">{l.variant}</p>}
                        {isOutOfStock && (
                          <p className="mt-1 text-xs font-semibold text-red-600">
                            item sold out. please remove to continue.
                          </p>
                        )}
                        {exceedsStock && (
                          <div className="mt-1 flex items-center gap-2">
                            <p className="text-xs font-semibold text-amber-600">
                              only {availableStock} available in stock.
                            </p>
                            <button
                              onClick={() => handleUpdateQty(l, availableStock)}
                              className="text-[11px] font-bold text-[#8F6E3D] underline underline-offset-2 hover:text-[#1A1815] cursor-pointer"
                            >
                              adjust to {availableStock}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <div className="flex h-11 items-center border border-[#E5DDD0] bg-white">
                        <button
                          onClick={() => handleUpdateQty(l, l.qty - 1)}
                          className="flex h-full w-10 items-center justify-center text-[#6A6156] transition hover:bg-[#1A1815] hover:text-white cursor-pointer"
                          aria-label="decrease"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-10 text-center text-sm font-bold text-[#1A1815]">
                          {l.qty}
                        </span>
                        <button
                          onClick={() => handleUpdateQty(l, l.qty + 1)}
                          disabled={atLimit || isOutOfStock}
                          className="flex h-full w-10 items-center justify-center text-[#6A6156] transition hover:bg-[#1A1815] hover:text-white disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
                          aria-label="increase"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {atLimit && !isOutOfStock && (
                        <p className="flex items-center gap-1 text-[10px] font-medium text-amber-600">
                          <AlertTriangle className="h-2.5 w-2.5" /> max stock reached
                        </p>
                      )}
                      {lowStock && !atLimit && (
                        <p className="flex items-center gap-1 text-[10px] font-medium text-amber-600">
                          <AlertTriangle className="h-2.5 w-2.5" /> only {remainingForUser} more left
                        </p>
                      )}
                    </div>

                    <p className="text-right font-[family-name:var(--store-display)] text-lg font-semibold text-[#1A1815]">
                      {formatMoney(l.price * l.qty)}
                    </p>

                    <button
                      onClick={() => handleRemoveItem(l)}
                      className="flex items-center justify-end text-[#8A7F72] transition hover:text-red-600 cursor-pointer"
                      aria-label="remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5DDD0] pt-8">
              <Link
                href={`${base}?page=products`}
                className="group inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#1A1815]"
              >
                <ArrowRight className="h-3.5 w-3.5 rotate-180 transition-transform group-hover:-translate-x-1" />
                continue shopping
              </Link>
              <div className="flex flex-wrap gap-6 text-[10px] uppercase tracking-[0.2em] text-[#8A7F72]">
                {[
                  { Icon: Truck, l: `free shipping over ${formatMoney(FREE_SHIPPING_OVER)}` },
                  { Icon: RotateCcw, l: "30-day returns" },
                  { Icon: ShieldCheck, l: "secure checkout" },
                ].map(({ Icon, l }) => (
                  <span key={l} className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
                    {l}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <aside className="h-fit lg:sticky lg:top-28">
            <div className="border border-[#E5DDD0] bg-white">
              <div className="border-b border-[#E5DDD0] bg-[#FAF7F2] px-6 py-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#8F6E3D]">order summary</p>
              </div>
              <div className="px-6 py-6">
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[#6A6156]">subtotal · {count} {count === 1 ? "item" : "items"}</dt>
                    <dd className="font-medium text-[#1A1815]">{formatMoney(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#6A6156]">shipping</dt>
                    <dd className="font-medium text-[#1A1815]">
                      {shipping === 0 ? <span className="text-[#8F6E3D]">complimentary</span> : formatMoney(shipping)}
                    </dd>
                  </div>
                </dl>
                <div className="mt-5 flex items-baseline justify-between border-t border-[#E5DDD0] pt-5">
                  <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#1A1815]">total</span>
                  <span className="font-[family-name:var(--store-display)] text-3xl font-medium text-[#1A1815]">{formatMoney(total)}</span>
                </div>

                {isCheckoutDisabled && (
                  <p className="mt-4 flex items-center gap-1.5 rounded-lg bg-red-50 p-2.5 text-xs font-semibold text-red-600">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    please adjust or remove out-of-stock items before checkout.
                  </p>
                )}

                {isCheckoutDisabled ? (
                  <button
                    disabled
                    className="mt-6 flex h-14 w-full cursor-not-allowed items-center justify-center gap-3 bg-neutral-300 text-[10px] font-bold uppercase tracking-[0.28em] text-neutral-500"
                  >
                    <Lock className="h-3.5 w-3.5" strokeWidth={2.2} />
                    out of stock items
                  </button>
                ) : (
                  <Link
                    href={checkoutHref}
                    className="group mt-6 flex h-14 w-full items-center justify-center gap-3 bg-[#1A1815] text-[10px] font-bold uppercase tracking-[0.28em] text-white transition hover:bg-[#8F6E3D]"
                  >
                    <Lock className="h-3.5 w-3.5" strokeWidth={2.2} />
                    {isLoggedIn ? "proceed to checkout" : "login to checkout"}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                )}
                <p className="mt-4 text-center text-[10px] uppercase tracking-[0.18em] text-[#8A7F72]">secure checkout · UPI / cards / COD</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default FashionCartPage;