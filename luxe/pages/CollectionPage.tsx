"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Sparkles,
  Filter,
  SlidersHorizontal,
  ArrowDownWideNarrow,
} from "lucide-react";
import { LuxeProductCard } from "../ui/ProductCard";
import LuxeFilterUI from "../sections/LuxeFilterUI";
import LuxeFilteredResultsGrid from "../sections/LuxeFilteredResultsGrid";
import { useProductFilter } from "@/hooks/useProductFilter";

interface FashionCollectionPageProps {
  slug: string;
  store: any;
  products: any[];
  allProducts?: any[];
  categories: any[];
  subcategories?: any[];
  categorySlug: string;
  initialSubcategory?: string;
  stockMap?: Record<string, number>;
}

function slugifyVal(val: string): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function normalizeName(val: string): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ");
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

function getProductCatKeys(product: any): {
  slugs: string[];
  names: string[];
  id: string;
} {
  const rawSlugs = [
    product?.categorySlug,
    product?.category_slug,
    product?.category,
    product?.categoryName,
  ]
    .map((v) => slugifyVal(String(v || "")))
    .filter(Boolean);

  const rawNames = [
    product?.category,
    product?.categoryName,
    product?.categorySlug,
  ]
    .map((v) => normalizeName(String(v || "")))
    .filter(Boolean);

  return {
    slugs: Array.from(new Set(rawSlugs)),
    names: Array.from(new Set(rawNames)),
    id: String(product?.categoryId || product?.category_id || ""),
  };
}

function getProductSubKeys(product: any): {
  slugs: string[];
  names: string[];
} {
  const rawSlugs = [
    product?.subcategorySlug,
    product?.subcategory_slug,
    product?.subcategory,
    product?.subCategory,
    product?.sub_category,
  ]
    .map((v) => slugifyVal(String(v || "")))
    .filter(Boolean);

  const rawNames = [
    product?.subcategory,
    product?.subCategory,
    product?.sub_category,
    product?.subcategorySlug,
  ]
    .map((v) => normalizeName(String(v || "")))
    .filter(Boolean);

  return {
    slugs: Array.from(new Set(rawSlugs)),
    names: Array.from(new Set(rawNames)),
  };
}

function resolveStoreBase(slug?: string, storeSlug?: string): string {
  const candidate = [slug, storeSlug].find(
    (s) =>
      s &&
      s !== "undefined" &&
      s !== "null" &&
      String(s).trim().length > 0
  );
  if (candidate) return `/store/${String(candidate).trim()}`;
  if (typeof window !== "undefined") {
    const parts = window.location.pathname.split("/").filter(Boolean);
    if (parts[0] === "store" && parts[1] && parts[1] !== "undefined") {
      return `/store/${parts[1]}`;
    }
  }
  return "";
}

