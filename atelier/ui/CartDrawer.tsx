// src/components/cart-drawer.tsx
"use client";

import Link from "next/link";
import { useEffect } from "react";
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
} from "lucide-react";
import { useCart } from "@/components/cart";
import { useStockContext } from "@/components/stock";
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

export function CartDrawer({ base }: { base: string }) {
  const { lines, subtotal, count, isOpen, close, setQty, remove } = useCart();
  const stockCtx = useStockContext() as any;
  const stockMap: Record<string, number> = stockCtx?.stockMap || {};
  const variantsStockMap: Record<string, Record<string, number>> =
    stockCtx?.variantsMap || stockCtx?.variantStockMap || {};

  console.log("🚨 [CartDrawer] Rendered. isOpen:", isOpen, "Lines count:", lines.length);

  useEffect(() => {
    if (!isOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, close]);

  if (!isOpen) return null;

  const shipping = shippingFor(subtotal);
  const remaining = Math.max(0, SHIPPING_FREE_OVER + 1 - subtotal);
  const progress = Math.min(100, (subtotal / (SHIPPING_FREE_OVER + 1)) * 100);

  const getLineStock = (line: any) => {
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

    // 0. Live variantsMap from StockContext (e.g. { "s / light blue": 5, "m / light blue": 7 })
    if (hasVariantOnLine && pid && variantsStockMap[pid]) {
      const pVariantsMap = variantsStockMap[pid];
      if (pVariantsMap[cleanVariant] !== undefined) {
        const inv = Number(pVariantsMap[cleanVariant]);
        console.log("[CartDrawer][getLineStock] -> Live variantsMap exact:", {
          productId: pid,
          variant: line.variant,
          selectedVariantStock: inv,
          totalProductInventory: stockMap[pid],
        });
        if (Number.isFinite(inv)) return Math.max(0, inv);
      }

      const targetKey = norm(line.variant);
      const matchedEntry = Object.entries(pVariantsMap).find(
        ([k]) => norm(k) === targetKey
      );
      if (matchedEntry) {
        const inv = Number(matchedEntry[1]);
        console.log("[CartDrawer][getLineStock] -> Live variantsMap normalized:", {
          productId: pid,
          variant: line.variant,
          selectedVariantStock: inv,
          totalProductInventory: stockMap[pid],
        });
        if (Number.isFinite(inv)) return Math.max(0, inv);
      }
    }

    // 1. line.variants array match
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
        console.log("[CartDrawer][getLineStock] -> line.variants match:", {
          productId: pid,
          variant: line.variant,
          selectedVariantStock: inv,
          totalProductInventory: stockMap[pid],
        });
        if (Number.isFinite(inv)) return Math.max(0, inv);
      }

      if (parsedVariants.length === 1) {
        const inv = Number(parsedVariants[0]?.inventory);
        console.log("[CartDrawer][getLineStock] -> line.variants single:", {
          productId: pid,
          variant: line.variant,
          selectedVariantStock: inv,
          totalProductInventory: stockMap[pid],
        });
        if (Number.isFinite(inv)) return Math.max(0, inv);
      }
    }

    // 2. Fallback to line.maxStock
    if (line?.maxStock !== undefined && line?.maxStock !== null) {
      const inv = Number(line.maxStock);
      console.log("[CartDrawer][getLineStock] -> line.maxStock fallback:", {
        productId: pid,
        variant: line.variant,
        selectedVariantStock: inv,
        totalProductInventory: stockMap[pid],
      });
      if (Number.isFinite(inv)) return Math.max(0, inv);
    }

    // 3. Non-variant product stock from stockMap
    if (!hasVariantOnLine) {
      const live = stockMap[pid];
      console.log("[CartDrawer][getLineStock] -> Non-variant stockMap:", {
        productId: pid,
        stock: live,
      });
      if (typeof live === "number") return Math.max(0, live);
    }

    console.log("[CartDrawer][getLineStock] -> Unknown (999):", {
      productId: pid,
      variant: line.variant,
    });
    return 999;
  };

  return (
    <>
      {/* BACKDROP */}
      <div
        className="fixed inset-0 z-[80] bg-black/20 backdrop-blur-[2px] transition-opacity duration-300"
        onClick={close}
      />

      {/* DRAWER PANEL */}
      <aside
        className="fixed inset-y-0 right-0 z-[90] flex w-full max-w-md flex-col overflow-hidden border-l shadow-2xl"
        style={{
          backgroundColor: "rgba(15, 15, 15, 0.28)",
          backdropFilter: "blur(32px) saturate(180%)",
          WebkitBackdropFilter: "blur(32px) saturate(180%)",
          borderColor: "rgba(255, 255, 255, 0.1)",
          color: "#F5F5F5",
        }}
      >
        {/* HEADER */}
        <header
          className="flex shrink-0 items-center justify-between border-b px-6 py-5"
          style={{
            borderColor: "rgba(255, 255, 255, 0.08)",
            backgroundColor: "rgba(255, 255, 255, 0.01)",
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-full"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.15)",
              }}
            >
              <ShoppingBag className="h-4 w-4 text-white" strokeWidth={2} />
            </div>

            <div>
              <p className="font-display text-[14px] font-semibold tracking-tight text-white drop-shadow-sm">
                Your Bag
              </p>
              <p className="text-[10.5px] uppercase tracking-[0.16em] text-white/60">
                {count} {count === 1 ? "item" : "items"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={close}
            aria-label="Close cart"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </header>

        {/* FREE SHIPPING BAR */}
        <div
          className="shrink-0 border-b px-6 py-4"
          style={{
            borderColor: "rgba(255, 255, 255, 0.08)",
            backgroundColor: "rgba(255, 255, 255, 0.01)",
          }}
        >
          {shipping === 0 && subtotal > 0 ? (
            <>
              <p className="flex items-center gap-2 text-[12px] font-semibold text-emerald-400 drop-shadow-sm">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500">
                  <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                </span>
                Complimentary shipping unlocked
              </p>

              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-emerald-500/20">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                  style={{ width: "100%" }}
                />
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <Truck className="h-3.5 w-3.5 text-accent" strokeWidth={2} />
                <p className="text-[12px] font-medium text-white/95 drop-shadow-sm">
                  Add{" "}
                  <strong className="font-bold text-accent">
                    {formatMoney(remaining)}
                  </strong>{" "}
                  more for free shipping
                </p>
              </div>

              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-accent to-accent/80 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </>
          )}
        </div>

        {/* ITEMS */}
        <div className="flex-1 overflow-y-auto">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 py-20 text-center">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-full"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.06)",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                }}
              >
                <ShoppingBag className="h-6 w-6 text-white/70" strokeWidth={1.6} />
              </div>

              <p className="mt-5 font-display text-xl font-medium text-white drop-shadow-sm">
                Your bag is empty
              </p>

              <p className="mt-1.5 text-[12.5px] text-white/60">
                Add pieces you love to see them here
              </p>

              <Link
                href={`${base}?page=products`}
                onClick={close}
                className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink transition hover:bg-accent hover:text-white"
              >
                Shop the drop
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} />
              </Link>
            </div>
          ) : (
            <ul>
              {lines.map((l: any) => {
                const availableStock = getLineStock(l);
                const stockKnown = availableStock !== 999;

                const maxStock = stockKnown ? Math.max(0, availableStock) : 0;
                const atLimit = !stockKnown || maxStock <= 0 || l.qty >= maxStock;
                const overStock = stockKnown && l.qty > maxStock;

                const lineImg = getLineImage(l);
                const productHref = buildLineProductHref(base, l);

                console.log(
                  `📊 [SUMMARY] ${l.name} | Variant: ${l.variant ?? "none"} | Variant Stock: ${availableStock} | Qty in cart: ${l.qty} | Max allowed: ${maxStock}`
                );

                return (
                  <li
                    key={`${l.productId}-${l.variant ?? ""}`}
                    className="group flex gap-4 border-b px-6 py-5 transition hover:bg-white/[0.05]"
                    style={{
                      borderColor: "rgba(255, 255, 255, 0.06)",
                    }}
                  >
                    <Link
                      href={productHref}
                      onClick={close}
                      className="relative h-28 w-[88px] shrink-0 cursor-pointer overflow-hidden rounded-lg"
                      style={{
                        backgroundColor: "rgba(255, 255, 255, 0.04)",
                        border: "1px solid rgba(255, 255, 255, 0.12)",
                      }}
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
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          {l.category && (
                            <p className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-white/50">
                              {l.category}
                            </p>
                          )}

                          <Link
                            href={productHref}
                            onClick={close}
                            className="mt-0.5 line-clamp-2 text-[13.5px] font-semibold leading-snug text-white drop-shadow-sm transition hover:text-accent"
                          >
                            {l.name}
                          </Link>

                          {l.variant && (
                            <p className="mt-1 text-[11px] text-white/60">
                              {l.variant}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => void remove(l.productId, l.variant ?? undefined)}
                          aria-label="Remove item"
                          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/60 transition hover:bg-red-500/20 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                        {/* QUANTITY CONTROLS */}
                        <div
                          className="flex h-8 items-center overflow-hidden rounded-lg"
                          style={{
                            backgroundColor: "rgba(255, 255, 255, 0.06)",
                            border: "1px solid rgba(255, 255, 255, 0.15)",
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              const nextQty = Math.max(1, l.qty - 1);
                              console.log("[CartDrawer][Decrement]", {
                                productId: l.productId,
                                variant: l.variant,
                                from: l.qty,
                                to: nextQty,
                                maxStock,
                              });
                              void setQty(l.productId, l.variant ?? undefined, nextQty);
                            }}
                            disabled={l.qty <= 1}
                            aria-label="Decrease quantity"
                            className="flex h-full w-8 cursor-pointer items-center justify-center text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Minus className="h-3 w-3" strokeWidth={2.4} />
                          </button>

                          <span className="w-8 text-center text-[12px] font-bold tabular-nums text-white">
                            {l.qty}
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              if (!stockKnown || maxStock <= 0 || l.qty >= maxStock) {
                                console.log("[CartDrawer][Increment Blocked]", {
                                  productId: l.productId,
                                  variant: l.variant,
                                  qty: l.qty,
                                  maxStock,
                                });
                                return;
                              }

                              const nextQty = Math.min(l.qty + 1, maxStock);
                              console.log("[CartDrawer][Increment]", {
                                productId: l.productId,
                                variant: l.variant,
                                from: l.qty,
                                to: nextQty,
                                maxStock,
                              });
                              void setQty(l.productId, l.variant ?? undefined, nextQty);
                            }}
                            disabled={atLimit}
                            aria-label="Increase quantity"
                            className="flex h-full w-8 cursor-pointer items-center justify-center text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Plus className="h-3 w-3" strokeWidth={2.4} />
                          </button>
                        </div>

                        {/* PRICE */}
                        <div className="text-right">
                          <p className="text-[14px] font-bold tabular-nums text-white drop-shadow-sm">
                            {formatMoney(l.price * l.qty)}
                          </p>

                          {l.qty > 1 && (
                            <p className="text-[10px] text-white/50 tabular-nums">
                              {formatMoney(l.price)} each
                            </p>
                          )}
                        </div>
                      </div>

                      {/* STOCK MESSAGES */}
                      {!stockKnown && (
                        <p className="mt-2 flex items-center gap-1 text-[10px] font-medium text-amber-400">
                          <AlertTriangle className="h-3 w-3" strokeWidth={2.4} />
                          Stock unavailable
                        </p>
                      )}

                      {stockKnown && maxStock === 0 && (
                        <p className="mt-2 flex items-center gap-1 text-[10px] font-medium text-red-400">
                          <AlertTriangle className="h-3 w-3" strokeWidth={2.4} />
                          Out of stock
                        </p>
                      )}

                      {overStock && (
                        <p className="mt-2 flex items-center gap-1 text-[10px] font-medium text-red-400">
                          <AlertTriangle className="h-3 w-3" strokeWidth={2.4} />
                          Only {maxStock} available. Reduce quantity.
                        </p>
                      )}

                      {stockKnown && maxStock > 0 && l.qty === maxStock && (
                        <p className="mt-2 flex items-center gap-1 text-[10px] font-medium text-amber-400">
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
        {lines.length > 0 && (
          <footer
            className="shrink-0 border-t"
            style={{
              borderColor: "rgba(255, 255, 255, 0.08)",
              backgroundColor: "rgba(15, 15, 15, 0.2)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
            }}
          >
            <div className="space-y-2.5 px-6 pb-4 pt-5">
              <div className="flex items-baseline justify-between text-[13px]">
                <span className="text-white/70 drop-shadow-sm">Subtotal</span>
                <span className="font-semibold tabular-nums text-white drop-shadow-sm">
                  {formatMoney(subtotal)}
                </span>
              </div>

              <div className="flex items-baseline justify-between text-[13px]">
                <span className="text-white/70 drop-shadow-sm">Shipping</span>
                <span className="font-semibold tabular-nums text-white drop-shadow-sm">
                  {shipping === 0 ? (
                    <span className="text-accent">Free</span>
                  ) : (
                    formatMoney(shipping)
                  )}
                </span>
              </div>
            </div>

            <div
              className="flex items-baseline justify-between border-t px-6 py-4"
              style={{
                borderColor: "rgba(255, 255, 255, 0.08)",
              }}
            >
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/60 drop-shadow-sm">
                Total
              </span>
              <span className="font-display text-2xl font-bold tabular-nums text-white drop-shadow-md">
                {formatMoney(subtotal + shipping)}
              </span>
            </div>

            <div
              className="border-t px-6 py-5"
              style={{
                borderColor: "rgba(255, 255, 255, 0.08)",
              }}
            >
              <Link
                href={`${base}?page=checkout`}
                onClick={close}
                className="group relative flex cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-white py-4 text-[11.5px] font-bold uppercase tracking-[0.2em] text-ink shadow-lg transition-all duration-300 hover:bg-accent hover:text-white"
              >
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-black/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <Lock className="relative h-3.5 w-3.5" strokeWidth={2.4} />
                <span className="relative">Checkout</span>
                <ArrowRight className="relative h-3.5 w-3.5 transition-transform group-hover:translate-x-1" strokeWidth={2.4} />
              </Link>

              <Link
                href={`${base}?page=cart`}
                onClick={close}
                className="mt-3.5 block cursor-pointer text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60 transition hover:text-white"
              >
                View full bag
              </Link>

              <p className="mt-3 text-center text-[9.5px] uppercase tracking-[0.16em] text-white/40">
                Secure · UPI · Cards · COD
              </p>
            </div>
          </footer>
        )}
      </aside>
    </>
  );
}

// TOASTS (Unchanged)
export function Toasts() {
  const { toasts, dismissToast, open } = useCart();

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[100] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2 sm:left-auto sm:right-6 sm:translate-x-0">
      {toasts.map((t: any) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-center gap-3 overflow-hidden rounded-xl border p-3 shadow-2xl"
          style={{
            backgroundColor: "rgba(15, 15, 15, 0.35)",
            backdropFilter: "blur(28px) saturate(180%)",
            WebkitBackdropFilter: "blur(28px) saturate(180%)",
            borderColor: "rgba(255, 255, 255, 0.12)",
            color: "#F5F5F5",
          }}
        >
          {t.image && (
            <img
              src={t.image}
              alt=""
              className="h-12 w-10 shrink-0 rounded-md object-cover"
            />
          )}

          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-500">
                <Check className="h-2 w-2 text-white" strokeWidth={3} />
              </span>
              {t.title}
            </p>

            <p className="mt-0.5 truncate text-[13px] font-medium">
              {t.body}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              dismissToast(t.id);
              open();
            }}
            className="shrink-0 cursor-pointer rounded-lg bg-accent px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-accent/90"
          >
            View
          </button>
        </div>
      ))}
    </div>
  );
}