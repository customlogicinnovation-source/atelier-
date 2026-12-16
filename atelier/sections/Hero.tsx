// src/templates/fashion/atelier/sections/Hero.tsx

"use client";

import Link from "next/link";
import { ArrowRight, Tag } from "lucide-react";
import type { UIStore, UIProduct } from "@/lib/store-data";
import { formatMoney } from "@/lib/format";

// ═══════════════════════════════════════════════════════
// DISCOUNT HELPER
// ═══════════════════════════════════════════════════════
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

// ═══════════════════════════════════════════════════════
// HERO-LEVEL OFFER LABEL (works without a spotlight product)
// ═══════════════════════════════════════════════════════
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

  return rawOffer.code
    ? `${rawOffer.code} — ${amountLabel}`
    : amountLabel;
}

// ═══════════════════════════════════════════════════════
// HERO
// ═══════════════════════════════════════════════════════
export function AtelierHero({
  store,
  base,
  spotlight,
}: {
  store: UIStore;
  base: string;
  spotlight?: UIProduct | null;
}) {
  const brand = store.name || "Store";
  const tagline = store.tagline || "New arrivals, made with love.";
  const about = store.about || "";
  const heroImage = store.heroImage;

  // Spotlight-level discount (needs a product price)
  const basePrice = Number(spotlight?.price) || 0;
  const discount = getDiscountInfo(store, basePrice);

  // Hero-level offer label (independent of spotlight)
  const offerLabel = getOfferLabel(store);

  return (
    <section className="relative isolate min-h-[80svh] overflow-hidden bg-ink text-white">
      {/* Background Image */}
      {heroImage && (
        <img
          src={heroImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center opacity-60"
        />
      )}

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/60 to-ink" />

      {/* Content */}
      <div className="relative mx-auto flex min-h-[80svh] max-w-[1400px] flex-col items-center justify-center px-5 py-20 text-center lg:px-10">
        {/* Hero-level offer pill — always visible if store has an active discount */}
        

        {/* Brand eyebrow */}
      

        {/* Main Heading */}
        <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.5rem,6vw,5rem)] font-medium leading-[1.05] tracking-[-0.02em]">
          {tagline}
        </h1>

        {/* About text */}
        {about && (
          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-white/70">
            {about}
          </p>
        )}

        {/* CTA Buttons */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`${base}?page=products`}
            className="group inline-flex items-center gap-2 bg-white px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink transition hover:bg-accent hover:text-white"
          >
            Shop now
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href={`${base}?page=about`}
            className="inline-flex items-center gap-2 border border-white/40 px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-white hover:text-ink"
          >
            Learn more
          </Link>
        </div>

        {/* Spotlight product (optional) */}
        {spotlight && (
          <Link
            href={`${base}?page=product&product=${spotlight.slug}`}
            className="group mt-12 inline-flex items-center gap-3 border border-white/20 bg-white/5 px-4 py-3 backdrop-blur transition hover:border-white/40"
          >
            {spotlight.image && (
              <div className="relative shrink-0">
                <img
                  src={spotlight.image}
                  alt={spotlight.name}
                  className="h-12 w-12 object-cover"
                />
                {discount && (
                  <span className="absolute -left-1 -top-1 inline-flex items-center gap-0.5 rounded-full bg-accent px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white shadow">
                    <Tag className="h-2 w-2" />
                    {discount.percentOff}%
                  </span>
                )}
              </div>
            )}
            <div className="text-left">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent-2">
                New arrival
              </p>
              <p className="mt-0.5 truncate text-sm font-medium">
                {spotlight.name}
              </p>

              {/* Price with strikethrough */}
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold text-white">
                  {formatMoney(discount ? discount.finalPrice : spotlight.price)}
                </p>
                {discount && (
                  <p className="text-[10px] text-white/50 line-through">
                    {formatMoney(discount.originalPrice)}
                  </p>
                )}
              </div>

              {/* Offer code */}
              {discount?.code && (
                <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.15em] text-accent-2">
                  Code: {discount.code}
                </p>
              )}
            </div>
            <ArrowRight className="ml-2 h-4 w-4 text-white/60 transition-transform group-hover:translate-x-1" />
          </Link>
        )}
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════
// MARQUEE — Scrolling text strip
// ═══════════════════════════════════════════════════════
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