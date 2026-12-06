// src/templates/beauty/roop/ui/CartDrawer.tsx

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  X,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Check,
  Truck,
  Lock,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/components/cart";
import { useStockContext } from "@/components/stock";
import { getSwatchHex } from "@/components/variation/beauty-shades";
import { formatMoney } from "@/lib/format";
import { SHIPPING_FREE_OVER, shippingFor } from "@/lib/shipping";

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

function getLineIdentifier(line: any, idx: number): string {
  return String(
    line?.key ||
      line?.lineKey ||
      `${line?.productId || "line"}::${line?.variant ?? ""}::${idx}`
  );
}

function matchesSameLine(a: any, b: any): boolean {
  const keyA = String(a?.key || a?.lineKey || "").trim();
  const keyB = String(b?.key || b?.lineKey || "").trim();
  if (keyA && keyB && keyA === keyB) return true;

  const pidA = String(a?.productId ?? a?.id ?? "").trim();
  const pidB = String(b?.productId ?? b?.id ?? "").trim();
  const varA = String(a?.variant ?? "").trim().toLowerCase();
  const varB = String(b?.variant ?? "").trim().toLowerCase();

  return Boolean(pidA && pidB && pidA === pidB && varA === varB);
}

export function RoopCartDrawer({ base }: { base: string }) {
  const cart = useCart() as any;
  const { lines, subtotal, count, isOpen, close, setQty, remove, clear } =
    cart || {};

  const stockCtx = useStockContext() as any;
  const stockMap: Record<string, number> = stockCtx?.stockMap || {};
  const variantsStockMap: Record<string, Record<string, number>> =
    stockCtx?.variantsMap || stockCtx?.variantStockMap || {};

  const contextItems = useMemo(
    () => (Array.isArray(lines) ? lines : []),
    [lines]
  );

  const [displayItems, setDisplayItems] = useState<any[]>(contextItems);
  const [clearing, setClearing] = useState(false);
  const mutationSeqRef = useRef(0);

  useEffect(() => {
    if (!isOpen) return;
    setDisplayItems(contextItems);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close?.();
    };

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, close]);

  useEffect(() => {
    if (!isOpen) return;
    const seq = mutationSeqRef.current;
    const timer = setTimeout(() => {
      if (mutationSeqRef.current === seq && !clearing) {
        setDisplayItems(contextItems);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [contextItems, isOpen, clearing]);

  if (!isOpen) return null;

  const getLineStock = (line: any): number => {
    const pid = String(line?.productId ?? "");
    const hasVariantOnLine =
      !!line?.variant && String(line.variant).trim() !== "";
    const cleanVariant = String(line?.variant ?? "").trim().toLowerCase();

    const norm = (s: any) =>
      String(s ?? "")
        .toLowerCase()
        .split("/")
        .map((p) => p.trim())
        .filter(Boolean)
        .sort()
        .join("|");

    if (hasVariantOnLine && pid && variantsStockMap[pid]) {
      const pVariantsMap = variantsStockMap[pid];
      if (pVariantsMap[cleanVariant] !== undefined) {
        const inv = Number(pVariantsMap[cleanVariant]);
        if (Number.isFinite(inv)) return Math.max(0, inv);
      }

      const targetKey = norm(line.variant);
      const matchedEntry = Object.entries(pVariantsMap).find(
        ([k]) => norm(k) === targetKey
      );
      if (matchedEntry) {
        const inv = Number(matchedEntry[1]);
        if (Number.isFinite(inv)) return Math.max(0, inv);
      }
    }

    let parsedVariants: any[] = line?.variants || [];
    if (typeof parsedVariants === "string") {
      try {
        parsedVariants = JSON.parse(parsedVariants);
      } catch {
        parsedVariants = [];
      }
    }
    if (!Array.isArray(parsedVariants)) parsedVariants = [];

    if (hasVariantOnLine && parsedVariants.length > 0) {
      const target = norm(line.variant);
      const match = parsedVariants.find((v: any) => {
        if (!v?.options || typeof v.options !== "object") return false;
        const optionVals = Object.values(v.options)
          .map((val) => String(val ?? "").trim())
          .filter(Boolean);
        if (optionVals.length === 0) return false;
        return norm(optionVals.join(" / ")) === target;
      });

      if (match) {
        const inv = Number(match.inventory);
        if (Number.isFinite(inv)) return Math.max(0, inv);
      }

      if (parsedVariants.length === 1) {
        const inv = Number(parsedVariants[0]?.inventory);
        if (Number.isFinite(inv)) return Math.max(0, inv);
      }
    }

    if (line?.maxStock !== undefined && line?.maxStock !== null) {
      const inv = Number(line.maxStock);
      if (Number.isFinite(inv) && inv > 0) return inv;
    }

    if (!hasVariantOnLine) {
      const live = stockMap[pid];
      if (typeof live === "number" && live > 0) return live;
    }

    return 999;
  };

  const handleRemoveLine = async (line: any) => {
    mutationSeqRef.current += 1;
    setDisplayItems((prev) => prev.filter((row) => !matchesSameLine(row, line)));

    if (typeof remove === "function") {
      await remove(line.productId, line.variant ?? undefined);
    }
  };

  const handleSetLineQty = async (line: any, nextQty: number) => {
    const safeQty = Math.max(1, nextQty);
    mutationSeqRef.current += 1;
    setDisplayItems((prev) =>
      prev.map((row) =>
        matchesSameLine(row, line) ? { ...row, qty: safeQty } : row
      )
    );

    if (typeof setQty === "function") {
      await setQty(line.productId, line.variant ?? undefined, safeQty);
    }
  };

  const handleClearBag = async () => {
    if (clearing || displayItems.length === 0) return;
    mutationSeqRef.current += 1;
    setClearing(true);

    const snapshot = [...displayItems];
    setDisplayItems([]);

    try {
      if (typeof clear === "function") {
        await clear();
      } else if (typeof remove === "function") {
        for (const row of snapshot) {
          await remove(row.productId, row.variant ?? undefined);
        }
      }
    } finally {
      setTimeout(() => {
        setClearing(false);
        close?.();
      }, 180);
    }
  };

  const computedSubtotal = displayItems.reduce((sum: number, l: any) => {
    return sum + (Number(l?.price) || 0) * (Number(l?.qty) || 1);
  }, 0);

  const activeSubtotal =
    displayItems.length === 0
      ? 0
      : computedSubtotal > 0
        ? computedSubtotal
        : Number(subtotal) || 0;

  const activeCount =
    displayItems.length === 0
      ? 0
      : displayItems.reduce((sum: number, l: any) => sum + (Number(l?.qty) || 1), 0) ||
        Number(count) ||
        0;

  const shipping = shippingFor(activeSubtotal);
  const remaining = Math.max(0, SHIPPING_FREE_OVER + 1 - activeSubtotal);
  const progress = Math.min(100, (activeSubtotal / (SHIPPING_FREE_OVER + 1)) * 100);

  return (
    <>
      {/* BACKDROP */}
      <div
        className="fixed inset-0 z-[80] bg-[#1E191B]/35 backdrop-blur-xs transition-opacity duration-300"
        onClick={close}
      />

      {/* ROOP GLASS DRAWER PANEL */}
      <aside
        className={`fixed inset-y-0 right-0 z-[90] flex w-full max-w-md flex-col overflow-hidden border-l shadow-2xl transition-opacity duration-200 ${
          clearing ? "opacity-50" : "opacity-100"
        }`}
        style={{
          background:
            "linear-gradient(165deg, rgba(255, 249, 251, 0.88) 0%, rgba(252, 238, 242, 0.84) 55%, rgba(246, 220, 227, 0.86) 100%)",
          backdropFilter: "blur(28px) saturate(175%)",
          WebkitBackdropFilter: "blur(28px) saturate(175%)",
          borderColor: "rgba(142, 59, 82, 0.18)",
          color: "#1E191B",
        }}
      >
        {/* HEADER */}
        <header className="flex shrink-0 items-center justify-between border-b border-rose-200/70 bg-white/65 px-4 py-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-rose-200/80 bg-gradient-to-br from-[#FBECEF] to-[#F2CCD6] text-[#8E3B52] shadow-2xs">
              <ShoppingBag className="h-4 w-4" strokeWidth={2} />
            </div>

            <div className="min-w-0">
              <p className="truncate font-display text-[15px] font-semibold tracking-tight text-[#1E191B]">
                Your Beauty Bag
              </p>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#7D5A63]">
                {activeCount} {activeCount === 1 ? "item" : "items"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {displayItems.length > 0 && (
              <button
                type="button"
                onClick={handleClearBag}
                disabled={clearing}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-200/90 bg-white/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8E3B52] transition hover:border-[#8E3B52] hover:bg-[#8E3B52] hover:text-white disabled:opacity-40"
              >
                <Trash2 className="h-3 w-3" />
                <span>{clearing ? "Clearing..." : "Clear Bag"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={close}
              aria-label="Close cart"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-rose-200/70 bg-white/75 text-[#4A3B40] transition hover:border-[#8E3B52] hover:bg-white hover:text-[#8E3B52]"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </header>

        {/* FREE SHIPPING BAR */}
        <div className="shrink-0 border-b border-rose-200/60 bg-white/45 px-4 py-3.5 sm:px-6">
          {shipping === 0 && activeSubtotal > 0 ? (
            <>
              <p className="flex items-center gap-2 text-[12px] font-semibold text-emerald-700">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600">
                  <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                </span>
                Complimentary shipping unlocked
              </p>

              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-emerald-600/15">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                  style={{ width: "100%" }}
                />
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <Truck className="h-3.5 w-3.5 shrink-0 text-[#8E3B52]" strokeWidth={2} />
                <p className="text-[12px] font-medium text-[#3B3034]">
                  Add{" "}
                  <strong className="font-bold text-[#8E3B52]">
                    {formatMoney(remaining)}
                  </strong>{" "}
                  more for free shipping
                </p>
              </div>

              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-rose-200/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C86D84] to-[#8E3B52] transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </>
          )}
        </div>

        {/* ITEMS */}
        <div className="flex-1 overflow-y-auto">
          {displayItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 py-20 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-rose-200/80 bg-white/80 text-[#8E3B52] shadow-2xs">
                <Sparkles className="h-6 w-6" strokeWidth={1.6} />
              </div>

              <p className="mt-5 font-display text-xl font-medium text-[#1E191B]">
                Your bag is empty
              </p>

              <p className="mt-1.5 text-[12.5px] text-[#6B5B60]">
                Add shades you love to see them here
              </p>

              <Link
                href={`${base}?page=products`}
                onClick={close}
                className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#1E191B] via-[#3B1822] to-[#8E3B52] px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white shadow-md transition hover:brightness-110"
              >
                Shop the drop
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} />
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-rose-200/60">
              {displayItems.map((l: any, idx: number) => {
                const availableStock = getLineStock(l);
                const stockKnown = availableStock !== 999;

                const maxStock = stockKnown ? Math.max(0, availableStock) : 99;
                const atLimit = stockKnown && maxStock > 0 && l.qty >= maxStock;
                const overStock = stockKnown && maxStock > 0 && l.qty > maxStock;

                const lineImg = getLineImage(l);
                const productHref = buildLineProductHref(base, l);

                return (
                  <li
                    key={getLineIdentifier(l, idx)}
                    className="group flex gap-3.5 px-4 py-4 transition hover:bg-white/55 sm:gap-4 sm:px-6 sm:py-5"
                  >
                    <Link
                      href={productHref}
                      onClick={close}
                      className="relative h-24 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-rose-200/80 bg-white/70 sm:h-28 sm:w-[88px]"
                    >
                      {lineImg && (
                        <img
                          src={lineImg}
                          alt={l.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          {l.category && (
                            <p className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#8A6D75]">
                              {l.category}
                            </p>
                          )}

                          <Link
                            href={productHref}
                            onClick={close}
                            className="mt-0.5 line-clamp-2 text-[13.5px] font-semibold leading-snug text-[#1E191B] transition hover:text-[#8E3B52]"
                          >
                            {l.name}
                          </Link>

                          {l.variant && (
                            <p className="mt-1 inline-flex max-w-full items-center gap-1.5 text-[11px] text-[#5C4E53]">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20"
                                style={{
                                  backgroundColor: getSwatchHex(String(l.variant)),
                                }}
                              />
                              <span className="truncate">{l.variant}</span>
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleRemoveLine(l)}
                          aria-label="Remove item"
                          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6B5B60] transition hover:bg-rose-100 hover:text-[#8E3B52]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                        {/* QUANTITY CONTROLS */}
                        <div className="flex h-8 items-center overflow-hidden rounded-lg border border-rose-200/90 bg-white/80 backdrop-blur-xs">
                          <button
                            type="button"
                            onClick={() => void handleSetLineQty(l, l.qty - 1)}
                            disabled={l.qty <= 1}
                            aria-label="Decrease quantity"
                            className="flex h-full w-8 cursor-pointer items-center justify-center text-[#1E191B] transition hover:bg-rose-100/70 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Minus className="h-3 w-3" strokeWidth={2.4} />
                          </button>

                          <span className="w-8 text-center text-[12px] font-bold tabular-nums text-[#1E191B]">
                            {l.qty}
                          </span>

                          <button
                            type="button"
                            onClick={() => void handleSetLineQty(l, l.qty + 1)}
                            disabled={atLimit}
                            aria-label="Increase quantity"
                            className="flex h-full w-8 cursor-pointer items-center justify-center text-[#1E191B] transition hover:bg-rose-100/70 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Plus className="h-3 w-3" strokeWidth={2.4} />
                          </button>
                        </div>

                        {/* PRICE */}
                        <div className="text-right">
                          <p className="text-[14px] font-bold tabular-nums text-[#1E191B]">
                            {formatMoney((Number(l.price) || 0) * (Number(l.qty) || 1))}
                          </p>

                          {l.qty > 1 && (
                            <p className="text-[10px] tabular-nums text-[#6B5B60]">
                              {formatMoney(Number(l.price) || 0)} each
                            </p>
                          )}
                        </div>
                      </div>

                      {/* STOCK MESSAGES */}
                      {stockKnown && maxStock === 0 && (
                        <p className="mt-2 flex items-center gap-1 text-[10px] font-medium text-red-700">
                          <AlertTriangle className="h-3 w-3" strokeWidth={2.4} />
                          Out of stock
                        </p>
                      )}

                      {overStock && (
                        <p className="mt-2 flex items-center gap-1 text-[10px] font-medium text-red-700">
                          <AlertTriangle className="h-3 w-3" strokeWidth={2.4} />
                          Only {maxStock} available. Reduce quantity.
                        </p>
                      )}

                      {stockKnown && maxStock > 0 && l.qty === maxStock && (
                        <p className="mt-2 flex items-center gap-1 text-[10px] font-medium text-amber-700">
                          <AlertTriangle className="h-3 w-3" strokeWidth={2.4} />
                          Maximum stock reached ({maxStock})
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* FOOTER */}
        {displayItems.length > 0 && (
          <footer className="shrink-0 border-t border-rose-200/70 bg-white/80 backdrop-blur-xl">
            <div className="space-y-2 px-4 pb-3.5 pt-4 sm:px-6 sm:pt-5">
              <div className="flex items-baseline justify-between text-[13px]">
                <span className="text-[#5C4E53]">Subtotal</span>
                <span className="font-semibold tabular-nums text-[#1E191B]">
                  {formatMoney(activeSubtotal)}
                </span>
              </div>

              <div className="flex items-baseline justify-between text-[13px]">
                <span className="text-[#5C4E53]">Shipping</span>
                <span className="font-semibold tabular-nums text-[#1E191B]">
                  {shipping === 0 ? (
                    <span className="text-emerald-700">Free</span>
                  ) : (
                    formatMoney(shipping)
                  )}
                </span>
              </div>
            </div>

            <div className="flex items-baseline justify-between border-t border-rose-200/60 px-4 py-3.5 sm:px-6 sm:py-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#7D5A63]">
                Total
              </span>
              <span className="font-display text-2xl font-bold tabular-nums text-[#1E191B]">
                {formatMoney(activeSubtotal + shipping)}
              </span>
            </div>

            <div className="border-t border-rose-200/60 px-4 py-4 sm:px-6 sm:py-5">
              <Link
                href={`${base}?page=checkout`}
                onClick={close}
                className="group relative flex cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-[#1E191B] via-[#3B1822] to-[#8E3B52] py-3.5 text-[11.5px] font-bold uppercase tracking-[0.2em] text-white shadow-lg transition-all duration-300 hover:brightness-110"
              >
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <Lock className="relative h-3.5 w-3.5" strokeWidth={2.4} />
                <span className="relative">Checkout</span>
                <ArrowRight
                  className="relative h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                  strokeWidth={2.4}
                />
              </Link>

              <Link
                href={`${base}?page=cart`}
                onClick={close}
                className="mt-3 block cursor-pointer text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B5B60] transition hover:text-[#8E3B52]"
              >
                View full bag
              </Link>

              <p className="mt-2.5 text-center text-[9.5px] uppercase tracking-[0.16em] text-[#8A6D75]">
                Secure · UPI · Cards · COD
              </p>
            </div>
          </footer>
        )}
      </aside>
    </>
  );
}

export default RoopCartDrawer;