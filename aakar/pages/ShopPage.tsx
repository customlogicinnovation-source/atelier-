// src/templates/fashion/aakar/pages/ShopPage.tsx

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  X,
  LayoutGrid,
  Grid3X3,
  Search,
  Sparkles,
  ArrowUpRight,
  ArrowUpDown,
} from "lucide-react";
import { PageHeader, EmptyState } from "../ui/primitives";
import { ProductCard } from "../ui/ProductCard";
import AakarFilterUI from "../sections/AakarFilterUI";
import FilteredVariantResultsGrid from "../sections/FilteredVariantResultsGrid";
import { useProductFilter } from "@/hooks/useProductFilter";
import type { UICategory, UIProduct } from "@/lib/store-data";
import { formatMoney } from "@/lib/format";

type Sort = "featured" | "new" | "price-asc" | "price-desc";

function toSlug(val: unknown): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function safeParseArray(val: any): any[] {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function getSearchHaystack(p: any): string {
  const parts: string[] = [
    p?.name,
    p?.brand,
    p?.category,
    p?.categorySlug,
    p?.subcategory,
    p?.subcategorySlug,
    p?.sku,
  ];

  safeParseArray(p?.sizes).forEach((s) => parts.push(String(s)));

  safeParseArray(p?.tags).forEach((t) => {
    const val =
      typeof t === "object" ? (t?.label ?? t?.value ?? t?.name) : t;
    if (val) parts.push(String(val));
  });

  const variantsArr = safeParseArray(p?.variants ?? p?.variantCombinations);
  variantsArr.forEach((v: any) => {
    if (!v || v?.name === "__SIZE_GUIDE__") return;
    if (
      v?.options &&
      typeof v.options === "object" &&
      !Array.isArray(v.options)
    ) {
      Object.entries(v.options).forEach(([k, val]) => {
        parts.push(String(k), String(val ?? ""));
      });
    }
  });

  const attrSections = safeParseArray(
    p?.attributeSections ?? p?.attribute_sections
  );
  attrSections.forEach((sec: any) => {
    const rowsArr = Array.isArray(sec?.rows)
      ? sec.rows
      : Array.isArray(sec?.items)
        ? sec.items
        : [];
    rowsArr.forEach((r: any) => {
      if (r?.label) parts.push(String(r.label));
      if (r?.value) parts.push(String(r.value));
    });
  });

  return parts.filter(Boolean).join(" ").toLowerCase();
}

function scoreProductMatch(p: any, tokens: string[]): number {
  if (tokens.length === 0) return 1;
  const name = String(p?.name || "").toLowerCase();
  const brand = String(p?.brand || "").toLowerCase();
  const category = String(p?.category || p?.categorySlug || "").toLowerCase();
  const haystack = getSearchHaystack(p);

  let score = 0;
  for (const token of tokens) {
    if (!haystack.includes(token)) return 0;
    if (name.startsWith(token)) score += 30;
    else if (name.includes(token)) score += 20;
    if (brand.includes(token)) score += 12;
    if (category.includes(token)) score += 10;
    score += 3;
  }
  return score;
}

export function AakarShopPage({
  base,
  storeId,
  storeSlug,
  products,
  categories,
  initialCategory,
  initialSubcategory,
  initialQuery,
  initialFilter,
  title = "All",
  emphasis = "editions",
  hideHeader = false,
  hideFilters = false,
  stockMap = {},
}: {
  base: string;
  storeId?: string;
  storeSlug?: string;
  products: UIProduct[];
  categories: UICategory[];
  initialCategory?: string;
  initialSubcategory?: string;
  initialQuery?: string;
  initialFilter?: string;
  title?: string;
  emphasis?: string;
  description?: string;
  hideHeader?: boolean;
  hideFilters?: boolean;
  stockMap?: Record<string, number>;
}) {
  const searchParams = useSearchParams();
  const urlCategory = searchParams?.get("category") ?? "";
  const urlSubcategory = searchParams?.get("subcategory") ?? "";
  const urlQuery = searchParams?.get("q") ?? "";
  const urlFilter = searchParams?.get("filter") ?? "";

  const effectiveCatRaw = urlCategory || initialCategory || "";
  const effectiveSubRaw = urlSubcategory || initialSubcategory || "";
  const effectiveQueryRaw = urlQuery || initialQuery || "";
  const effectiveFilterRaw = urlFilter || initialFilter || "";

  const [cat, setCat] = useState<string>(
    hideHeader ? "all" : toSlug(effectiveCatRaw) || "all"
  );
  const [subCat, setSubCat] = useState<string>(
    hideHeader ? "all" : toSlug(effectiveSubRaw) || "all"
  );
  const [sort, setSort] = useState<Sort>(
    effectiveFilterRaw === "new" ? "new" : "featured"
  );
  const [q, setQ] = useState(effectiveQueryRaw);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cols, setCols] = useState<3 | 4>(4);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const prevUrlRef = useRef({
    cat: effectiveCatRaw,
    sub: effectiveSubRaw,
    q: effectiveQueryRaw,
  });

  useEffect(() => {
    if (prevUrlRef.current.cat !== effectiveCatRaw) {
      prevUrlRef.current.cat = effectiveCatRaw;
      if (!hideHeader) {
        setCat(toSlug(effectiveCatRaw) || "all");
      }
    }
  }, [effectiveCatRaw, hideHeader]);

  useEffect(() => {
    if (prevUrlRef.current.sub !== effectiveSubRaw) {
      prevUrlRef.current.sub = effectiveSubRaw;
      if (!hideHeader) {
        setSubCat(toSlug(effectiveSubRaw) || "all");
      }
    }
  }, [effectiveSubRaw, hideHeader]);

  useEffect(() => {
    if (prevUrlRef.current.q !== effectiveQueryRaw) {
      prevUrlRef.current.q = effectiveQueryRaw;
      setQ(effectiveQueryRaw);
    }
  }, [effectiveQueryRaw]);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  const originalById = useMemo(() => {
    const map = new Map<string, UIProduct>();
    (products || []).forEach((item: any) => {
      if (item?.id !== undefined && item?.id !== null) {
        map.set(String(item.id), item);
      }
    });
    return map;
  }, [products]);

  const queryTokens = useMemo(
    () => q.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [q]
  );

  const baseAllProducts = useMemo(() => {
    const scored = (products || [])
      .map((p: any) => {
        if (!hideHeader && cat !== "all") {
          const pCatSlug = toSlug(
            p?.categorySlug || p?.category || p?.categoryName
          );
          if (pCatSlug !== cat) return null;
        }

        if (!hideHeader && subCat !== "all") {
          const pSubSlug = toSlug(
            p?.subcategorySlug ||
              p?.subcategory ||
              p?.subCategory ||
              p?.sub_category ||
              ""
          );
          if (pSubSlug !== subCat) return null;
        }

        const matchScore = scoreProductMatch(p, queryTokens);
        if (queryTokens.length > 0 && matchScore <= 0) return null;

        return { product: p, score: matchScore };
      })
      .filter(Boolean) as Array<{ product: UIProduct; score: number }>;

    if (queryTokens.length > 0 && sort === "featured") {
      return [...scored]
        .sort((a, b) => b.score - a.score)
        .map((x) => x.product);
    }

    const list = scored.map((x) => x.product);
    switch (sort) {
      case "price-asc":
        return [...list].sort((a, b) => Number(a.price) - Number(b.price));
      case "price-desc":
        return [...list].sort((a, b) => Number(b.price) - Number(a.price));
      case "new":
        return [...list].sort((a, b) => Number(b.isNew) - Number(a.isNew));
      default:
        return [...list].sort(
          (a, b) => Number(b.featured) - Number(a.featured)
        );
    }
  }, [products, hideHeader, cat, subCat, queryTokens, sort]);

  const resolvedStoreId =
    storeId || (products?.[0] as any)?.storeId || undefined;

  const filter = useProductFilter<UIProduct>({
    storeId: resolvedStoreId,
    storeSlug,
    category: cat === "all" ? "all" : cat,
    subcategory: subCat === "all" ? "all" : subCat,
    initialProducts: baseAllProducts,
    resetKey: `${cat}::${subCat}::${sort}`,
  });

  useEffect(() => {
    filter.updateSortBy(sort);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort]);

  const hasCustomPrice = Boolean((filter as any).hasCustomPrice);

  const hasVariantOrPriceFilterActive =
    !hideFilters &&
    filter.hasInteracted &&
    (Object.values(filter.selectedVariants || {}).some(
      (arr) => Array.isArray(arr) && arr.length > 0
    ) ||
      hasCustomPrice);

  const hasAnyActiveFilterOrSearch =
    hasVariantOrPriceFilterActive || q.trim().length > 0;

  const displayedProducts = useMemo(() => {
    const rawList =
      !hideFilters && filter.hasInteracted ? filter.products : baseAllProducts;
    const seen = new Set<string>();
    const result: UIProduct[] = [];

    for (const item of rawList || []) {
      const idKey = String((item as any)?.id ?? "");
      if (!idKey || seen.has(idKey)) continue;
      seen.add(idKey);
      const canonical = originalById.get(idKey);
      result.push(canonical || item);
    }

    return result;
  }, [
    hideFilters,
    filter.hasInteracted,
    filter.products,
    baseAllProducts,
    originalById,
  ]);

  const instantSearchResults = useMemo(() => {
    if (queryTokens.length === 0) return [];
    return products
      .map((p) => ({ product: p, score: scoreProductMatch(p, queryTokens) }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((item) => item.product);
  }, [products, queryTokens]);

function formatQueryValue(val: unknown): string {
  let raw = String(val ?? "").trim();
  try {
    raw = decodeURIComponent(raw);
  } catch {}
  return raw
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\s*&\s*/g, " & ")
    .trim();
}

  const activeSubcategoryLabel = useMemo(() => {
    if (subCat === "all") return undefined;
    const matchedCat = (categories || []).find(
      (c: any) => toSlug(c?.slug || c?.name) === subCat
    );
    return matchedCat?.name || formatQueryValue(effectiveSubRaw) || subCat;
  }, [subCat, categories, effectiveSubRaw]);

  return (
    <section className="min-h-screen bg-[#FAF7F2] text-[#0D2842]">
      {!hideHeader && (
        <PageHeader
          eyebrow={q.trim() ? `results for "${q.trim()}"` : "the archive"}
          title={title}
          emphasis={emphasis}
        />
      )}

      <div className="mx-auto max-w-[1600px] px-3 py-5 sm:px-6 sm:py-6 lg:px-10 lg:py-10">
        {/* SEARCH BAR */}
        <div ref={searchContainerRef} className="relative z-40 mb-4 sm:mb-5">
          <div className="flex flex-col gap-2 rounded-2xl border border-stone-200/80 bg-white p-2.5 shadow-[0_10px_28px_-18px_rgba(20,18,16,0.2)] transition focus-within:border-[#C87D4B] sm:flex-row sm:items-center sm:gap-2.5 sm:px-4 sm:py-3">
            <div className="flex flex-1 items-center gap-2.5 sm:gap-3">
              <Search className="h-3.5 w-3.5 shrink-0 text-[#F39C00] sm:h-4 sm:w-4" />
              <input
                value={q}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQ(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search silhouettes, brands, weave…"
                className="w-full min-w-0 bg-transparent py-1 text-[13px] font-medium text-[#0D2842] placeholder:text-stone/70 focus:outline-none sm:text-sm"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  aria-label="Clear search"
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-bold text-stone transition hover:bg-[#FDE2C8] hover:text-[#0D2842] sm:text-xs"
                >
                  <X className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  <span className="hidden xs:inline sm:inline">Clear</span>
                </button>
              )}
            </div>

            <div className="relative inline-flex items-center self-stretch sm:self-auto">
              <ArrowUpDown className="pointer-events-none absolute left-3 h-3 w-3 text-[#C87D4B]" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                aria-label="Sort products"
                className="w-full cursor-pointer rounded-full border border-stone-200 bg-[#FAF7F2] py-1.5 pl-8 pr-3.5 text-[10.5px] font-extrabold uppercase tracking-[0.08em] text-[#0D2842] outline-none transition hover:border-[#0D2842] focus:border-[#0D2842] focus:bg-white sm:w-auto sm:text-[11px]"
              >
                <option value="featured">Featured</option>
                <option value="new">Newest</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
              </select>
            </div>
          </div>

          {searchOpen && q.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 animate-[aakarFadeDown_180ms_cubic-bezier(0.22,1,0.36,1)_both] overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-stone-100 bg-[#FAF7F2] px-3.5 py-2 text-[10.5px] sm:px-4 sm:py-2.5 sm:text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#0D2842]">
                  <Sparkles className="h-3 w-3 text-[#F39C00] sm:h-3.5 sm:w-3.5" />
                  <span className="hidden xs:inline">Instant matches for</span>
                  <span className="xs:hidden">Matches:</span>
                  &ldquo;{q.trim()}&rdquo;
                </span>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="shrink-0 cursor-pointer font-extrabold text-[#C87D4B] hover:underline"
                >
                  {displayedProducts.length} in grid
                </button>
              </div>

              {instantSearchResults.length === 0 ? (
                <div className="p-5 text-center text-[11.5px] text-stone sm:p-6 sm:text-xs">
                  No direct matches for &ldquo;{q.trim()}&rdquo;.
                </div>
              ) : (
                <ul className="max-h-[340px] divide-y divide-stone-100 overflow-y-auto sm:max-h-[360px]">
                  {instantSearchResults.map((item: any) => {
                    const itemStock =
                      stockMap[String(item.id)] ??
                      item.stock ??
                      item.inventory ??
                      0;
                    const slugOrId = String(
                      item.slug || toSlug(item.name) || item.id
                    ).trim();
                    return (
                      <li key={item.id}>
                        <Link
                          href={`${base}?page=product&product=${encodeURIComponent(
                            slugOrId
                          )}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between gap-3 px-3 py-2.5 transition hover:bg-[#FAF7F2] sm:gap-4 sm:px-4 sm:py-3"
                        >
                          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                            <div className="h-10 w-8 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-[#FAF7F2] sm:h-12 sm:w-10">
                              {item.image && (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-[12.5px] font-bold text-[#0D2842] sm:text-sm">
                                {item.name}
                              </p>
                              <p className="truncate text-[10.5px] font-medium text-stone sm:text-[11px]">
                                {item.category || "Collection"}
                                {Number(itemStock) > 0
                                  ? ` · ${itemStock} in stock`
                                  : " · Out of stock"}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                            <span className="font-display text-[12.5px] font-black tabular-nums text-[#0D2842] sm:text-sm">
                              {formatMoney(Number(item.price) || 0)}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#C87D4B] sm:h-4 sm:w-4" />
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* RESULTS BAR */}
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-stone-200/80 pb-2.5 sm:mb-5 sm:gap-3 sm:pb-3 lg:mb-7">
          <p className="text-[11px] font-medium tabular-nums text-stone sm:text-sm">
            showing{" "}
            <strong className="font-black text-[#0D2842]">
              {displayedProducts.length}
            </strong>{" "}
            of{" "}
            <strong className="font-black text-[#0D2842]">
              {products.length}
            </strong>{" "}
            pieces
          </p>

          <div className="hidden items-center gap-1 lg:flex">
            <button
              type="button"
              onClick={() => setCols(3)}
              aria-label="3 columns"
              className={`cursor-pointer rounded-full p-2 transition ${
                cols === 3
                  ? "bg-[#0B3253] text-white shadow-2xs"
                  : "text-stone hover:bg-white hover:text-[#0D2842]"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCols(4)}
              aria-label="4 columns"
              className={`cursor-pointer rounded-full p-2 transition ${
                cols === 4
                  ? "bg-[#0B3253] text-white shadow-2xs"
                  : "text-stone hover:bg-white hover:text-[#0D2842]"
              }`}
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          className={
            hideFilters ? "min-w-0" : "flex flex-col lg:flex-row lg:items-start"
          }
        >
          {!hideFilters && (
            <AakarFilterUI
              availableFilters={filter.availableFilters}
              colorHexMap={filter.colorHexMap}
              priceBounds={filter.priceBounds}
              priceRange={filter.priceRange}
              selectedVariants={filter.selectedVariants}
              activeFilterCount={filter.activeFilterCount}
              totalProducts={displayedProducts.length}
              onToggleVariant={filter.toggleVariant}
              onPriceChange={filter.updatePriceRange}
              onResetAll={() => {
                filter.resetAllFilters();
                setQ("");
              }}
            />
          )}

          <div ref={gridRef} className="min-w-0 flex-1">
            {displayedProducts.length === 0 ? (
              <div className="rounded-[24px] border border-stone-200/80 bg-white p-8 text-center shadow-2xs sm:p-10">
                <EmptyState
                  icon={
                    <Search className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.5} />
                  }
                  title="no pieces match"
                  body="try clearing the search query or resetting filters."
                />
                {hasAnyActiveFilterOrSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      filter.resetAllFilters();
                      setQ("");
                    }}
                    className="mt-2 inline-flex cursor-pointer items-center justify-center rounded-full bg-[#0B3253] px-5 py-2 text-[11px] font-extrabold uppercase tracking-wider text-white transition hover:bg-[#C87D4B] sm:px-6 sm:py-2.5 sm:text-xs"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : hasVariantOrPriceFilterActive ? (
              <FilteredVariantResultsGrid
                base={base}
                products={displayedProducts}
                selectedVariants={filter.selectedVariants}
                searchQuery={q}
                colorHexMap={filter.colorHexMap}
                subcategoryName={activeSubcategoryLabel}
                priceRange={filter.priceRange}
                hasCustomPrice={hasCustomPrice}
                stockMap={stockMap}
                onResetFilters={() => {
                  filter.resetAllFilters();
                  setQ("");
                }}
              />
            ) : (
              <div
                className={`grid items-stretch grid-cols-2 gap-x-2.5 gap-y-5 sm:gap-x-4 sm:gap-y-7 md:gap-x-5 md:gap-y-8 ${
                  cols === 3
                    ? "md:grid-cols-3"
                    : "md:grid-cols-3 xl:grid-cols-4"
                }`}
              >
                {displayedProducts.map((p, i) => (
                  <ProductCard
                    key={String(p.id)}
                    product={p}
                    base={base}
                    index={i}
                    priority={i < 4}
                    stock={
                      stockMap[String(p.id)] ?? (p as any).stock ?? p.inventory
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AakarShopPage;