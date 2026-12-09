// src/templates/fashion/aakar/sections/Hero.tsx

"use client";

import Link from "next/link";
import { ArrowRight, Sparkles, Tag } from "lucide-react";
import type { UIStore, UIProduct } from "@/lib/store-data";
import { formatMoney } from "@/lib/format";

function getDiscountInfo(store: UIStore, basePrice: number) {
  const discounts = Array.isArray(store.discounts) ? store.discounts : [];
  const activeOffer = discounts.length > 0 ? discounts[0] : null;

  if (!activeOffer || basePrice <= 0) return null;

  const type = String(activeOffer.type || "").toUpperCase().trim();
  const value =
    Number(String(activeOffer.value ?? 0).replace("%", "")) || 0;

  if (value <= 0) return null;

  let finalPrice = basePrice;

  if (
    type === "PERCENTAGE" ||
    type === "PERCENT" ||
    type === "PERCENTAGE_DISCOUNT"
  ) {
    finalPrice = basePrice - (basePrice * value) / 100;
  } else if (
    type === "FIXED" ||
    type === "FLAT" ||
    type === "AMOUNT" ||
    type === "FIXED_DISCOUNT"
  ) {
    finalPrice = basePrice - value;
  } else {
    return null;
  }

  finalPrice = Math.max(0, finalPrice);

  if (finalPrice >= basePrice) return null;

  return {
    finalPrice,
    originalPrice: basePrice,
    percentOff: Math.round(((basePrice - finalPrice) / basePrice) * 100),
    code: activeOffer.code,
  };
}

function getOfferLabel(store: UIStore): string | null {
  const discounts = Array.isArray(store.discounts) ? store.discounts : [];
  const rawOffer = discounts.length > 0 ? discounts[0] : null;

  if (!rawOffer) return null;

  const type = String(rawOffer.type || "").toUpperCase().trim();
  const value =
    Number(String(rawOffer.value ?? 0).replace("%", "")) || 0;

  if (value <= 0) return null;

  const isPercent = [
    "PERCENTAGE",
    "PERCENT",
    "PERCENTAGE_DISCOUNT",
  ].includes(type);

  const amountLabel = isPercent ? `${value}% OFF` : `₹${value} OFF`;

  return rawOffer.code ? `${rawOffer.code} — ${amountLabel}` : amountLabel;
}

export function AakarHero({
  store,
  base,
  spotlight,
}: {
  store: UIStore;
  base: string;
  spotlight?: UIProduct | null;
}) {
  const brand = store.name || "Aakar";
  const tagline = store.tagline || "Sculpted silhouettes, crafted to endure.";
  const about = store.about || "";
  const heroImage = store.heroImage;

  const basePrice = Number(spotlight?.price) || 0;
  const discount = getDiscountInfo(store, basePrice);
  const offerLabel = getOfferLabel(store);

  return (
    <section className="relative isolate min-h-[78svh] overflow-hidden bg-ink text-white">
      {heroImage && (
        <img
          src={heroImage}
          alt={brand}
          className="absolute inset-0 h-full w-full scale-105 object-cover object-center opacity-55 transition-transform duration-[2200ms] ease-out"
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-b from-ink/50 via-ink/65 to-ink" />
      <div
        className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-accent/20 blur-[140px]"
        style={{ animation: "aakarFloat 13s ease-in-out infinite" }}
      />

      <div className="relative mx-auto flex min-h-[78svh] max-w-[1400px] flex-col items-center justify-center px-5 py-20 text-center lg:px-10">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          <span className="text-[10.5px] font-bold uppercase tracking-[0.26em] text-white/85">
            {offerLabel || `${brand} · Signature Collection`}
          </span>
        </div>

        <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.4rem,6vw,5rem)] font-medium leading-[1.04] tracking-[-0.025em] text-white">
          {tagline}
        </h1>

        {about && (
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/70">
            {about}
          </p>
        )}

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            href={`${base}?page=products`}
            className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-white px-7 py-4 text-[12px] font-bold uppercase tracking-[0.18em] text-ink shadow-lg transition-all duration-300 hover:scale-[1.02] hover:bg-accent hover:text-white"
          >
            <span>Shop now</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <Link
            href={`${base}?page=about`}
            className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/[0.04] px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm transition-all duration-300 hover:border-white hover:bg-white hover:text-ink"
          >
            Learn more
          </Link>
        </div>

        {spotlight && (
          <Link
            href={`${base}?page=product&product=${spotlight.slug || spotlight.id}`}
            className="group mt-11 inline-flex max-w-md items-center gap-3.5 rounded-2xl border border-white/20 bg-white/[0.07] px-4 py-3 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/[0.11]"
          >
            {spotlight.image && (
              <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-black/30">
                <img
                  src={spotlight.image}
                  alt={spotlight.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                {discount && (
                  <span className="absolute -left-1 -top-1 inline-flex items-center gap-0.5 rounded-full bg-accent px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white shadow">
                    <Tag className="h-2 w-2" />
                    {discount.percentOff}%
                  </span>
                )}
              </div>
            )}
            <div className="min-w-0 text-left">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.22em] text-accent">
                Spotlight silhouette
              </p>
              <p className="mt-0.5 truncate text-sm font-semibold text-white">
                {spotlight.name}
              </p>

              <div className="mt-0.5 flex items-center gap-2 tabular-nums">
                <p className="text-xs font-bold text-white">
                  {formatMoney(
                    discount ? discount.finalPrice : spotlight.price
                  )}
                </p>
                {discount && (
                  <p className="text-[10.5px] text-white/50 line-through">
                    {formatMoney(discount.originalPrice)}
                  </p>
                )}
              </div>

              {discount?.code && (
                <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-accent">
                  Code: {discount.code}
                </p>
              )}
            </div>
            <ArrowRight className="ml-1 h-4 w-4 shrink-0 text-white/70 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-white" />
          </Link>
        )}
      </div>
    </section>
  );
}

export function Marquee({
  items,
  dark = false,
}: {
  items: string[];
  dark?: boolean;
}) {
  return (
    <div
      className={`overflow-hidden border-y ${
        dark
          ? "border-white/10 bg-ink text-white"
          : "border-line bg-bone text-ink"
      }`}
    >
      <div className="flex whitespace-nowrap py-4">
        <div className="flex shrink-0 items-center gap-10 pr-10 font-display text-lg font-medium uppercase tracking-[0.14em] md:text-xl">
          {Array.from({ length: 4 }).flatMap((_, r) =>
            items.map((it, i) => (
              <span key={`${r}-${i}`} className="flex items-center gap-10">
                <span>{it}</span>
                <span className="text-accent">✦</span>
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}