export function FashionCollectionPage({
  slug,
  store,
  products = [],
  allProducts = [],
  categories = [],
  subcategories = [],
  categorySlug,
  initialSubcategory = "",
  stockMap = {},
}: FashionCollectionPageProps) {
  const resolvedSlug =
    slug && slug !== "undefined" ? slug : store?.slug || "";
  const base = resolveStoreBase(resolvedSlug, store?.slug);
  const searchParams = useSearchParams();

  const urlCatParam = searchParams?.get("category") || "";
  const urlSubParam = searchParams?.get("subcategory") || "";

  const effectiveCatRaw = String(urlCatParam || categorySlug || "").trim();
  const effectiveSubRaw = String(
    urlSubParam || initialSubcategory || ""
  ).trim();

  const [activeSubKey, setActiveSubKey] = useState<string>(
    slugifyVal(effectiveSubRaw)
  );
  const [showFilterPanel, setShowFilterPanel] = useState<boolean>(true);

  useEffect(() => {
    setActiveSubKey(slugifyVal(effectiveSubRaw));
  }, [effectiveCatRaw, effectiveSubRaw]);

  const normalizedCatSlug = slugifyVal(effectiveCatRaw);
  const normalizedCatNameKey = normalizeName(effectiveCatRaw);

  const activeCategories = useMemo(
    () => (Array.isArray(categories) ? categories.filter(isActiveRecord) : []),
    [categories]
  );

  const category = useMemo(
    () =>
      activeCategories.find(
        (c: any) =>
          (normalizedCatSlug &&
            (slugifyVal(c.slug) === normalizedCatSlug ||
              slugifyVal(c.name) === normalizedCatSlug)) ||
          (normalizedCatNameKey &&
            normalizeName(c.name) === normalizedCatNameKey) ||
          (effectiveCatRaw && String(c.id || "") === effectiveCatRaw)
      ),
    [activeCategories, normalizedCatSlug, normalizedCatNameKey, effectiveCatRaw]
  );

  const categoryName =
    category?.name ||
    effectiveCatRaw
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\b\w/g, (l) => l.toUpperCase());

  const catTargetSlugs = useMemo(
    () =>
      Array.from(
        new Set(
          [
            normalizedCatSlug,
            slugifyVal(category?.slug || ""),
            slugifyVal(categoryName),
          ].filter(Boolean)
        )
      ),
    [normalizedCatSlug, category?.slug, categoryName]
  );

  const catTargetNames = useMemo(
    () =>
      Array.from(
        new Set(
          [
            normalizedCatNameKey,
            normalizeName(category?.name || ""),
            normalizeName(categoryName),
          ].filter(Boolean)
        )
      ),
    [normalizedCatNameKey, category?.name, categoryName]
  );

  const sourceProducts = useMemo(() => {
    const primary = Array.isArray(products) ? products.filter(isActiveRecord) : [];
    const fallback = Array.isArray(allProducts)
      ? allProducts.filter(isActiveRecord)
      : [];
    return primary.length > 0 ? primary : fallback;
  }, [products, allProducts]);

  const categoryProducts = useMemo(() => {
    const matched = sourceProducts.filter((p: any) => {
      const pCat = getProductCatKeys(p);
      const slugMatch = pCat.slugs.some((s) => catTargetSlugs.includes(s));
      const nameMatch = pCat.names.some((n) => catTargetNames.includes(n));
      const idMatch = Boolean(category?.id && pCat.id === String(category.id));
      return slugMatch || nameMatch || idMatch;
    });

    if (matched.length > 0) return matched;

    // Fallback: agar URL subcategory diya hai aur category name match nahi hua, to subcategory se products dhoondein
    if (activeSubKey) {
      const subTargetName = normalizeName(effectiveSubRaw);
      const bySub = sourceProducts.filter((p: any) => {
        const pSub = getProductSubKeys(p);
        return (
          pSub.slugs.includes(activeSubKey) ||
          (subTargetName && pSub.names.includes(subTargetName))
        );
      });
      if (bySub.length > 0) return bySub;
    }

    return matched;
  }, [
    sourceProducts,
    catTargetSlugs,
    catTargetNames,
    category?.id,
    activeSubKey,
    effectiveSubRaw,
  ]);

  const availableSubcategories = useMemo(() => {
    const items: Array<{
      slug: string;
      name: string;
      nameKey: string;
      rawParam: string;
      image?: string;
      description?: string;
      count: number;
    }> = [];
    const seen = new Set<string>();

    const fromProp = (Array.isArray(subcategories) ? subcategories : []).filter(
      (s: any) => {
        if (!isActiveRecord(s)) return false;
        const sCatSlug = slugifyVal(s.categorySlug || s.category_slug || "");
        const sCatName = normalizeName(s.categoryName || s.category || "");
        const sCatId = String(s.categoryId || s.category_id || "");
        return (
          (sCatSlug && catTargetSlugs.includes(sCatSlug)) ||
          (sCatName && catTargetNames.includes(sCatName)) ||
          (category?.id && sCatId === String(category.id))
        );
      }
    );

    if (fromProp.length > 0) {
      for (const s of fromProp) {
        const subSlug = slugifyVal(s.slug || s.name || "");
        const subName = String(s.name || subSlug).trim();
        if (subSlug && !seen.has(subSlug)) {
          seen.add(subSlug);
          const subProducts = categoryProducts.filter((product: any) => {
            const keys = getProductSubKeys(product);
            return keys.slugs.includes(subSlug) || keys.names.includes(normalizeName(subName));
          });
          const firstProduct = subProducts[0];
          const imageValue =
            s.image || s.imageUrl || s.image_url || s.coverImage ||
            firstProduct?.image || firstProduct?.imageUrl || firstProduct?.thumbnail ||
            (Array.isArray(firstProduct?.images) ? firstProduct.images[0] : firstProduct?.images) ||
            firstProduct?.media?.[0]?.url || "";
          items.push({
            slug: subSlug,
            name: subName,
            nameKey: normalizeName(subName),
            rawParam: String(s.slug || subName).trim(),
            image: typeof imageValue === "string" ? imageValue : imageValue?.url || "",
            description: String(s.description || "").trim(),
            count: subProducts.length,
          });
        }
      }
      return items;
    }

    for (const p of categoryProducts) {
      const { slugs, names } = getProductSubKeys(p);
      const rawName = String(
        p?.subcategory || p?.subCategory || p?.sub_category || slugs[0] || ""
      ).trim();
      const subSlug = slugs[0] || slugifyVal(rawName);
      if (subSlug && subSlug !== "general" && !seen.has(subSlug)) {
        seen.add(subSlug);
        const subProducts = categoryProducts.filter((product: any) => {
          const keys = getProductSubKeys(product);
          return keys.slugs.includes(subSlug) || keys.names.includes(names[0] || normalizeName(rawName));
        });
        const firstProduct = subProducts[0];
        const imageValue =
          firstProduct?.image || firstProduct?.imageUrl || firstProduct?.thumbnail ||
          (Array.isArray(firstProduct?.images) ? firstProduct.images[0] : firstProduct?.images) ||
          firstProduct?.media?.[0]?.url || "";
        items.push({
          slug: subSlug,
          name: rawName || subSlug,
          nameKey: names[0] || normalizeName(rawName),
          rawParam: rawName || subSlug,
          image: typeof imageValue === "string" ? imageValue : imageValue?.url || "",
          description: "",
          count: subProducts.length,
        });
      }
    }

    return items;
  }, [
    subcategories,
    categoryProducts,
    catTargetSlugs,
    catTargetNames,
    category?.id,
  ]);

  const activeSubObj = useMemo(() => {
    if (!activeSubKey) return null;
    const targetSlug = activeSubKey;
    const targetName = normalizeName(activeSubKey);

    const matched = availableSubcategories.find(
      (s) =>
        s.slug === targetSlug ||
        s.nameKey === targetName ||
        slugifyVal(s.name) === targetSlug
    );

    if (matched) return matched;

    const fallbackName = activeSubKey
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\b\w/g, (l) => l.toUpperCase());

    return {
      slug: targetSlug,
      name: fallbackName,
      nameKey: targetName,
      rawParam: activeSubKey,
    };
  }, [availableSubcategories, activeSubKey]);

  const subFilteredProducts = useMemo(() => {
    if (!activeSubObj) return categoryProducts;

    const targetSlugs = [activeSubObj.slug].filter(Boolean);
    const targetNames = [activeSubObj.nameKey].filter(Boolean);

    return categoryProducts.filter((p: any) => {
      const pSub = getProductSubKeys(p);
      return (
        pSub.slugs.some((s) => targetSlugs.includes(s)) ||
        pSub.names.some((n) => targetNames.includes(n))
      );
    });
  }, [categoryProducts, activeSubObj]);

  const resolvedStoreId =
    store?.id || category?.storeId || (sourceProducts[0] as any)?.storeId;

  const filter = useProductFilter<any>({
    storeId: resolvedStoreId,
    storeSlug: resolvedSlug,
    category: categoryName,
    subcategory: activeSubObj?.name || "",
    initialProducts: subFilteredProducts,
    resetKey: `${categoryName}::${activeSubObj?.name || ""}`,
  });

  const searchText = String((filter as any).search ?? "").trim();

  const hasActiveVariantOrSearch =
    filter.hasInteracted &&
    (Object.values(filter.selectedVariants || {}).some(
      (arr) => Array.isArray(arr) && arr.length > 0
    ) ||
      Boolean((filter as any).hasCustomPrice) ||
      searchText.length > 0);

  const displayedProducts = filter.hasInteracted
    ? filter.products
    : subFilteredProducts;

  const cycleSort = () => {
    const order = ["featured", "new", "price-asc", "price-desc"];
    const next = order[(order.indexOf(filter.sortBy) + 1) % order.length];
    filter.updateSortBy(next);
  };

  const handleSelectSub = (subSlugOrName: string) => {
    const normalized = slugifyVal(subSlugOrName);
    setActiveSubKey(normalized);
    filter.resetAllFilters();
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("page", "collection");
      url.searchParams.set("category", category?.name || effectiveCatRaw);
      if (normalized) {
        url.searchParams.set("subcategory", subSlugOrName);
      } else {
        url.searchParams.delete("subcategory");
      }
      window.history.replaceState({}, "", url.toString());
    }
  };

  const getSubcategoryProductCount = (sub: (typeof availableSubcategories)[number]) => {
    return categoryProducts.filter((product: any) => {
      const keys = getProductSubKeys(product);
      return (
        keys.slugs.includes(sub.slug) ||
        keys.names.includes(sub.nameKey)
      );
    }).length;
  };

  const handleOpenSubcategory = (sub: (typeof availableSubcategories)[number]) => {
    handleSelectSub(sub.rawParam || sub.name);
  };

  const isSubcategoryLanding = !activeSubObj && availableSubcategories.length > 0;
  const productCount = displayedProducts.length;

  return (
    <main className="min-h-screen bg-[#FAF7F2] text-[#1A1815]">
      {/* Collection masthead */}
      <section className="relative overflow-hidden border-b border-[#E5DDD0] bg-[#F1EBE0]">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-[#B8935A]/15 sm:h-96 sm:w-96" />
        <div className="pointer-events-none absolute -right-8 -top-12 h-52 w-52 rounded-full border border-[#B8935A]/10 sm:h-72 sm:w-72" />
        <div className="relative mx-auto max-w-[1600px] px-5 py-12 sm:py-16 lg:px-10 lg:py-20">
          <Link
            href={`${base}?page=products`}
            className="group inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-[#8A7F72] transition hover:text-[#1A1815]"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" strokeWidth={2.2} />
            Back to all pieces
          </Link>

          <p className="mt-8 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#8F6E3D]">
            <Sparkles className="h-3 w-3" strokeWidth={2.2} />
            The collection
          </p>

          <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-3xl">
              <h1 className="font-[family-name:var(--store-display)] text-[clamp(2.4rem,6vw,5.25rem)] leading-[0.98] tracking-[-0.04em] text-[#1A1815]">
                {activeSubObj ? activeSubObj.name : categoryName}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[#6A6156] sm:text-[15px]">
                {activeSubObj
                  ? `Explore the ${activeSubObj.name.toLowerCase()} edit, thoughtfully selected from our ${categoryName.toLowerCase()} collection.`
                  : category?.description || `Discover the ${categoryName.toLowerCase()} collection, curated with considered details and timeless style.`}
              </p>
            </div>
            <div className="flex items-end gap-3 sm:pb-1">
              <span className="font-[family-name:var(--store-display)] text-5xl leading-none text-[#1A1815]/15 sm:text-6xl">
                {String(isSubcategoryLanding ? availableSubcategories.length : productCount).padStart(2, "0")}
              </span>
              <span className="mb-1 text-[9px] uppercase tracking-[0.22em] text-[#8A7F72]">
                {isSubcategoryLanding ? "Edits" : "Pieces"}
              </span>
            </div>
          </div>

          {activeSubObj && (
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#D8CEBE] pt-5">
              <button
                type="button"
                onClick={() => handleSelectSub("")}
                className="inline-flex cursor-pointer items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8F6E3D] transition hover:text-[#1A1815]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                All {categoryName} subcategories
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowFilterPanel((value) => !value)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D8CEBE] bg-[#FAF7F2] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1A1815] transition hover:border-[#8F6E3D]"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#8F6E3D]" />
                  {showFilterPanel ? "Hide filters" : "Show filters"}
                  {filter.activeFilterCount > 0 && (
                    <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1A1815] px-1 text-[9px] text-white">{filter.activeFilterCount}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={cycleSort}
                  title={`Sort: ${filter.sortBy}`}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D8CEBE] bg-[#FAF7F2] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1A1815] transition hover:border-[#8F6E3D]"
                >
                  <ArrowDownWideNarrow className="h-3.5 w-3.5 text-[#8F6E3D]" />
                  Sort
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Subcategory landing — Atelier-style browsing flow, Luxe presentation */}
      {isSubcategoryLanding ? (
        <section className="mx-auto max-w-[1600px] px-5 py-10 sm:py-14 lg:px-10 lg:py-16">
          <div className="mb-7 flex items-end justify-between gap-4 border-b border-[#E5DDD0] pb-4">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#8F6E3D]">Explore by style</p>
              <h2 className="mt-2 font-[family-name:var(--store-display)] text-2xl tracking-tight text-[#1A1815] sm:text-3xl">Shop the edits</h2>
            </div>
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#8A7F72]">{availableSubcategories.length} collections</span>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 xl:grid-cols-5">
            {availableSubcategories.map((sub, index) => {
              const count = getSubcategoryProductCount(sub);
              return (
                <button
                  key={sub.slug}
                  type="button"
                  onClick={() => handleOpenSubcategory(sub)}
                  className="group min-w-0 cursor-pointer text-left"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#E9E1D5]">
                    {sub.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={sub.image} alt={sub.name} loading="lazy" className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.045]" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E8DFD1] via-[#F4EEE5] to-[#D8C9B5]">
                        <span className="font-[family-name:var(--store-display)] text-5xl text-[#8F6E3D]/30">{String(index + 1).padStart(2, "0")}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#17130F]/65 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />
                    <div className="absolute inset-x-0 bottom-0 p-3.5 text-white sm:p-4">
                      <p className="font-[family-name:var(--store-display)] text-lg leading-tight sm:text-xl">{sub.name}</p>
                      <p className="mt-1.5 text-[9px] uppercase tracking-[0.18em] text-white/75">{count} {count === 1 ? "piece" : "pieces"}</p>
                    </div>
                    <span className="absolute right-3 top-3 flex h-8 w-8 translate-y-1 items-center justify-center rounded-full border border-white/60 bg-white/10 text-white opacity-0 backdrop-blur-sm transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <ArrowDownWideNarrow className="h-3.5 w-3.5 -rotate-45" />
                    </span>
                  </div>
                  {sub.description && <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-[#8A7F72]">{sub.description}</p>}
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="bg-[#FAF7F2]">
          <div className="mx-auto max-w-[1600px] px-5 py-8 sm:py-12 lg:px-10">
            <div className="mb-6 flex items-center justify-between gap-3 border-b border-[#E5DDD0] pb-4">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-[#8F6E3D]">Selected collection</p>
                <h2 className="mt-1 font-[family-name:var(--store-display)] text-xl text-[#1A1815] sm:text-2xl">{activeSubObj?.name || categoryName}</h2>
              </div>
              <span className="text-[10px] uppercase tracking-[0.16em] text-[#8A7F72]">{productCount} {productCount === 1 ? "piece" : "pieces"}</span>
            </div>

            <div className={showFilterPanel ? "flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8" : "min-w-0"}>
              {showFilterPanel && (
                <LuxeFilterUI
                  availableFilters={filter.availableFilters}
                  colorHexMap={filter.colorHexMap}
                  priceBounds={filter.priceBounds}
                  priceRange={filter.priceRange}
                  selectedVariants={filter.selectedVariants}
                  activeFilterCount={filter.activeFilterCount}
                  totalProducts={displayedProducts.length}
                  onToggleVariant={filter.toggleVariant}
                  onPriceChange={filter.updatePriceRange}
                  onResetAll={filter.resetAllFilters}
                />
              )}

              <div className="min-w-0 flex-1">
                {hasActiveVariantOrSearch ? (
                  <LuxeFilteredResultsGrid
                    base={base}
                    products={displayedProducts}
                    selectedVariants={filter.selectedVariants}
                    searchQuery={searchText}
                    colorHexMap={filter.colorHexMap}
                    subcategoryName={activeSubObj?.name}
                    priceRange={filter.priceRange}
                    hasCustomPrice={filter.hasCustomPrice}
                    onResetFilters={filter.resetAllFilters}
                  />
                ) : displayedProducts.length === 0 ? (
                  <div className="border border-dashed border-[#E5DDD0] bg-white/40 px-5 py-24 text-center">
                    <Filter className="mx-auto h-8 w-8 text-[#B29A78]" strokeWidth={1.3} />
                    <p className="mt-4 font-[family-name:var(--store-display)] text-xl text-[#4A4035]">No pieces found</p>
                    <p className="mt-2 text-xs text-[#8A7F72]">This edit is waiting for its next addition.</p>
                    <button type="button" onClick={() => handleSelectSub("")} className="mt-5 cursor-pointer text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8F6E3D] underline decoration-[#B8935A]/50 underline-offset-4 hover:text-[#1A1815]">Browse all subcategories</button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
                    {displayedProducts.map((product: any) => (
                      <LuxeProductCard
                        key={product.id}
                        product={product}
                        base={base}
                        stock={stockMap[String(product.id)] ?? product.stock}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
export default FashionCollectionPage;