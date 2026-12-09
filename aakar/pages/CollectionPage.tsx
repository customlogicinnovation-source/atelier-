// src/templates/fashion/aakar/pages/CollectionPage.tsx

"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, ArrowDownWideNarrow, ArrowLeft } from "lucide-react";
import { AakarShopPage } from "./ShopPage";
import { AakarSubcategoryView } from "./AakarSubcategoryView";
import AakarFilterUI from "../sections/AakarFilterUI";
import FilteredVariantResultsGrid from "../sections/FilteredVariantResultsGrid";
import { useProductFilter } from "@/hooks/useProductFilter";
import { API_ENDPOINTS } from "@/lib/constants/api-endpoints";
import type { UICategory, UIProduct, UISubcategory } from "@/lib/store-data";

type RatingStats = { rating: number; reviewCount: number };

const storeReviewsStatsCache = new Map<string, Record<string, RatingStats>>();

type LayoutProps = {
  base: string;
  storeId?: string;
  storeSlug?: string;
  category: UICategory;
  categories: UICategory[];
  subcategories?: UISubcategory[];
  products: UIProduct[];
  allProducts: UIProduct[];
  stockMap?: Record<string, number>;
  initialSubcategory?: string;
};

type ResolvedSubcategory = {
  id?: string | number;
  categoryId?: string | number;
  categorySlug?: string;
  slug: string;
  name: string;
  description?: string | null;
  image?: string | null;
  count?: number;
};

