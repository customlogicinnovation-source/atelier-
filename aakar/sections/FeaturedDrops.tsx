// src/templates/fashion/aakar/sections/FeaturedDrops.tsx

"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { SectionTitle } from "../ui/primitives";
import { ProductCard } from "../ui/ProductCard";
import type { UIProduct } from "@/lib/store-data";

function parseProductTags(product: UIProduct): string[] {
  const rawTags = (product as any).tags;
  if (Array.isArray(rawTags)) {
    return rawTags.map((t) => String(t).toLowerCase().trim());
  }
  if (typeof rawTags === "string" && rawTags.trim()) {
    try {
      const parsed = JSON.parse(rawTags);
      if (Array.isArray(parsed)) {
        return parsed.map((t) => String(t).toLowerCase().trim());
      }
    } catch {}
    return rawTags.split(",").map((t) => t.toLowerCase().trim());
  }
  return [];
}

function hasNewTag(product: UIProduct): boolean {
  const tags = parseProductTags(product);
  return tags.some((tag) =>
    [
      "new",
      "new-arrival",
      "new-arrivals",
      "new arrival",
      "new arrivals",
    ].includes(tag)
  );
}

function hasSaleTag(product: UIProduct): boolean {
  const tags = parseProductTags(product);
  return tags.some((tag) =>
    [
      "sale",
      "on-sale",
      "on sale",
      "last-chance",
      "last chance",
      "clearance",
    ].includes(tag)
  );
}

export function AakarFeaturedDrops({
  products,
  base,
  stockMap = {},
}: {
  products: UIProduct[];
  base: string;
  stockMap?: Record<string, number>;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<"featured" | "new" | "sale">("featured");

  if (products.length === 0) return null;

  const list = (
    tab === "featured"
      ? products.filter((p) => p.featured)
      : tab === "new"
        ? products.filter((p) => hasNewTag(p) || p.isNew)
        : products.filter(
            (p) =>
              hasSaleTag(p) || Boolean(p.compareAt && p.compareAt > p.price)
          )
  ).slice(0, 8);
  const shown = list.length ? list : products.slice(0, 8);

  const scroll = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir * Math.min(el.clientWidth * 0.82, 760),
      behavior: "smooth",
    });
  };

  return (
    <section
      id="drops"
      className="relative overflow-hidden border-t border-line bg-[#FAF7F2] py-20 lg:py-28"
    >
      <div className="pointer-events-none absolute -left-32 bottom-10 h-80 w-80 rounded-full bg-accent/10 blur-[130px]" />

      <div className="relative mx-auto max-w-[1600px] px-5 lg:px-10">
        <SectionTitle
          eyebrow="02 — Atelier Edit"
          title="Signature"
          emphasis="releases"
          description="Small-batch tailoring and heirloom weaves crafted in limited runs for each season."
          action={{ label: "View all pieces", href: `${base}?page=products` }}
        />

        {/* FILTER TABS + RAIL CONTROLS */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line/80 bg-white p-2.5 shadow-2xs sm:px-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ["featured", "House picks"],
                ["new", "New arrivals"],
                ["sale", "Archive edit"],
              ] as const
            ).map(([k, l]) => {
              const active = tab === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setTab(k)}
                  className={`relative inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] transition-all duration-300 ${
                    active
                      ? "bg-ink text-white shadow-xs"
                      : "text-stone hover:bg-[#FAF7F2] hover:text-ink"
                  }`}
                >
                  {active && <Sparkles className="h-3 w-3 text-accent" />}
                  <span>{l}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden font-mono text-[10.5px] font-semibold uppercase tracking-widest text-stone sm:inline">
              {shown.length} {shown.length === 1 ? "piece" : "pieces"}
            </span>
            <button
              type="button"
              onClick={() => scroll(-1)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line bg-[#FAF7F2] text-ink transition-all duration-200 hover:scale-105 hover:border-ink hover:bg-ink hover:text-white"
              aria-label="Scroll previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line bg-[#FAF7F2] text-ink transition-all duration-200 hover:scale-105 hover:border-ink hover:bg-ink hover:text-white"
              aria-label="Scroll next"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* HORIZONTAL SNAP RAIL */}
        <div className="-mx-5 mt-8 lg:mx-0">
          <div
            key={tab}
            ref={railRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 pb-4 lg:gap-5 lg:px-0"
          >
            {shown.map((p, i) => (
              <div
                key={`${tab}-${p.id}`}
                className="w-[76vw] shrink-0 snap-start sm:w-[46vw] lg:w-[calc((100%-3.75rem)/4)]"
              >
                <ProductCard
                  product={p}
                  base={base}
                  index={i}
                  priority={i < 2}
                  stock={
                    stockMap[String(p.id)] ?? (p as any).stock ?? p.inventory
                  }
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AakarFeaturedDrops;