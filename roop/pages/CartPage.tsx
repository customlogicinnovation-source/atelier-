// src/templates/beauty/roop/pages/CartPage.tsx

"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Tag,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/components/cart";
import { getSwatchHex } from "@/components/variation/beauty-shades";
import { formatMoney } from "@/lib/format";
import type { UIProduct } from "@/lib/store-data";

function resolveLineImage(line: any, products: UIProduct[] = []): string {
  const direct =
    line?.image ||
    line?.imageUrl ||
    (Array.isArray(line?.images) && typeof line.images[0] === "string"
      ? line.images[0]
      : line?.images?.[0]?.url);
  if (direct && String(direct).trim()) return String(direct).trim();

  const prod = (products || []).find(
    (p: any) => String(p?.id) === String(line?.productId)
  ) as any;
  if (!prod) return "";

  const combos = Array.isArray(prod?.variantCombinations)
    ? prod.variantCombinations
    : Array.isArray(prod?.variants)
      ? prod.variants
      : [];

  const variantStr = String(line?.variant || "").toLowerCase();
  if (variantStr && combos.length > 0) {
    const matched = combos.find((v: any) => {
      if (!v || v?.name === "__SIZE_GUIDE__") return false;
      const vals = Object.values(v?.options || {}).map((x) =>
        String(x ?? "").toLowerCase()
      );
      return (
        vals.some((val) => val && variantStr.includes(val)) ||
        String(v?.name || "").toLowerCase() === variantStr
      );
    });
    const vImg =
      (Array.isArray(matched?.images) &&
        (typeof matched.images[0] === "string"
          ? matched.images[0]
          : matched.images[0]?.url)) ||
      (typeof matched?.image === "string" ? matched.image : matched?.image?.url);
    if (vImg && String(vImg).trim()) return String(vImg).trim();
  }

  return String(prod?.image || "").trim();
}

