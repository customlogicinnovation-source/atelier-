// src/templates/fashion/aakar/pages/CartPage.tsx

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  RotateCcw,
  ShieldCheck,
  Lock,
  AlertTriangle,
} from "lucide-react";
import { useCart } from "@/components/cart";
import { useStockContext } from "@/components/stock";
import { formatMoney } from "@/lib/format";
import { SHIPPING_FREE_OVER, shippingFor } from "@/lib/shipping";
import { EmptyState, PageHeader } from "../ui/primitives";
import type { UIProduct } from "@/lib/store-data";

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

export function AakarCartPage({
  base,
  suggestions = [],
  stockMap = {},
}: {
  base: string;
  suggestions: UIProduct[];
  stockMap?: Record<string, number>;
}) {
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

  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  const normVariant = (s: unknown) =>
    String(s ?? "")
      .toLowerCase()
      .split("/")
      .map((p) => p.trim())
      .filter(Boolean)
      .sort()
      .join("|");

  const getLineStock = (line: any) => {
    const pid = String(line?.productId ?? "");
    const hasVariantOnLine =
      !!line?.variant && String(line.variant).trim() !== "";
    const cleanVariant = String(line?.variant ?? "").trim().toLowerCase();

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

    if (line?.maxStock !== undefined && line?.maxStock !== null) {
      return Math.max(0, Number(line.maxStock) || 0);
    }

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
    return <div className="min-h-[60vh] bg-bone" />;
  }

  if (lines.length === 0) {
    return (
      <section className="bg-bone">
        <EmptyState
          icon={<ShoppingBag className="h-7 w-7" strokeWidth={1.5} />}
          title="your bag is empty"
          body="nothing in here yet. start with the featured Aakar edit."
          action={{ label: "start shopping", href: `${base}?page=products` }}
        />
      </section>
    );
  }

  return (
    <section className="bg-bone">
      <PageHeader
        crumbs={[{ label: "home", href: base }, { label: "bag" }]}
        eyebrow="checkout · step 1 of 2"
        title="your"
        emphasis="bag"
        meta={
          <span className="font-display text-xl italic text-ink tabular-nums">
            {count} {count === 1 ? "item" : "items"}
          </span>
        }
      />

      <div className="mx-auto max-w-[1600px] px-5 py-12 lg:px-10 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_410px] lg:gap-12">
          <div>
            <ul className="space-y-4">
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
                    style={{
                      animation: `aakarCardUp 380ms cubic-bezier(0.22,1,0.36,1) ${Math.min(
                        i * 40,
                        280
                      )}ms both`,
                    }}
                    className="grid gap-4 rounded-2xl border border-line/80 bg-white p-4 shadow-2xs transition-all duration-300 hover:border-line hover:shadow-sm sm:p-5 md:grid-cols-[1fr_160px_120px_40px] md:items-center"
                  >
                    <div className="flex gap-4 sm:gap-5">
                      <Link
                        href={productHref}
                        className="relative h-28 w-22 shrink-0 overflow-hidden rounded-xl border border-line/60 bg-bone-2 sm:h-32 sm:w-24"
                      >
                        {lineImg && (
                          <img
                            src={lineImg}
                            alt={l.name}
                            className={`h-full w-full object-cover transition-transform duration-500 hover:scale-105 ${
                              isOutOfStock ? "opacity-50 grayscale" : ""
                            }`}
                          />
                        )}
                        {isOutOfStock && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/65 p-1 text-center">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-white">
                              sold out
                            </span>
                          </div>
                        )}
                      </Link>
                      <div className="flex flex-col justify-center">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-stone">
                          {l.category || "aakar edit"}
                        </p>
                        <Link
                          href={productHref}
                          className="mt-1 font-display text-lg font-medium transition hover:text-accent sm:text-xl"
                        >
                          {l.name}
                        </Link>
                        {l.variant && (
                          <p className="mt-1 text-xs text-stone">
                            {l.variant}
                          </p>
                        )}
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
                              type="button"
                              onClick={() =>
                                handleUpdateQty(l, availableStock)
                              }
                              className="cursor-pointer text-[11px] font-bold text-accent underline underline-offset-2 hover:text-ink"
                            >
                              adjust to {availableStock}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <div className="flex h-10 items-center overflow-hidden rounded-xl border border-line bg-bone/50">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(l, l.qty - 1)}
                          className="flex h-full w-9 cursor-pointer items-center justify-center transition hover:bg-ink hover:text-white"
                          aria-label="decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-semibold tabular-nums">
                          {l.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(l, l.qty + 1)}
                          disabled={atLimit || isOutOfStock}
                          className="flex h-full w-9 cursor-pointer items-center justify-center transition hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label="increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {atLimit && !isOutOfStock && (
                        <p className="flex items-center gap-1 text-[10px] font-medium text-amber-600">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          max stock reached
                        </p>
                      )}
                      {lowStock && !atLimit && (
                        <p className="flex items-center gap-1 text-[10px] font-medium text-amber-600">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          only {remainingForUser} more left
                        </p>
                      )}
                    </div>

                    <p className="text-right text-base font-bold tabular-nums text-ink">
                      {formatMoney(l.price * l.qty)}
                    </p>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(l)}
                      className="flex cursor-pointer items-center justify-end rounded-lg p-1.5 text-stone transition hover:bg-red-50 hover:text-red-600"
                      aria-label="remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
              <Link
                href={`${base}?page=products`}
                className="text-[12px] font-semibold uppercase tracking-[0.16em] underline-offset-4 hover:underline"
              >
                ← continue shopping
              </Link>
              <div className="flex flex-wrap gap-6 text-xs text-graphite">
                {[
                  {
                    Icon: Truck,
                    l: `free shipping over ${formatMoney(SHIPPING_FREE_OVER)}`,
                  },
                  { Icon: RotateCcw, l: "30-day returns" },
                  { Icon: ShieldCheck, l: "secure checkout" },
                ].map(({ Icon, l }) => (
                  <span key={l} className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-accent" strokeWidth={1.8} />{" "}
                    {l}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <aside className="h-fit lg:sticky lg:top-28">
            <div className="rounded-3xl border border-line bg-white p-7 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-stone">
                summary
              </p>
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-graphite">subtotal</dt>
                  <dd className="font-semibold tabular-nums text-ink">
                    {formatMoney(subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-graphite">shipping</dt>
                  <dd className="font-semibold tabular-nums text-ink">
                    {shipping === 0 ? (
                      <span className="text-accent">complimentary</span>
                    ) : (
                      formatMoney(shipping)
                    )}
                  </dd>
                </div>
              </dl>
              <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
                <span className="text-sm font-semibold uppercase tracking-[0.14em]">
                  total
                </span>
                <span className="font-display text-3xl tabular-nums text-ink">
                  {formatMoney(total)}
                </span>
              </div>

              {isCheckoutDisabled && (
                <p className="mt-4 flex items-center gap-1.5 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-600">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  please adjust or remove out-of-stock items before checkout.
                </p>
              )}

              {isCheckoutDisabled ? (
                <button
                  type="button"
                  disabled
                  className="mt-6 flex h-14 w-full cursor-not-allowed items-center justify-center gap-3 rounded-2xl bg-stone/20 text-[12px] font-semibold uppercase tracking-[0.18em] text-stone"
                >
                  <Lock className="h-4 w-4" />
                  out of stock items
                </button>
              ) : (
                <Link
                  href={`${base}?page=checkout`}
                  className="group relative mt-6 flex h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-ink text-[12px] font-bold uppercase tracking-[0.18em] text-white shadow-md transition-all duration-300 hover:bg-accent"
                >
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                  <Lock className="relative h-4 w-4" />
                  <span className="relative">checkout</span>
                  <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              )}

              <p className="mt-4 text-center text-[10px] uppercase tracking-[0.14em] text-stone">
                secure checkout · powered by UPI / cards
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default AakarCartPage;