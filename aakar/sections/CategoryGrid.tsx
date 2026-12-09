// src/templates/fashion/aakar/sections/CategoryGrid.tsx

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

export function AakarCategoryGrid({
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

  const pillars = activeCategories.slice(0, 8);
  const staggerClasses = [
    "lg:mt-0",
    "lg:mt-10",
    "lg:mt-3",
    "lg:mt-12",
  ];

  return (
    <section className="bg-bone py-20 lg:py-28">
      <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
        <SectionTitle
          eyebrow="01 — Curated Chapters"
          title="Explore by"
          emphasis="silhouette"
          description="Distinctive Indian tailoring and contemporary drape edits arranged across staggered lookbook pillars."
          action={{ label: "All collections", href: `${base}?page=products` }}
        />

        {/* STAGGERED RUNWAY PILLARS */}
        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-start lg:gap-6">
          {pillars.map((cat, idx) => (
            <PillarCard
              key={cat.id || cat.slug || idx}
              cat={cat}
              base={base}
              index={idx}
              staggerClass={staggerClasses[idx % staggerClasses.length]}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function PillarCard({
  cat,
  base,
  index,
  staggerClass = "",
}: {
  cat: UICategory;
  base: string;
  index: number;
  staggerClass?: string;
}) {
  return (
    <Link
      href={`${base}?page=collection&category=${cat.slug}`}
      style={{
        animation: `aakarCardUp 480ms cubic-bezier(0.22,1,0.36,1) ${Math.min(
          index * 65,
          360
        )}ms both`,
      }}
      className={`group relative block aspect-[3/4] overflow-hidden rounded-3xl border border-line/80 bg-bone-2 shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:shadow-xl ${staggerClass}`}
    >
      {cat.image ? (
        <img
          src={cat.image}
          alt={cat.name}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-[1200ms] ease-out group-hover:scale-110"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-ink/20 to-ink/40">
          <span className="font-display text-lg uppercase tracking-widest text-white/60">
            {cat.name}
          </span>
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent transition-opacity duration-300 group-hover:opacity-95" />

      {/* Top Index Badge */}
      <div className="absolute left-4 top-4 flex items-center gap-2">
        <span className="rounded-full border border-white/20 bg-black/40 px-3 py-1 font-mono text-[10px] font-bold text-white backdrop-blur-md">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      {/* Bottom Floating Glass Plate */}
      <div className="absolute inset-x-3.5 bottom-3.5 rounded-2xl border border-white/15 bg-black/55 p-4 text-white backdrop-blur-md transition-all duration-300 group-hover:border-white/30 group-hover:bg-black/70">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-display text-xl font-medium tracking-tight text-white">
              {cat.name}
            </h3>
            <p className="mt-1 line-clamp-1 text-xs text-white/70">
              {cat.description || `Shop ${cat.name.toLowerCase()} edit`}
            </p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ink shadow-sm transition-transform duration-300 group-hover:rotate-45 group-hover:bg-accent group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}