export function RoopCartPage({
  base,
  products = [],
  stockMap = {},
}: {
  base: string;
  products?: UIProduct[];
  stockMap?: Record<string, number>;
}) {
  const cart = useCart() as any;
  const { lines, remove, clear, add } = cart;
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);

  const items = Array.isArray(lines) ? lines : [];

 const handleRemoveItem = async (item: any, lineKey: string) => {
  const pid = String(item?.productId ?? item?.id ?? "").trim();
  const variant = item?.variant;
  const currentQty = Number(item?.qty) || 1;

  if (typeof remove === "function") {
    // 1. Try (productId, variant) signature first (most common in CartProvider)
    if (pid) {
      await remove(pid, variant);
    }
    // 2. Also try single-arg key/id signatures
    const singleKeys = [item?.key, item?.lineKey, item?.id, lineKey].filter(
      (v) => v !== undefined && v !== null && String(v).trim() !== ""
    );
    for (const k of singleKeys) {
      await remove(k);
    }
  }

  // 3. Fallback: decrement full qty via add(item, -qty) if cart still retains it
  if (typeof cart?.setQty === "function" && (item?.key || pid)) {
    await cart.setQty(item?.key || pid, 0);
  }
};

  const handleLineQty = async (item: any, lineKey: string, nextQty: number) => {
    const safeNext = Math.max(1, Number(nextQty) || 1);
    const currentQty = Number(item?.qty) || 1;
    if (safeNext === currentQty) return;

    if (typeof cart?.updateQty === "function") {
      await cart.updateQty(item?.key || lineKey, safeNext);
      return;
    }
    if (typeof cart?.setQty === "function") {
      await cart.setQty(item?.key || lineKey, safeNext);
      return;
    }
    if (typeof cart?.updateQuantity === "function") {
      await cart.updateQuantity(item?.key || lineKey, safeNext);
      return;
    }
    if (typeof add === "function") {
      await add(
        {
          productId: String(item?.productId || item?.id || ""),
          name: item?.name || "Product",
          image: item?.image || "",
          price: Number(item?.price) || 0,
          category: item?.category || "",
          variant: item?.variant,
          maxStock: item?.maxStock,
        },
        safeNext - currentQty
      );
    }
  };

  const subtotal = useMemo(() => {
    return items.reduce((sum: number, item: any) => {
      const price = Number(item?.price) || 0;
      const qty = Number(item?.qty) || 0;
      return sum + price * qty;
    }, 0);
  }, [items]);

  const freeShippingThreshold = 999;
  const shippingFee =
    subtotal <= 0 || subtotal >= freeShippingThreshold ? 0 : 79;
  const discountAmount = appliedPromo ? Math.round(subtotal * 0.1) : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoCode.trim().toUpperCase();
    if (!cleaned) return;
    setAppliedPromo(cleaned);
  };

  if (items.length === 0) {
    return (
      <section className="min-h-[70vh] bg-gradient-to-b from-[#FFF8FA] via-white to-[#FCF2F5] px-4 py-14 text-[#1E191B] sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-xl border border-white/80 bg-white/75 p-10 text-center shadow-[0_18px_40px_-22px_rgba(142,59,82,0.22)] backdrop-blur-xl">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FBF2F4] text-[#8E3B52] shadow-2xs ring-1 ring-rose-200/70">
            <ShoppingBag className="h-6 w-6" strokeWidth={1.6} />
          </div>
          <h1 className="mt-4 font-display text-2xl font-semibold text-[#1E191B]">
            Your Beauty Bag Is Empty
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#6B5B60] sm:text-sm">
            Explore our lip glosses, matte lipsticks, and curated shade edits to
            build your look.
          </p>
          <Link
            href={`${base}?page=products`}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#1E191B] to-[#8E3B52] px-6 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-white shadow-sm transition hover:brightness-110"
          >
            <span>Explore Shades</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-gradient-to-b from-[#FFF8FA] via-white to-[#FCF2F5] px-4 py-8 text-[#1E191B] sm:px-6 lg:px-10 lg:py-12">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rose-200/60 pb-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#8E3B52]">
              <Sparkles className="h-3 w-3" />
              <span>ROOP BEAUTY BAG</span>
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[#1E191B]">
              Shopping Bag
            </h1>
          </div>

          <button
            type="button"
            onClick={clear}
            className="cursor-pointer text-[11px] font-bold uppercase tracking-[0.14em] text-[#6B5B60] underline underline-offset-4 transition hover:text-[#8E3B52]"
          >
            Clear Bag
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-8">
            {items.map((item: any, idx: number) => {
              const lineKey = String(
                item?.key ||
                  item?.lineKey ||
                  `${item?.productId || "item"}::${item?.variant || idx}`
              );
              const imgSrc = resolveLineImage(item, products);
              const price = Number(item?.price) || 0;
              const qty = Number(item?.qty) || 1;
              const maxStock =
                item?.maxStock ??
                stockMap[String(item?.productId)] ??
                99;

              return (
                <div
                  key={lineKey}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-white/80 bg-white/75 p-4 shadow-[0_14px_32px_-22px_rgba(142,59,82,0.22)] backdrop-blur-xl transition hover:border-rose-200/90 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    <Link
                      href={`${base}?page=product&product=${encodeURIComponent(
                        String(item?.productSlug || item?.productId || "")
                      )}`}
                      className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-rose-200/70 bg-[#F8EAEC]"
                    >
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={item?.name || "Product"}
                          className="h-full w-full object-cover object-center"
                        />
                      ) : null}
                    </Link>

                    <div className="min-w-0">
                      <Link
                        href={`${base}?page=product&product=${encodeURIComponent(
                          String(item?.productSlug || item?.productId || "")
                        )}`}
                        className="font-display text-base font-semibold text-[#1E191B] transition hover:text-[#8E3B52]"
                      >
                        {item?.name}
                      </Link>
                      {item?.variant && (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5B60]">
                          <span
                            className="h-3 w-3 shrink-0 rounded-full border border-black/20"
                            style={{
                              backgroundColor: getSwatchHex(String(item.variant)),
                            }}
                          />
                          <span>Shade / Option: {item.variant}</span>
                        </p>
                      )}
                      <p className="mt-1 text-xs font-bold tabular-nums text-[#1E191B]">
                        {formatMoney(price)} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="inline-flex h-9 items-center rounded-lg border border-rose-200/80 bg-white/85 backdrop-blur-xs">
                      <button
                        type="button"
                        onClick={() => handleLineQty(item, lineKey, qty - 1)}
                        disabled={qty <= 1}
                        aria-label="Decrease quantity"
                        className="flex h-full w-8 cursor-pointer items-center justify-center text-[#1E191B] transition hover:text-[#8E3B52] disabled:opacity-35"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleLineQty(item, lineKey, qty + 1)}
                        disabled={qty >= maxStock}
                        aria-label="Increase quantity"
                        className="flex h-full w-8 cursor-pointer items-center justify-center text-[#1E191B] transition hover:text-[#8E3B52] disabled:opacity-35"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <p className="min-w-[76px] text-right text-sm font-bold tabular-nums text-[#1E191B]">
                      {formatMoney(price * qty)}
                    </p>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item, lineKey)}
                      aria-label="Remove item"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#6B5B60] transition hover:bg-rose-100 hover:text-[#8E3B52]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Glass Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="rounded-xl border border-white/85 bg-white/75 p-5 shadow-[0_18px_42px_-22px_rgba(142,59,82,0.25)] backdrop-blur-xl sm:p-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#1E191B]">
                Order Summary
              </h2>

              <form onSubmit={handleApplyPromo} className="mt-4 flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8E3B52]" />
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Promo code"
                    className="h-9 w-full rounded-lg border border-rose-200/80 bg-white/85 pl-8 pr-3 text-xs text-[#1E191B] outline-none transition focus:border-[#8E3B52] focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="h-9 cursor-pointer rounded-lg border border-[#1E191B] bg-white/85 px-3.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#1E191B] transition hover:bg-[#1E191B] hover:text-white"
                >
                  Apply
                </button>
              </form>

              {appliedPromo && (
                <p className="mt-2 text-[11px] font-semibold text-[#8E3B52]">
                  Code {appliedPromo} applied
                </p>
              )}

              <dl className="mt-5 space-y-2.5 border-t border-rose-200/60 pt-4 text-xs tabular-nums">
                <div className="flex justify-between">
                  <dt className="text-[#6B5B60]">Subtotal</dt>
                  <dd className="font-semibold text-[#1E191B]">
                    {formatMoney(subtotal)}
                  </dd>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#8E3B52]">
                    <dt>Offer Savings</dt>
                    <dd className="font-semibold">
                      −{formatMoney(discountAmount)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-[#6B5B60]">Shipping</dt>
                  <dd className="font-semibold text-[#1E191B]">
                    {shippingFee === 0 ? "FREE" : formatMoney(shippingFee)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-rose-200/60 pt-3 text-sm font-bold text-[#1E191B]">
                  <dt>Estimated Total</dt>
                  <dd>{formatMoney(grandTotal)}</dd>
                </div>
              </dl>

              <Link
                href={`${base}?page=checkout`}
                className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#1E191B] via-[#3B1822] to-[#8E3B52] text-[11px] font-bold uppercase tracking-[0.16em] text-white shadow-sm transition hover:brightness-110"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default RoopCartPage;