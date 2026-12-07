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
import AtelierFilterUI from "../sections/AtelierFilterUI";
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

// Sirf zaroori fields se search (description intentionally excluded)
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
    if (v?.options && typeof v.options === "object" && !Array.isArray(v.options)) {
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

export function AtelierShopPage({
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
  emphasis = "pieces",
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

  const hasVariantOrPriceFilterActive =
    !hideFilters &&
    filter.hasInteracted &&
    (Object.values(filter.selectedVariants || {}).some(
      (arr) => Array.isArray(arr) && arr.length > 0
    ) ||
      Boolean((filter as any).hasCustomPrice));

  const hasAnyActiveFilterOrSearch =
    hasVariantOrPriceFilterActive || q.trim().length > 0;

  const displayedProducts =
    !hideFilters && filter.hasInteracted ? filter.products : baseAllProducts;

  const instantSearchResults = useMemo(() => {
    if (queryTokens.length === 0) return [];
    return products
      .map((p) => ({ product: p, score: scoreProductMatch(p, queryTokens) }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((item) => item.product);
  }, [products, queryTokens]);

  return (
    <section className={hideHeader ? "bg-bone" : "min-h-screen bg-bone"}>
      {!hideHeader && (
        <PageHeader
          eyebrow={q.trim() ? `results for "${q.trim()}"` : "the archive"}
          title={title}
          emphasis={emphasis}
        />
      )}

      <div
        className={`mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 ${
          hideHeader ? "py-2 lg:py-3" : "py-6 lg:py-10"
        }`}
      >
        {/* Search + Sort bar */}
        <div
          ref={searchContainerRef}
          className={`relative z-40 ${hideHeader ? "mb-3" : "mb-5"}`}
        >
          <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-2.5 shadow-2xs sm:flex-row sm:items-center sm:px-4">
            <div className="flex flex-1 items-center gap-3">
              <Search className="h-4 w-4 shrink-0 text-accent" />
              <input
                value={q}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQ(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search products, brands, material, neck, shades, or sizes…"
                className="w-full bg-transparent py-1 text-sm text-ink placeholder:text-stone/70 focus:outline-none"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  aria-label="Clear search"
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-stone hover:bg-bone hover:text-ink cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <div className="relative inline-flex items-center self-start sm:self-auto">
              <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3 w-3 text-stone" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                aria-label="Sort products"
                className="rounded-full border border-line bg-bone/70 py-1.5 pl-7 pr-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink outline-none transition hover:border-ink focus:border-ink focus:bg-white cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="new">Newest</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
              </select>
            </div>
          </div>

          {searchOpen && q.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-line bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-line/70 bg-bone/60 px-4 py-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                  <Sparkles className="h-3.5 w-3.5 text-accent" />
                  Instant matches for &ldquo;{q.trim()}&rdquo;
                </span>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="font-semibold text-accent hover:underline cursor-pointer"
                >
                  Show {displayedProducts.length} in grid
                </button>
              </div>

              {instantSearchResults.length === 0 ? (
                <div className="p-6 text-center text-xs text-stone">
                  No direct matches found for &ldquo;{q.trim()}&rdquo;.
                </div>
              ) : (
                <ul className="max-h-[360px] divide-y divide-line/60 overflow-y-auto">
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
                          href={`${base}?page=product&product=${encodeURIComponent(slugOrId)}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between gap-4 px-4 py-3 transition hover:bg-bone/50"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="h-12 w-10 shrink-0 overflow-hidden rounded-lg border border-line bg-bone">
                              {item.image && (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-ink">
                                {item.name}
                              </p>
                              <p className="truncate text-[11px] text-stone">
                                {item.category || "Collection"}
                                {Number(itemStock) > 0
                                  ? ` · ${itemStock} in stock`
                                  : " · Out of stock"}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <span className="text-sm font-bold text-ink tabular-nums">
                              {formatMoney(Number(item.price) || 0)}
                            </span>
                            <ArrowUpRight className="h-4 w-4 text-stone" />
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

        {/* Count + columns toolbar */}
        <div
          className={`flex items-center justify-between gap-3 border-b border-line pb-2.5 ${
            hideHeader ? "mb-4" : "mb-5 lg:mb-7"
          }`}
        >
          <p className="text-xs text-stone sm:text-sm tabular-nums">
            showing <strong className="text-ink">{displayedProducts.length}</strong>{" "}
            of <strong className="text-ink">{products.length}</strong> pieces
          </p>

          <div className="hidden items-center gap-1 lg:flex">
            <button
              type="button"
              onClick={() => setCols(3)}
              aria-label="3 columns"
              className={`rounded-lg p-2 cursor-pointer ${
                cols === 3
                  ? "bg-white text-ink shadow-2xs"
                  : "text-stone hover:text-ink"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCols(4)}
              aria-label="4 columns"
              className={`rounded-lg p-2 cursor-pointer ${
                cols === 4
                  ? "bg-white text-ink shadow-2xs"
                  : "text-stone hover:text-ink"
              }`}
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filter Sidebar + Products Grid */}
        <div
          className={
            hideFilters
              ? "min-w-0"
              : "flex flex-col lg:flex-row lg:items-start"
          }
        >
          {!hideFilters && (
            <AtelierFilterUI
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
            {hasAnyActiveFilterOrSearch ? (
              <FilteredVariantResultsGrid
                base={base}
                products={displayedProducts}
                selectedVariants={filter.selectedVariants}
                searchQuery={q.trim()}
                colorHexMap={filter.colorHexMap}
                priceRange={filter.priceRange}
                hasCustomPrice={Boolean((filter as any).hasCustomPrice)}
                onResetFilters={() => {
                  filter.resetAllFilters();
                  setQ("");
                }}
              />
            ) : displayedProducts.length === 0 ? (
              <EmptyState
                icon={<Search className="h-7 w-7" strokeWidth={1.5} />}
                title="no pieces match"
                body="try clearing the search query or resetting filters."
              />
            ) : (
              <div
                className={`grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-x-5 sm:gap-y-8 ${
                  cols === 3 ? "md:grid-cols-3" : "md:grid-cols-3 xl:grid-cols-4"
                }`}
              >
                {displayedProducts.map((p, i) => (
                  <ProductCard
                    key={p.id}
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

export default AtelierShopPage;