// src/templates/beauty/roop/pages/CollectionPage.tsx

"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Sparkles, ChevronRight, SlidersHorizontal } from "lucide-react";
import type { UICategory, UIProduct, UISubcategory } from "@/lib/store-data";
import { ProductCard } from "../ui/ProductCard";
import { RoopFilterUI } from "../sections/RoopFilterUI";

function slugifyVal(val: unknown): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function normalizeName(val: unknown): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

export function RoopCollectionPage({
  base,
  storeName = "MY BEAUTY",
  category,
  subcategory,
  products = [],
  categories = [],
  subcategories = [],
  stockMap = {},
  discounts = [],
}: {
  base: string;
  storeName?: string;
  category?: UICategory | null;
  subcategory?: UISubcategory | null;
  products: UIProduct[];
  categories: UICategory[];
  subcategories?: UISubcategory[];
  stockMap?: Record<string, number>;
  discounts?: any[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlSubParam = searchParams?.get("subcategory") || "";
  const [activeSubSlug, setActiveSubSlug] = useState<string>(() =>
    subcategory ? slugifyVal(subcategory.slug || subcategory.name) : slugifyVal(urlSubParam)
  );
  const [sortBy, setSortBy] = useState<string>("featured");
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (subcategory) {
      setActiveSubSlug(slugifyVal(subcategory.slug || subcategory.name));
    } else if (urlSubParam) {
      setActiveSubSlug(slugifyVal(urlSubParam));
    }
  }, [subcategory, urlSubParam]);

  const activeCategorySlug = category
    ? slugifyVal(category.slug || category.name)
    : "";
  const activeCategoryNameKey = category ? normalizeName(category.name) : "";

  const availableSubcategories = useMemo(() => {
    const list = Array.isArray(subcategories) ? subcategories : [];
    if (!category) return list;
    return list.filter((sub: any) => {
      const parentSlug = slugifyVal(sub?.categorySlug || sub?.category || "");
      const parentName = normalizeName(sub?.category || "");
      return (
        !parentSlug ||
        parentSlug === activeCategorySlug ||
        parentName === activeCategoryNameKey
      );
    });
  }, [subcategories, category, activeCategorySlug, activeCategoryNameKey]);

  const activeSubcategoryObj = useMemo(() => {
    if (subcategory) return subcategory;
    if (!activeSubSlug) return null;
    return (
      availableSubcategories.find(
        (s: any) => slugifyVal(s?.slug || s?.name) === activeSubSlug
      ) || null
    );
  }, [subcategory, activeSubSlug, availableSubcategories]);

  const baseCollectionProducts = useMemo(() => {
    const all = Array.isArray(products) ? products : [];
    return all.filter((p: any) => {
      const pCatSlug = slugifyVal(p?.categorySlug || p?.category || "");
      const pCatName = normalizeName(p?.category || "");
      const matchesCat =
        !category ||
        pCatSlug === activeCategorySlug ||
        pCatName === activeCategoryNameKey;

      if (!matchesCat) return false;

      if (activeSubSlug) {
        const pSubSlug = slugifyVal(p?.subcategory || p?.subCategory || "");
        const pSubName = normalizeName(p?.subcategory || p?.subCategory || "");
        const targetSubName = activeSubcategoryObj
          ? normalizeName(activeSubcategoryObj.name)
          : "";
        return (
          pSubSlug === activeSubSlug ||
          (targetSubName && pSubName === targetSubName)
        );
      }
      return true;
    });
  }, [
    products,
    category,
    activeCategorySlug,
    activeCategoryNameKey,
    activeSubSlug,
    activeSubcategoryObj,
  ]);

  const priceBounds = useMemo(() => {
    if (!baseCollectionProducts.length) return { min: 0, max: 5000 };
    const prices = baseCollectionProducts
      .map((p: any) => Number(p?.price) || 0)
      .filter((n) => n >= 0);
    if (!prices.length) return { min: 0, max: 5000 };
    const minVal = Math.floor(Math.min(...prices));
    const maxVal = Math.max(Math.ceil(Math.max(...prices)), minVal + 100);
    return { min: minVal, max: maxVal };
  }, [baseCollectionProducts]);

  const [priceRange, setPriceRange] = useState<{ min: number; max: number }>(
    priceBounds
  );

  useEffect(() => {
    setPriceRange(priceBounds);
  }, [priceBounds.min, priceBounds.max]);

  const availableFilters = useMemo(() => {
    const shadeCounts = new Map<string, number>();
    const finishCounts = new Map<string, number>();

    baseCollectionProducts.forEach((p: any) => {
      const finish = String(p?.finish || p?.subcategory || "").trim();
      if (finish) {
        finishCounts.set(finish, (finishCounts.get(finish) || 0) + 1);
      }
      const variants = Array.isArray(p?.variantCombinations)
        ? p.variantCombinations
        : Array.isArray(p?.variants)
          ? p.variants
          : [];
      variants.forEach((v: any) => {
        const shade = String(
          v?.shade || v?.color || v?.options?.shade || v?.options?.color || ""
        ).trim();
        if (shade) {
          shadeCounts.set(shade, (shadeCounts.get(shade) || 0) + 1);
        }
      });
    });

    const groups: any[] = [];
    if (shadeCounts.size > 0) {
      groups.push({
        key: "shade",
        label: "Shade & Swatch",
        type: "color",
        options: Array.from(shadeCounts.entries()).map(([value, count]) => ({
          value,
          count,
        })),
      });
    }
    if (finishCounts.size > 0) {
      groups.push({
        key: "finish",
        label: "Finish & Texture",
        type: "attribute",
        options: Array.from(finishCounts.entries()).map(([value, count]) => ({
          value,
          count,
        })),
      });
    }
    return groups;
  }, [baseCollectionProducts]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    Object.values(selectedVariants).forEach((vals) => {
      if (Array.isArray(vals)) count += vals.length;
    });
    if (
      priceBounds.max > priceBounds.min &&
      (priceRange.min > priceBounds.min || priceRange.max < priceBounds.max)
    ) {
      count += 1;
    }
    return count;
  }, [selectedVariants, priceBounds, priceRange]);

  const filteredProducts = useMemo(() => {
    const list = baseCollectionProducts.filter((p: any) => {
      const price = Number(p?.price) || 0;
      if (price < priceRange.min || price > priceRange.max) return false;

      const selectedShades = selectedVariants.shade || [];
      const selectedFinishes = selectedVariants.finish || [];

      if (selectedFinishes.length > 0) {
        const pFinish = String(p?.finish || p?.subcategory || "").toLowerCase();
        if (
          !selectedFinishes.some((f) => pFinish.includes(f.toLowerCase()))
        ) {
          return false;
        }
      }

      if (selectedShades.length > 0) {
        const variants = Array.isArray(p?.variantCombinations)
          ? p.variantCombinations
          : Array.isArray(p?.variants)
            ? p.variants
            : [];
        const hasShade = variants.some((v: any) => {
          const s = String(
            v?.shade || v?.color || v?.options?.shade || v?.options?.color || ""
          ).toLowerCase();
          return selectedShades.some((sel) => s === sel.toLowerCase());
        });
        if (!hasShade) return false;
      }

      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort(
        (a: any, b: any) => (Number(a?.price) || 0) - (Number(b?.price) || 0)
      );
    }
    if (sortBy === "price-desc") {
      return [...list].sort(
        (a: any, b: any) => (Number(b?.price) || 0) - (Number(a?.price) || 0)
      );
    }
    if (sortBy === "newest") {
      return [...list].sort(
        (a: any, b: any) => Number(Boolean(b?.isNew)) - Number(Boolean(a?.isNew))
      );
    }
    return [...list].sort(
      (a: any, b: any) =>
        Number(Boolean(b?.featured)) - Number(Boolean(a?.featured))
    );
  }, [baseCollectionProducts, priceRange, selectedVariants, sortBy]);

  const handleSubcategorySelect = (subSlug: string) => {
    setActiveSubSlug(subSlug);
    const params = new URLSearchParams(searchParams?.toString() || "");
    params.set("page", "collection");
    if (activeCategorySlug) params.set("category", activeCategorySlug);
    if (subSlug) params.set("subcategory", subSlug);
    else params.delete("subcategory");
    router.replace(`${base}?${params.toString()}`, { scroll: false });
  };

  const handleToggleVariant = (groupKey: string, optionValue: string) => {
    setSelectedVariants((prev) => {
      const current = prev[groupKey] || [];
      const exists = current.some(
        (v) => v.toLowerCase() === optionValue.toLowerCase()
      );
      const next = exists
        ? current.filter((v) => v.toLowerCase() !== optionValue.toLowerCase())
        : [...current, optionValue];
      return { ...prev, [groupKey]: next };
    });
  };

  const handleResetAll = () => {
    setSelectedVariants({});
    setPriceRange(priceBounds);
    setActiveSubSlug("");
  };

  const pageTitle = activeSubcategoryObj?.name
    ? String(activeSubcategoryObj.name)
    : category?.name
      ? String(category.name)
      : "Curated Collection";

  const pageSubtitle =
    String(
      activeSubcategoryObj?.description || category?.description || ""
    ).trim() ||
    `High-pigment formulas and luminous finishes curated by ${String(
      storeName || "MY BEAUTY"
    ).toUpperCase()}.`;

  const bannerImage =
    activeSubcategoryObj?.image ||
    category?.image ||
    filteredProducts[0]?.image ||
    "";

  return (
    <div className="bg-white text-[#1E191B]">
      {/* Editorial Collection Banner */}
      <section
        className="border-b border-rose-200/70"
        style={{
          background:
            "linear-gradient(105deg, #FBF2F4 0%, #F6DFE5 55%, #EBC0CB 100%)",
        }}
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-10 lg:py-12">
          <div className="lg:col-span-8">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#7D5A63]"
            >
              <Link href={base || "/"} className="transition hover:text-[#1E191B]">
                Home
              </Link>
              <ChevronRight className="h-3 w-3" />
              <Link
                href={`${base}?page=products`}
                className="transition hover:text-[#1E191B]"
              >
                Shop
              </Link>
              {category && (
                <>
                  <ChevronRight className="h-3 w-3" />
                  <button
                    type="button"
                    onClick={() => handleSubcategorySelect("")}
                    className="cursor-pointer uppercase transition hover:text-[#1E191B]"
                  >
                    {category.name}
                  </button>
                </>
              )}
              {activeSubcategoryObj && (
                <>
                  <ChevronRight className="h-3 w-3" />
                  <span className="text-[#1E191B]">
                    {activeSubcategoryObj.name}
                  </span>
                </>
              )}
            </nav>

            <p className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#8E3B52]">
              <Sparkles className="h-3 w-3" />
              <span>COLLECTION EDIT</span>
            </p>

            <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1E191B] sm:text-4xl lg:text-5xl">
              {pageTitle}
            </h1>

            <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-[#5C4E53] sm:text-sm">
              {pageSubtitle}
            </p>
          </div>

          {bannerImage && (
            <div className="lg:col-span-4">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xs bg-white/70 shadow-sm ring-1 ring-white/80">
                <img
                  src={bannerImage}
                  alt={pageTitle}
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Category & Subcategory Pills Bar */}
      <div className="border-b border-rose-100 bg-[#FAF6F7]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-center gap-2">
            {(categories || []).map((cat: any) => {
              const catSlug = slugifyVal(cat?.slug || cat?.name);
              const isCurrentCat = catSlug === activeCategorySlug;
              return (
                <Link
                  key={cat.id || catSlug}
                  href={`${base}?page=collection&category=${encodeURIComponent(
                    catSlug
                  )}`}
                  className={`rounded-full px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] transition ${
                    isCurrentCat
                      ? "bg-[#1E191B] text-white shadow-xs"
                      : "border border-rose-200/80 bg-white text-[#3B3034] hover:border-[#8E3B52] hover:text-[#8E3B52]"
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7D5A63]">
              Sort:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort collection products"
              className="h-8 cursor-pointer rounded-xs border border-rose-200 bg-white px-2.5 text-xs font-medium text-[#1E191B] outline-none focus:border-[#8E3B52]"
            >
              <option value="featured">Featured Edit</option>
              <option value="newest">New Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Subcategory Pills Row */}
        {availableSubcategories.length > 0 && (
          <div className="border-t border-rose-100/80 bg-white/70">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2 px-4 py-2.5 sm:px-6 lg:px-10">
              <span className="mr-1 inline-flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#8E6F77]">
                <SlidersHorizontal className="h-3 w-3 text-[#8E3B52]" />
                <span>Finish / Type:</span>
              </span>

              <button
                type="button"
                onClick={() => handleSubcategorySelect("")}
                className={`cursor-pointer rounded-xs px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] transition ${
                  !activeSubSlug
                    ? "bg-[#8E3B52] text-white"
                    : "bg-[#FBF2F4] text-[#3B3034] hover:bg-rose-100"
                }`}
              >
                All
              </button>

              {availableSubcategories.map((sub: any) => {
                const sSlug = slugifyVal(sub?.slug || sub?.name);
                const selected = activeSubSlug === sSlug;
                return (
                  <button
                    key={sub.id || sSlug}
                    type="button"
                    onClick={() => handleSubcategorySelect(sSlug)}
                    className={`cursor-pointer rounded-xs px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] transition ${
                      selected
                        ? "bg-[#8E3B52] text-white"
                        : "bg-[#FBF2F4] text-[#3B3034] hover:bg-rose-100"
                    }`}
                  >
                    {sub.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Main Content: Sidebar Filter + Product Grid */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-10 lg:py-12">
        <aside className="lg:col-span-3">
          <RoopFilterUI
            availableFilters={availableFilters}
            priceBounds={priceBounds}
            priceRange={priceRange}
            selectedVariants={selectedVariants}
            activeFilterCount={activeFilterCount}
            totalProducts={filteredProducts.length}
            onToggleVariant={handleToggleVariant}
            onPriceChange={(min, max) => setPriceRange({ min, max })}
            onResetAll={handleResetAll}
          />
        </aside>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="rounded-xs border border-rose-200/80 bg-[#FBF2F4] px-6 py-14 text-center">
              <p className="font-display text-2xl italic text-[#1E191B]">
                No shades match your current selection.
              </p>
              <p className="mt-1.5 text-xs text-[#6D5D62]">
                Try clearing a filter or exploring all products in this edit.
              </p>
              <button
                type="button"
                onClick={handleResetAll}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 bg-[#1E191B] px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#8E3B52]"
              >
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {filteredProducts.map((prod: any, idx: number) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  base={base}
                  index={idx}
                  priority={idx < 4}
                  stock={
                    stockMap[String(prod.id)] ?? prod?.stock ?? prod?.inventory
                  }
                  discounts={discounts}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default RoopCollectionPage;