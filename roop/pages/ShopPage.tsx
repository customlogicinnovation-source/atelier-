// src/templates/beauty/roop/pages/ShopPage.tsx

"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X, Sparkles } from "lucide-react";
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

export function RoopShopPage({
  base,
  storeName = "MY BEAUTY",
  products = [],
  categories = [],
  subcategories = [],
  stockMap = {},
  discounts = [],
  initialQuery = "",
  initialFilter = "",
}: {
  base: string;
  storeName?: string;
  products: UIProduct[];
  categories: UICategory[];
  subcategories?: UISubcategory[];
  stockMap?: Record<string, number>;
  discounts?: any[];
  initialQuery?: string;
  initialFilter?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const paramQ = searchParams?.get("q") ?? initialQuery ?? "";
  const paramCategory = searchParams?.get("category") ?? "";
  const paramSub = searchParams?.get("subcategory") ?? "";
  const paramFilter = searchParams?.get("filter") ?? initialFilter ?? "";

  const [searchInput, setSearchInput] = useState<string>(paramQ);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    slugifyVal(paramCategory)
  );
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>(
    slugifyVal(paramSub)
  );
  const [sortBy, setSortBy] = useState<string>(
    paramFilter === "new" ? "newest" : "featured"
  );
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, string[]>
  >({});

  useEffect(() => {
    setSearchInput(paramQ);
  }, [paramQ]);

  useEffect(() => {
    setSelectedCategory(slugifyVal(paramCategory));
  }, [paramCategory]);

  useEffect(() => {
    setSelectedSubcategory(slugifyVal(paramSub));
  }, [paramSub]);

  const visibleSubcategories = useMemo(() => {
    const list = Array.isArray(subcategories) ? subcategories : [];
    if (!selectedCategory) return list;
    return list.filter((sub: any) => {
      const parentSlug = slugifyVal(sub?.categorySlug || sub?.category || "");
      return !parentSlug || parentSlug === selectedCategory;
    });
  }, [subcategories, selectedCategory]);

  const priceBounds = useMemo(() => {
    const list = Array.isArray(products) ? products : [];
    if (!list.length) return { min: 0, max: 5000 };
    const prices = list
      .map((p: any) => Number(p?.price) || 0)
      .filter((n) => n >= 0);
    if (!prices.length) return { min: 0, max: 5000 };
    const minVal = Math.floor(Math.min(...prices));
    const maxVal = Math.max(Math.ceil(Math.max(...prices)), minVal + 100);
    return { min: minVal, max: maxVal };
  }, [products]);

  const [priceRange, setPriceRange] = useState<{ min: number; max: number }>(
    priceBounds
  );

  useEffect(() => {
    setPriceRange(priceBounds);
  }, [priceBounds.min, priceBounds.max]);

  const availableFilters = useMemo(() => {
    const shadeCounts = new Map<string, number>();
    const finishCounts = new Map<string, number>();

    (products || []).forEach((p: any) => {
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
  }, [products]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    Object.values(selectedVariants).forEach((vals) => {
      if (Array.isArray(vals)) count += vals.length;
    });
    if (selectedCategory) count += 1;
    if (selectedSubcategory) count += 1;
    if (searchInput.trim()) count += 1;
    if (
      priceBounds.max > priceBounds.min &&
      (priceRange.min > priceBounds.min || priceRange.max < priceBounds.max)
    ) {
      count += 1;
    }
    return count;
  }, [
    selectedVariants,
    selectedCategory,
    selectedSubcategory,
    searchInput,
    priceBounds,
    priceRange,
  ]);

  const filteredProducts = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    const list = (Array.isArray(products) ? products : []).filter((p: any) => {
      if (selectedCategory) {
        const pCatSlug = slugifyVal(p?.categorySlug || p?.category || "");
        const pCatName = normalizeName(p?.category || "");
        if (
          pCatSlug !== selectedCategory &&
          pCatName !== selectedCategory.replace(/-/g, " ")
        ) {
          return false;
        }
      }

      if (selectedSubcategory) {
        const pSubSlug = slugifyVal(p?.subcategory || p?.subCategory || "");
        const pSubName = normalizeName(p?.subcategory || p?.subCategory || "");
        if (
          pSubSlug !== selectedSubcategory &&
          pSubName !== selectedSubcategory.replace(/-/g, " ")
        ) {
          return false;
        }
      }

      if (q) {
        const haystack = `${p?.name || ""} ${p?.category || ""} ${
          p?.subcategory || ""
        } ${p?.description || ""} ${(p?.tags || []).join(" ")}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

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
  }, [
    products,
    selectedCategory,
    selectedSubcategory,
    searchInput,
    priceRange,
    selectedVariants,
    sortBy,
  ]);

  const syncUrl = (nextQ: string, nextCat: string, nextSub: string) => {
    const params = new URLSearchParams();
    params.set("page", "products");
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextCat) params.set("category", nextCat);
    if (nextSub) params.set("subcategory", nextSub);
    router.replace(`${base}?${params.toString()}`, { scroll: false });
  };

  const handleCategoryClick = (catSlug: string) => {
    const nextCat = selectedCategory === catSlug ? "" : catSlug;
    setSelectedCategory(nextCat);
    setSelectedSubcategory("");
    syncUrl(searchInput, nextCat, "");
  };

  const handleSubcategoryClick = (subSlug: string) => {
    const nextSub = selectedSubcategory === subSlug ? "" : subSlug;
    setSelectedSubcategory(nextSub);
    syncUrl(searchInput, selectedCategory, nextSub);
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
    setSearchInput("");
    setSelectedCategory("");
    setSelectedSubcategory("");
    setSelectedVariants({});
    setPriceRange(priceBounds);
    setSortBy("featured");
    router.replace(`${base}?page=products`, { scroll: false });
  };

  const brandDisplay = String(storeName || "MY BEAUTY").toUpperCase();

  return (
    <div className="bg-white text-[#1E191B]">
      {/* Top Blush Editorial Shop Header */}
      <section
        className="border-b border-rose-200/70"
        style={{
          background:
            "linear-gradient(100deg, #FBF2F4 0%, #F6DFE5 52%, #E8B5C2 100%)",
        }}
      >
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-end lg:px-10 lg:py-12">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#8E3B52]">
              <Sparkles className="h-3 w-3" />
              <span>{brandDisplay} CATALOGUE</span>
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1E191B] sm:text-4xl lg:text-5xl">
              Shop{" "}
              <span className="italic font-normal text-[#3A2E33]">
                All Shades
              </span>
            </h1>
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-[#5C4E53] sm:text-sm">
              Velvet mattes, high-shine glosses, and creamy lip pigments crafted
              for luminous wear across every mood.
            </p>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                syncUrl(searchInput, selectedCategory, selectedSubcategory);
              }}
              className="relative flex h-9 w-full items-center sm:w-64"
            >
              <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#8E3B52]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search shades, lipsticks, kits..."
                className="h-9 w-full rounded-full border border-rose-200/90 bg-white/90 pl-8 pr-8 text-xs text-[#1E191B] shadow-2xs outline-none transition focus:border-[#8E3B52] focus:bg-white"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    syncUrl("", selectedCategory, selectedSubcategory);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 cursor-pointer text-[#6D5D62] hover:text-[#1E191B]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </form>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="h-9 cursor-pointer rounded-xs border border-rose-200 bg-white/90 px-3 text-xs font-medium text-[#1E191B] outline-none focus:border-[#8E3B52]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: New Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </section>

      {/* Category & Subcategory Filter Strip */}
      <div className="border-b border-rose-100 bg-[#FAF6F7]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2 px-4 py-3 sm:px-6 lg:px-10">
          <button
            type="button"
            onClick={() => handleCategoryClick("")}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] transition ${
              !selectedCategory
                ? "bg-[#1E191B] text-white shadow-xs"
                : "border border-rose-200/80 bg-white text-[#3B3034] hover:border-[#8E3B52] hover:text-[#8E3B52]"
            }`}
          >
            All ({products.length})
          </button>

          {(categories || []).map((cat: any) => {
            const catSlug = slugifyVal(cat?.slug || cat?.name);
            const active = selectedCategory === catSlug;
            return (
              <button
                key={cat.id || catSlug}
                type="button"
                onClick={() => handleCategoryClick(catSlug)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] transition ${
                  active
                    ? "bg-[#1E191B] text-white shadow-xs"
                    : "border border-rose-200/80 bg-white text-[#3B3034] hover:border-[#8E3B52] hover:text-[#8E3B52]"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {visibleSubcategories.length > 0 && (
          <div className="border-t border-rose-100/80 bg-white/75">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2 px-4 py-2.5 sm:px-6 lg:px-10">
              <span className="mr-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#8E6F77]">
                Subcategories:
              </span>
              {visibleSubcategories.map((sub: any) => {
                const sSlug = slugifyVal(sub?.slug || sub?.name);
                const active = selectedSubcategory === sSlug;
                return (
                  <button
                    key={sub.id || sSlug}
                    type="button"
                    onClick={() => handleSubcategoryClick(sSlug)}
                    className={`cursor-pointer rounded-xs px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] transition ${
                      active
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

      {/* Sidebar + Product Grid */}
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
                No products matched your filters.
              </p>
              <p className="mt-1.5 text-xs text-[#6D5D62]">
                Try another shade, search keyword, or reset filters to view the
                full collection.
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex cursor-pointer items-center bg-[#1E191B] px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#8E3B52]"
                >
                  <span>Reset All</span>
                </button>
                <Link
                  href={base || "/"}
                  className="inline-flex items-center border border-[#1E191B]/30 bg-white px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#1E191B] transition hover:border-[#8E3B52]"
                >
                  <span>Back to Home</span>
                </Link>
              </div>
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

export default RoopShopPage;