// src/templates/fashion/atelier/sections/CategoryGrid.tsx

"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionTitle } from "../ui/primitives";
import type { UICategory } from "@/lib/store-data";

function isActiveCategory(cat: any): boolean {
  if (!cat || typeof cat !== "object") return false;
  if (cat.isActive === false || cat.active === false) return false;
  if (
    cat.status !== undefined &&
    cat.status !== null &&
    String(cat.status).trim() !== ""
  ) {
    return String(cat.status).trim().toLowerCase() === "active";
  }
  return true;
}

// ═══════════════════════════════════════════════════════
// 🎨 CATEGORY GRID — Modern Editorial
// ═══════════════════════════════════════════════════════
export function AtelierCategoryGrid({
  categories,
  base,
}: {
  categories: UICategory[];
  base: string;
}) {
  const activeCategories = Array.isArray(categories)
    ? categories.filter(isActiveCategory)
    : [];

  if (activeCategories.length === 0) return null;

  const [featured, ...rest] = activeCategories;

  return (
    <section className="bg-bone py-20 lg:py-28">
      <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
        <SectionTitle
          eyebrow="01 — Collections"
          title="Shop by"
          emphasis="category"
          description="Curated edits. Every piece made to be worn hard and kept for years."
          action={{ label: "View everything", href: `${base}?page=products` }}
        />

        {/* ═══════════ GRID — Modern Editorial Layout ═══════════ */}
        <div className="mt-12 grid gap-4 md:grid-cols-12">
          {/* Featured — Big card left */}
          {featured && (
            <CategoryCard
              cat={featured}
              base={base}
              className="md:col-span-6 md:row-span-2 aspect-[4/5] md:aspect-auto md:min-h-[640px]"
              big
            />
          )}

          {/* Right side — stacked smaller cards */}
          <div className="grid gap-4 md:col-span-6 md:grid-cols-2">
            {rest.slice(0, 4).map((cat) => (
              <CategoryCard
                key={cat.id}
                cat={cat}
                base={base}
                className="aspect-[4/5]"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════
// CATEGORY CARD — Editorial Style
// ═══════════════════════════════════════════════════════
function CategoryCard({
  cat,
  base,
  className = "",
  big = false,
}: {
  cat: UICategory;
  base: string;
  className?: string;
  big?: boolean;
}) {
  return (
    <Link
      href={`${base}?page=collection&category=${cat.slug}`}
      className={`group relative block overflow-hidden rounded-sm bg-bone-2 ${className}`}
    >
      {/* Image */}
      {cat.image ? (
        <img
          src={cat.image}
          alt={cat.name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-[1200ms] ease-out group-hover:scale-[1.08]"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-ink/20 to-ink/40">
          <span className="text-xs uppercase tracking-widest text-white/40">
            {cat.name}
          </span>
        </div>
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />

      {/* Content bottom */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white">
        <div className="min-w-0 flex-1">
          {/* Category name */}
          <h3
            className={`font-display font-medium leading-[1.05] tracking-[-0.02em] ${
              big
                ? "text-[clamp(2.5rem,4vw,4rem)]"
                : "text-[clamp(1.75rem,2.5vw,2.5rem)]"
            }`}
          >
            {cat.name}
          </h3>

          {/* Description or fallback */}
          <p className="mt-2 max-w-xs text-[13px] leading-snug text-white/60">
            {cat.description || `Explore our ${cat.name.toLowerCase()} collection`}
          </p>

          {/* CTA */}
          <div className="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/90">
            <span className="transition group-hover:text-accent-2">
              Shop now
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
          </div>
        </div>

        {/* Arrow button */}
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 backdrop-blur-md transition-all group-hover:bg-white group-hover:text-ink">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}