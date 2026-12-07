// src/templates/fashion/atelier/sections/FeaturedDrops.tsx

"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
    } catch {
      // fallback to comma-separated string
    }
    return rawTags.split(",").map((t) => t.toLowerCase().trim());
  }
  return [];
}

function hasNewTag(product: UIProduct): boolean {
  const tags = parseProductTags(product);
  return tags.some((tag) =>
    ["new", "new-arrival", "new-arrivals", "new arrival", "new arrivals"].includes(
      tag
    )
  );
}

function hasSaleTag(product: UIProduct): boolean {
  const tags = parseProductTags(product);
  return tags.some((tag) =>
    ["sale", "on-sale", "on sale", "last-chance", "last chance", "clearance"].includes(
      tag
    )
  );
}

export function AtelierFeaturedDrops({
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
          (p) => hasSaleTag(p) || Boolean(p.compareAt && p.compareAt > p.price)
        )
  ).slice(0, 8);
  const shown = list.length ? list : products.slice(0, 8);

  const scroll = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir * Math.min(el.clientWidth * 0.8, 720),
      behavior: "smooth",
    });
  };

  return (
    <section id="drops" className="border-t border-line bg-bone py-20 lg:py-28">
      <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
        <SectionTitle
          eyebrow="02 — This week"
          title="Featured"
          emphasis="drops"
          description="Curated by the studio. Limited quantities."
          action={{ label: "Shop all", href: `${base}?page=products` }}
        />

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
          <div className="flex gap-1">
            {(
              [
                ["featured", "Editor's picks"],
                ["new", "New arrivals"],
                ["sale", "Last chance"],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                onClick={() => setTab(k)}
                className={`px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.16em] transition-all cursor-pointer ${
                  tab === k ? "bg-ink text-white" : "text-stone hover:text-ink"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <div className="hidden gap-2 md:flex">
            <button
              onClick={() => scroll(-1)}
              className="flex h-10 w-10 items-center justify-center border border-line transition hover:border-ink hover:bg-ink hover:text-white cursor-pointer"
              aria-label="scroll previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => scroll(1)}
              className="flex h-10 w-10 items-center justify-center border border-line transition hover:border-ink hover:bg-ink hover:text-white cursor-pointer"
              aria-label="scroll next"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="-mx-5 mt-8 lg:mx-0">
          <div
            ref={railRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 lg:px-0"
          >
            {shown.map((p, i) => (
              <div
                key={p.id}
                className="w-[72vw] shrink-0 snap-start sm:w-[44vw] lg:w-[calc((100%-3rem)/4)]"
              >
                <ProductCard
                  product={p}
                  base={base}
                  index={i}
                  priority={i < 2}
                  stock={stockMap[String(p.id)] ?? (p as any).stock ?? p.inventory}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AtelierFeaturedDrops;