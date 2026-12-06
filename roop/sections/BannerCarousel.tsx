// src/templates/beauty/roop/sections/BannerCarousel.tsx

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

export interface BannerSlide {
  id?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  image?: string | null;
  ctaLabel?: string;
  ctaHref?: string;
}

export function RoopBannerCarousel({
  base,
  slides = [],
}: {
  base: string;
  slides?: BannerSlide[];
}) {
  const [activeIdx, setActiveIdx] = useState(0);

  if (!slides || slides.length === 0) return null;

  const safeIdx = ((activeIdx % slides.length) + slides.length) % slides.length;
  const current = slides[safeIdx];

  const resolveLink = (href?: string) => {
    if (!href) return `${base}?page=products`;
    if (href.startsWith("http") || href.startsWith("/")) return href;
    if (href.startsWith("?")) return `${base}${href}`;
    return `${base}?page=${href}`;
  };

  return (
    <section className="relative overflow-hidden border-y border-rose-200/70 bg-[#FBF2F3]">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-6 px-4 py-8 sm:flex-row sm:px-6 lg:px-10">
        <div className="max-w-xl">
          {current.eyebrow && (
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6D75]">
              {current.eyebrow}
            </p>
          )}
          <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#1E191B] sm:text-3xl">
            {current.title}
          </h2>
          {current.subtitle && (
            <p className="mt-1.5 text-xs leading-relaxed text-[#5C4E53] sm:text-sm">
              {current.subtitle}
            </p>
          )}
          {current.ctaLabel && (
            <Link
              href={resolveLink(current.ctaHref)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-sm bg-[#1E191B] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-rose-900"
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setActiveIdx((prev) => prev - 1)}
                aria-label="Previous slide"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rose-200 bg-white text-[#1E191B] hover:border-[#1E191B]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-xs font-bold tabular-nums text-[#5C4E53]">
                {safeIdx + 1} / {slides.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveIdx((prev) => prev + 1)}
                aria-label="Next slide"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rose-200 bg-white text-[#1E191B] hover:border-[#1E191B]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default RoopBannerCarousel;