function slugifyVal(val: string): string {
  let raw = String(val || "").trim();
  try {
    raw = decodeURIComponent(raw);
  } catch {}
  return raw
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeName(val: string): string {
  let raw = String(val || "").trim();
  try {
    raw = decodeURIComponent(raw);
  } catch {}
  return raw
    .toLowerCase()
    .replace(/\s*&\s*/g, " and ")
    .replace(/\s+/g, " ")
    .trim();
}

function isActiveRecord(item: any): boolean {
  if (!item || typeof item !== "object") return false;
  if (item.isActive === false || item.active === false) return false;
  if (
    item.status !== undefined &&
    item.status !== null &&
    String(item.status).trim() !== ""
  ) {
    return String(item.status).trim().toLowerCase() === "active";
  }
  return true;
}

function getProductSubName(product: UIProduct): string {
  const raw =
    (product as any).subcategory ||
    (product as any).subCategory ||
    (product as any).sub_category ||
    "";
  return raw ? String(raw).trim() : "";
}

function getReviewsUrl(storeSlug: string, productId: string | number): string {
  const anyEp = API_ENDPOINTS as any;
  if (typeof anyEp?.db?.reviews?.list === "function") {
    return anyEp.db.reviews.list(storeSlug, productId);
  }
  return `/api/reviews?slug=${encodeURIComponent(storeSlug)}&productId=${encodeURIComponent(String(productId))}`;
}

function resolveInitialStoreSlug(storeSlug?: string, base?: string): string {
  if (storeSlug && String(storeSlug).trim()) {
    return String(storeSlug).trim();
  }
  if (base && String(base).trim()) {
    const baseMatch = String(base).match(/\/store\/([^/?#]+)/i);
    if (baseMatch?.[1]) return decodeURIComponent(baseMatch[1]).trim();
  }
  if (typeof window !== "undefined") {
    const pathMatch = window.location.pathname.match(/\/store\/([^/?#]+)/i);
    if (pathMatch?.[1]) return decodeURIComponent(pathMatch[1]).trim();

    const params = new URLSearchParams(window.location.search);
    const qStore = params.get("store") || params.get("storeSlug");
    if (qStore) return qStore.trim();
  }
  return "";
}

function areRatingMapsEqual(
  a: Record<string, RatingStats>,
  b: Record<string, RatingStats>
): boolean {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const k of keysA) {
    if (!b[k]) return false;
    if (a[k].rating !== b[k].rating || a[k].reviewCount !== b[k].reviewCount) {
      return false;
    }
  }
  return true;
}

function measureHeaderAndAnnouncement(): {
  totalOffset: number;
  hasAnnouncement: boolean;
} {
  if (typeof window === "undefined") {
    return { totalOffset: 150, hasAnnouncement: false };
  }

  const headerEl = document.querySelector<HTMLElement>("header");
  if (!headerEl) {
    return { totalOffset: 150, hasAnnouncement: false };
  }

  const prevSibling = headerEl.previousElementSibling as HTMLElement | null;
  const announcementHeight = prevSibling
    ? Math.max(0, prevSibling.getBoundingClientRect().height)
    : 0;
  const hasAnnouncement = announcementHeight > 4;

  const headerRect = headerEl.getBoundingClientRect();
  const baseHeaderHeight = Math.max(headerRect.height, headerRect.bottom);
  const totalOffset = Math.ceil(
    window.scrollY <= 4 && headerRect.bottom > 0
      ? headerRect.bottom
      : baseHeaderHeight + (hasAnnouncement ? announcementHeight : 0)
  );

  return {
    totalOffset: Math.max(80, totalOffset),
    hasAnnouncement,
  };
}

function DefaultCategoryLayout({
  base,
  storeId,
  storeSlug,
  category: propCategory,
  categories,
  subcategories = [],
  products,
  allProducts,
  stockMap = {},
  initialSubcategory = "",
}: LayoutProps) {
  const searchParams = useSearchParams();
  const urlSubcategory = searchParams?.get("subcategory") || "";
  const effectiveInitialSub = String(
    urlSubcategory || initialSubcategory || ""
  ).trim();

  const resolvedStoreSlug = useMemo(
    () => resolveInitialStoreSlug(storeSlug, base),
    [storeSlug, base]
  );

  const [selectedSubcategory, setSelectedSubcategory] =
    useState<string>(effectiveInitialSub);
  const [showFilterPanel, setShowFilterPanel] = useState<boolean>(true);
  const [headerOffset, setHeaderOffset] = useState<number>(150);
  const [hasAnnouncementBar, setHasAnnouncementBar] = useState<boolean>(false);

  const [liveRatingMap, setLiveRatingMap] = useState<
    Record<string, RatingStats>
  >(() =>
    resolvedStoreSlug
      ? storeReviewsStatsCache.get(resolvedStoreSlug) || {}
      : {}
  );

  const collectionSectionRef = useRef<HTMLElement>(null);
  const didMountRef = useRef(false);

  const syncHeaderMetrics = useCallback(() => {
    const { totalOffset, hasAnnouncement } = measureHeaderAndAnnouncement();
    setHeaderOffset((prev) =>
      Math.abs(prev - totalOffset) > 1 ? totalOffset : prev
    );
    setHasAnnouncementBar((prev) =>
      prev === hasAnnouncement ? prev : hasAnnouncement
    );
    return totalOffset;
  }, []);

  useEffect(() => {
    syncHeaderMetrics();
    const raf = requestAnimationFrame(syncHeaderMetrics);

    window.addEventListener("resize", syncHeaderMetrics, { passive: true });

    const headerEl = document.querySelector<HTMLElement>("header");
    let ro: ResizeObserver | null = null;
    if (headerEl && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        syncHeaderMetrics();
      });
      ro.observe(headerEl);
      if (headerEl.previousElementSibling) {
        ro.observe(headerEl.previousElementSibling);
      }
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", syncHeaderMetrics);
      ro?.disconnect();
    };
  }, [syncHeaderMetrics]);

  useEffect(() => {
    setSelectedSubcategory(effectiveInitialSub);
  }, [propCategory.name, propCategory.slug, effectiveInitialSub]);

  useEffect(() => {
    if (!resolvedStoreSlug) return;
    const cached = storeReviewsStatsCache.get(resolvedStoreSlug);
    if (cached) {
      setLiveRatingMap((prev) =>
        areRatingMapsEqual(prev, cached) ? prev : cached
      );
    }
  }, [resolvedStoreSlug]);

  const category = useMemo(() => {
    const targetNameKey = normalizeName(propCategory.name || "");
    const targetSlug = slugifyVal(propCategory.slug || propCategory.name || "");

    return (
      categories.find(
        (c) =>
          (targetNameKey && normalizeName(c.name) === targetNameKey) ||
          (targetSlug && slugifyVal(c.slug || c.name) === targetSlug) ||
          String(c.id || "") === String(propCategory.id || "")
      ) || propCategory
    );
  }, [categories, propCategory]);

  const activeCategorySubcategories = useMemo(() => {
    const targetCatNameKey = normalizeName(category.name || "");
    const targetCatSlug = slugifyVal(category.slug || category.name || "");

    return subcategories
      .filter(isActiveRecord)
      .filter((sub) => {
        const s = sub as any;
        const subCatNameKey = normalizeName(
          s.categoryName || s.category || ""
        );
        if (targetCatNameKey && subCatNameKey) {
          return subCatNameKey === targetCatNameKey;
        }
        if (category.id && s.categoryId) {
          return String(s.categoryId) === String(category.id);
        }
        return slugifyVal(sub.categorySlug || "") === targetCatSlug;
      });
  }, [subcategories, category.id, category.name, category.slug]);

  const categoryProducts = useMemo(() => {
    const sourceList = (
      Array.isArray(allProducts) && allProducts.length > 0
        ? allProducts
        : products
    ).filter(isActiveRecord);

    const targetCatNameKey = normalizeName(category.name || "");
    const targetCatSlug = slugifyVal(category.slug || category.name || "");

    return sourceList.filter((p) => {
      const pCatNameKey = normalizeName(p.category || "");
      if (targetCatNameKey && pCatNameKey) {
        return pCatNameKey === targetCatNameKey;
      }
      return slugifyVal(p.categorySlug || p.category || "") === targetCatSlug;
    });
  }, [allProducts, products, category.name, category.slug]);

  useEffect(() => {
    if (!categoryProducts || categoryProducts.length === 0) return;
    if (!resolvedStoreSlug) return;

    let cancelled = false;

    (async () => {
      const existingCache =
        storeReviewsStatsCache.get(resolvedStoreSlug) || {};
      const nextMap: Record<string, RatingStats> = { ...existingCache };

      await Promise.all(
        categoryProducts.map(async (prod: any) => {
          const pId = String(prod?.id ?? "").trim();
          if (!pId) return;

          try {
            const res = await fetch(getReviewsUrl(resolvedStoreSlug, pId));
            if (!res.ok) return;

            const data = await res.json().catch(() => ({}));
            const list = Array.isArray(data?.reviews)
              ? data.reviews
              : Array.isArray(data?.data?.reviews)
                ? data.data.reviews
                : [];

            const verified = list.filter(
              (r: any) =>
                r?.isVerifiedBuyer !== false && Number(r?.rating || 0) > 0
            );

            if (verified.length === 0) {
              delete nextMap[pId];
              return;
            }

            const count = verified.length;
            const avg = Number(
              (
                verified.reduce(
                  (sum: number, r: any) => sum + Number(r?.rating || 0),
                  0
                ) / count
              ).toFixed(1)
            );

            if (avg > 0 && count > 0) {
              nextMap[pId] = { rating: avg, reviewCount: count };
            } else {
              delete nextMap[pId];
            }
          } catch {}
        })
      );

      if (!cancelled) {
        storeReviewsStatsCache.set(resolvedStoreSlug, nextMap);
        setLiveRatingMap((prev) =>
          areRatingMapsEqual(prev, nextMap) ? prev : nextMap
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [categoryProducts, resolvedStoreSlug]);

  const selectedSubcategoryObj: ResolvedSubcategory | null = useMemo(() => {
    if (!selectedSubcategory) return null;

    const rawSelection = String(selectedSubcategory).trim();
    const targetNameKey = normalizeName(rawSelection);
    const targetSlug = slugifyVal(rawSelection);

    const matchedSub = activeCategorySubcategories.find((s) => {
      const subNameKey = normalizeName(s.name || "");
      const subSlug = slugifyVal(s.slug || s.name || "");
      return (
        subNameKey === targetNameKey ||
        slugifyVal(s.name || "") === targetSlug ||
        subSlug === targetSlug
      );
    });

    if (matchedSub) {
      return matchedSub as ResolvedSubcategory;
    }

    const fallbackName = rawSelection
      .replace(/-/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .split(" ")
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

    return {
      id: targetSlug || targetNameKey || fallbackName,
      categoryId: category.id,
      categorySlug: category.slug,
      slug: targetSlug || slugifyVal(fallbackName),
      name: fallbackName,
      description: null,
      image: null,
      count: 0,
    };
  }, [
    activeCategorySubcategories,
    selectedSubcategory,
    category.id,
    category.slug,
  ]);

  const filteredProducts = useMemo(() => {
    if (!selectedSubcategoryObj?.name) return [];
    const targetSubNameKey = normalizeName(selectedSubcategoryObj.name);
    const targetSubSlug = slugifyVal(
      selectedSubcategoryObj.slug || selectedSubcategoryObj.name
    );

    return categoryProducts
      .filter((p) => {
        const rawSub = getProductSubName(p);
        if (!rawSub) return false;
        return (
          normalizeName(rawSub) === targetSubNameKey ||
          slugifyVal(rawSub) === targetSubSlug
        );
      })
      .map((p) => {
        const live = liveRatingMap[String(p.id)];
        return live
          ? { ...p, rating: live.rating, reviewCount: live.reviewCount }
          : p;
      });
  }, [categoryProducts, selectedSubcategoryObj, liveRatingMap]);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }

    if (typeof window !== "undefined" && selectedSubcategoryObj) {
      window.dispatchEvent(new CustomEvent("aakar:subcategory-selected"));
      window.dispatchEvent(new CustomEvent("atelier:subcategory-selected"));
    }

    const timer = setTimeout(() => {
      const el = collectionSectionRef.current;
      if (!el) return;

      const offset = selectedSubcategoryObj ? 0 : syncHeaderMetrics();
      const desiredTop =
        el.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({
        top: Math.max(0, desiredTop),
        behavior: "smooth",
      });
    }, 50);

    return () => clearTimeout(timer);
  }, [
    category.slug,
    category.name,
    selectedSubcategoryObj,
    syncHeaderMetrics,
  ]);

  const resolvedStoreId =
    storeId || (category as any).storeId || (products[0] as any)?.storeId;

  const filter = useProductFilter<UIProduct>({
    storeId: resolvedStoreId,
    storeSlug: resolvedStoreSlug || storeSlug,
    category: category.name,
    subcategory: selectedSubcategoryObj?.name || "",
    initialProducts: filteredProducts,
    resetKey: `${category.name}::${selectedSubcategoryObj?.name || ""}`,
  });

  const enrichedFilteredProducts = useMemo(() => {
    return (filter.products || []).map((p) => {
      const live = liveRatingMap[String(p.id)];
      return live
        ? { ...p, rating: live.rating, reviewCount: live.reviewCount }
        : p;
    });
  }, [filter.products, liveRatingMap]);

  const searchText = String((filter as any).search ?? "").trim();
  const hasCustomPrice = Boolean((filter as any).hasCustomPrice);

  const hasActiveVariantOrSearch =
    filter.hasInteracted &&
    (Object.values(filter.selectedVariants || {}).some(
      (arr) => Array.isArray(arr) && arr.length > 0
    ) ||
      hasCustomPrice ||
      searchText.length > 0);

  const cycleSort = () => {
    const order = ["featured", "new", "price-asc", "price-desc"];
    const next = order[(order.indexOf(filter.sortBy) + 1) % order.length];
    filter.updateSortBy(next);
  };

  const handleClearSubcategory = () => {
    setSelectedSubcategory("");
    filter.resetAllFilters();
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("page", "collection");
      url.searchParams.set("category", slugifyVal(category.name));
      url.searchParams.delete("subcategory");
      window.history.replaceState({}, "", url.toString());
    }
  };

  const handleSelectSubcategory = (subIdentifier: string) => {
    const matchedSub = activeCategorySubcategories.find(
      (s) =>
        normalizeName(s.name || "") === normalizeName(subIdentifier) ||
        slugifyVal(s.slug || s.name || "") === slugifyVal(subIdentifier)
    );
    const resolvedSubName = matchedSub?.name || subIdentifier;
    const resolvedSubSlug = slugifyVal(matchedSub?.slug || resolvedSubName);

    setSelectedSubcategory(resolvedSubName);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("page", "collection");
      url.searchParams.set("category", slugifyVal(category.name));
      url.searchParams.set("subcategory", resolvedSubSlug);
      window.history.replaceState({}, "", url.toString());
      window.dispatchEvent(new CustomEvent("aakar:subcategory-selected"));
      window.dispatchEvent(new CustomEvent("atelier:subcategory-selected"));
    }
  };

  const headingTitle = selectedSubcategoryObj
    ? `${category.name} — ${selectedSubcategoryObj.name}`
    : category.name;

  return (
    <section
      ref={collectionSectionRef}
      data-subcategory-section
      id="subcategory-section"
      style={{ scrollMarginTop: `${headerOffset}px` }}
      className="relative z-10 min-h-screen w-full overflow-x-clip bg-[#FAF7F2] text-[#0D2842] selection:bg-[#0B3253] selection:text-white"
    >
      <div
        className={`relative z-20 border-b border-stone-200/80 bg-white/95 backdrop-blur-md transition-all ${
          hasAnnouncementBar ? "pt-2 sm:pt-3" : "pt-0"
        }`}
      >
        <div className="mx-auto w-full max-w-[1600px] px-3.5 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-14">
          <div className="flex min-h-[56px] flex-col gap-2.5 py-3 sm:min-h-[66px] sm:flex-row sm:items-center sm:justify-between sm:gap-4 lg:py-4">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {selectedSubcategoryObj && (
                  <button
                    type="button"
                    onClick={handleClearSubcategory}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-stone-200 bg-[#FAF7F2] px-3 py-1 text-[11px] font-bold text-[#0D2842] shadow-2xs transition-colors hover:border-[#0D2842] hover:bg-[#FDE2C8]/50"
                  >
                    <ArrowLeft className="h-3 w-3 text-[#C87D4B]" />
                    Subcategories
                  </button>
                )}
                <h1 className="font-display text-lg font-black italic uppercase leading-snug tracking-tight text-[#0D2842] sm:text-xl md:text-2xl lg:text-[26px] xl:text-[28px]">
                  {headingTitle}
                </h1>
              </div>
              {category.description && (
                <p className="line-clamp-2 max-w-2xl text-xs text-stone-500 sm:text-[13px]">
                  {category.description}
                </p>
              )}
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 sm:justify-end">
              {selectedSubcategoryObj && (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => setShowFilterPanel((v) => !v)}
                    title={showFilterPanel ? "Hide Filters" : "Show Filters"}
                    className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border shadow-2xs transition-colors sm:h-9 sm:w-9 ${
                      showFilterPanel
                        ? "border-[#0B3253] bg-[#0B3253] text-white"
                        : "border-stone-200 bg-white text-[#0D2842] hover:bg-[#FAF7F2]"
                    }`}
                    aria-label="Filter"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={cycleSort}
                    title={`Sort: ${filter.sortBy}`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-stone-200 bg-white text-[#0D2842] shadow-2xs transition-colors hover:border-[#C87D4B] hover:bg-[#FAF7F2] sm:h-9 sm:w-9"
                    aria-label="Sort"
                  >
                    <ArrowDownWideNarrow className="h-3.5 w-3.5" />
                  </button>
                  <span className="mx-0.5 hidden h-4 w-[1px] bg-stone-200 sm:inline-block" />
                </div>
              )}

              <span className="inline-flex shrink-0 items-center rounded-full border border-stone-200 bg-[#FAF7F2] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#0D2842] shadow-2xs sm:px-3.5 sm:py-1.5 sm:text-[11px]">
                {selectedSubcategoryObj
                  ? `${filter.totalCount} ${
                      filter.totalCount === 1 ? "PIECE" : "PIECES"
                    }`
                  : `${activeCategorySubcategories.length} SUBCATEGORIES`}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div
        className={`mx-auto w-full max-w-[1600px] px-3.5 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-14 ${
          hasAnnouncementBar
            ? "pb-6 pt-3 sm:pb-8 sm:pt-4 lg:pb-10 lg:pt-5"
            : "py-4 sm:py-6 md:py-7 lg:py-8"
        }`}
      >
        {selectedSubcategoryObj ? (
          <div
            className={
              showFilterPanel
                ? "flex w-full flex-col gap-5 sm:gap-6 lg:flex-row lg:items-start lg:gap-8 xl:gap-10"
                : "flex w-full justify-center"
            }
          >
            {showFilterPanel && (
              <aside className="w-full shrink-0 lg:w-64 xl:w-72">
                <AakarFilterUI
                  availableFilters={filter.availableFilters}
                  colorHexMap={filter.colorHexMap}
                  priceBounds={filter.priceBounds}
                  priceRange={filter.priceRange}
                  selectedVariants={filter.selectedVariants}
                  activeFilterCount={filter.activeFilterCount}
                  totalProducts={filter.totalCount}
                  onToggleVariant={filter.toggleVariant}
                  onPriceChange={filter.updatePriceRange}
                  onResetAll={filter.resetAllFilters}
                />
              </aside>
            )}

            <div className="flex w-full min-w-0 flex-1 justify-center overflow-visible lg:justify-start">
              <div className="w-full">
                {hasActiveVariantOrSearch ? (
                  <FilteredVariantResultsGrid
                    base={base}
                    products={enrichedFilteredProducts}
                    selectedVariants={filter.selectedVariants}
                    searchQuery={searchText}
                    colorHexMap={filter.colorHexMap}
                    subcategoryName={selectedSubcategoryObj.name}
                    priceRange={filter.priceRange}
                    hasCustomPrice={hasCustomPrice}
                    stockMap={stockMap}
                    onResetFilters={filter.resetAllFilters}
                  />
                ) : (
                  <AakarShopPage
                    key={`${category.slug}-${slugifyVal(
                      selectedSubcategoryObj.name
                    )}-${enrichedFilteredProducts.length}`}
                    base={base}
                    storeId={resolvedStoreId}
                    storeSlug={resolvedStoreSlug || storeSlug}
                    products={enrichedFilteredProducts}
                    categories={categories}
                    initialCategory={category.slug}
                    hideHeader
                    hideFilters
                    stockMap={stockMap}
                  />
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex w-full justify-center">
            <AakarSubcategoryView
              base={base}
              category={category}
              subcategories={activeCategorySubcategories}
              onSelectSubcategory={handleSelectSubcategory}
            />
          </div>
        )}
      </div>
    </section>
  );
}

const CATEGORY_LAYOUTS: Record<
  string,
  (p: LayoutProps) => React.ReactElement
> = {};

export function AakarCollectionPage(props: LayoutProps) {
  const Layout =
    CATEGORY_LAYOUTS[props.category.slug.toLowerCase()] ||
    DefaultCategoryLayout;
  return <Layout {...props} />;
}

export default AakarCollectionPage;