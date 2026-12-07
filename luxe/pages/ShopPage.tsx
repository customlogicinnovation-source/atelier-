  // src/templates/fashion/luxe/pages/ShopPage.tsx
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
    SlidersHorizontal,
    ChevronDown,
    Filter,
  } from "lucide-react";
  import { LuxeProductCard } from "../ui/ProductCard";
  import LuxeFilterUI from "../sections/LuxeFilterUI"; // Ensure path
  import LuxeFilteredResultsGrid from "../sections/LuxeFilteredResultsGrid"; // Ensure path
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

  // Search logic for Luxe products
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

  interface LuxeShopPageProps {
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
    hideHeader?: boolean;
    hideFilters?: boolean;
    stockMap?: Record<string, number>;
  }

  export function FashionShopPage({
    base,
    storeId,
    storeSlug,
    products,
    categories,
    initialCategory,
    initialSubcategory,
    initialQuery,
    initialFilter,
    title = "ready to wear",
    emphasis = "",
    hideHeader = false,
    hideFilters = false,
    stockMap = {},
  }: LuxeShopPageProps) {
    const searchParams = useSearchParams();
    const urlCategory = searchParams?.get("category") ?? "";
    const urlSubcategory = searchParams?.get("subcategory") ?? "";
    const urlQuery = searchParams?.get("q") ?? "";
    const urlFilter = searchParams?.get("filter") ?? "";

    const effectiveCatRaw = urlCategory || initialCategory || "";
    const effectiveSubRaw = urlSubcategory || initialSubcategory || "";
    const effectiveQueryRaw = urlQuery || initialQuery || "";
    const effectiveFilterRaw = urlFilter || initialFilter || "";

    // States
    const [cat, setCat] = useState<string>(hideHeader ? "all" : toSlug(effectiveCatRaw) || "all");
    const [subCat, setSubCat] = useState<string>(hideHeader ? "all" : toSlug(effectiveSubRaw) || "all");
    const [sort, setSort] = useState<Sort>(effectiveFilterRaw === "new" ? "new" : "featured");
    const [q, setQ] = useState(effectiveQueryRaw);
    const [searchOpen, setSearchOpen] = useState(false);
    const [cols, setCols] = useState<3 | 4>(4);
    const [showAllCategories, setShowAllCategories] = useState(false);

    const searchContainerRef = useRef<HTMLDivElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);
    const prevUrlRef = useRef({
      cat: effectiveCatRaw,
      sub: effectiveSubRaw,
      q: effectiveQueryRaw,
    });

    // URL Sync
    useEffect(() => {
      if (prevUrlRef.current.cat !== effectiveCatRaw) {
        prevUrlRef.current.cat = effectiveCatRaw;
        if (!hideHeader) setCat(toSlug(effectiveCatRaw) || "all");
      }
    }, [effectiveCatRaw, hideHeader]);

    useEffect(() => {
      if (prevUrlRef.current.sub !== effectiveSubRaw) {
        prevUrlRef.current.sub = effectiveSubRaw;
        if (!hideHeader) setSubCat(toSlug(effectiveSubRaw) || "all");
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
        if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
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

    // Base Filtering
    const baseAllProducts = useMemo(() => {
      const scored = (products || [])
        .map((p: any) => {
          if (!hideHeader && cat !== "all") {
            const pCatSlug = toSlug(p?.categorySlug || p?.category || p?.categoryName);
            if (pCatSlug !== cat) return null;
          }

          if (!hideHeader && subCat !== "all") {
            const pSubSlug = toSlug(p?.subcategorySlug || p?.subcategory || p?.subCategory || p?.sub_category || "");
            if (pSubSlug !== subCat) return null;
          }

          const matchScore = scoreProductMatch(p, queryTokens);
          if (queryTokens.length > 0 && matchScore <= 0) return null;

          return { product: p, score: matchScore };
        })
        .filter(Boolean) as Array<{ product: UIProduct; score: number }>;

      if (queryTokens.length > 0 && sort === "featured") {
        return [...scored].sort((a, b) => b.score - a.score).map((x) => x.product);
      }

      const list = scored.map((x) => x.product);
      switch (sort) {
        case "price-asc": return [...list].sort((a, b) => Number(a.price) - Number(b.price));
        case "price-desc": return [...list].sort((a, b) => Number(b.price) - Number(a.price));
        case "new": return [...list].sort((a, b) => Number(b.isNew) - Number(a.isNew));
        default: return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
      }
    }, [products, hideHeader, cat, subCat, queryTokens, sort]);

    const resolvedStoreId = storeId || (products?.[0] as any)?.storeId || undefined;

    // Using standard filter hook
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
    }, [sort]);

    const hasVariantOrPriceFilterActive = !hideFilters && filter.hasInteracted &&
      (Object.values(filter.selectedVariants || {}).some((arr) => Array.isArray(arr) && arr.length > 0) ||
      Boolean((filter as any).hasCustomPrice));

    const hasAnyActiveFilterOrSearch = hasVariantOrPriceFilterActive || q.trim().length > 0;
    const displayedProducts = !hideFilters && filter.hasInteracted ? filter.products : baseAllProducts;

    // Instant search results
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
      <section className="min-h-screen bg-[#FAF7F2]">
        {/* Masthead */}
        {!hideHeader && (
          <div className="border-b border-[#E5DDD0] bg-[#FAF7F2]">
            <div className="mx-auto max-w-[1600px] px-5 py-16 lg:px-10 lg:py-20">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.32em] text-[#8F6E3D]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#B8935A]" />
                    the shop · {storeSlug || "luxe"}
                  </p>
                  <h1 className="mt-5 font-[family-name:var(--store-display)] text-[clamp(2.5rem,5.5vw,4.5rem)] leading-[0.98] tracking-[-0.03em] text-[#1A1815]">
                    {title} <span className="italic">{emphasis}</span>
                  </h1>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-[#6A6156]">
                    {q.trim() ? `Results for "${q.trim()}" — ` : ""}
                    {displayedProducts.length} pieces — hand-finished in our Mumbai atelier, made in limited runs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          
          {/* Search & Sort Bar */}
          <div ref={searchContainerRef} className="relative z-40 mb-5">
            <div className="flex flex-col gap-2.5 rounded-[20px] border border-[#E5DDD0] bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:px-4">
              <div className="flex flex-1 items-center gap-3">
                <Search className="h-4 w-4 shrink-0 text-[#B8935A]" />
                <input
                  value={q}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search pieces, shades, or sizes…"
                  className="w-full bg-transparent py-1 text-sm text-[#14110D] placeholder:text-[#7A6E5D] focus:outline-none"
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => setQ("")}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#7A6E5D] hover:bg-[#FAF7F2] hover:text-[#14110D]"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              <div className="relative inline-flex items-center self-start sm:self-auto">
                <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3 w-3 text-[#8A7F72]" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as Sort)}
                  className="rounded-full border border-[#E5DDD0] bg-[#FAF7F2]/70 py-1.5 pl-7 pr-3 text-[11px] font-bold uppercase tracking-[0.08em] text-[#1A1815] outline-none transition hover:border-[#B8935A] focus:border-[#B8935A] focus:bg-white cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="new">Newest</option>
                  <option value="price-asc">Price: Low → High</option>
                  <option value="price-desc">Price: High → Low</option>
                </select>
              </div>
            </div>

            {/* Search Dropdown */}
            {searchOpen && q.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-[20px] border border-[#E5DDD0] bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-[#E5DDD0] bg-[#FAF7F2]/60 px-4 py-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14110D]">
                    <Sparkles className="h-3.5 w-3.5 text-[#B8935A]" />
                    Instant matches for "{q.trim()}"
                  </span>
                </div>

                {instantSearchResults.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#7A6E5D]">
                    No direct matches found.
                  </div>
                ) : (
                  <ul className="max-h-[360px] divide-y divide-[#E5DDD0]/60 overflow-y-auto">
                    {instantSearchResults.map((item: any) => {
                      const itemStock = stockMap[String(item.id)] ?? item.stock ?? item.inventory ?? 0;
                      const slugOrId = String(item.slug || toSlug(item.name) || item.id).trim();
                      return (
                        <li key={item.id}>
                          <Link
                            href={`${base}?page=product&product=${encodeURIComponent(slugOrId)}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center justify-between gap-4 px-4 py-3 transition hover:bg-[#FAF7F2]/50"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="h-12 w-10 shrink-0 overflow-hidden rounded-lg border border-[#E5DDD0] bg-[#FAF7F2]">
                                {item.image && (
                                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[#14110D]">{item.name}</p>
                                <p className="truncate text-[11px] text-[#7A6E5D]">
                                  {item.category || "Collection"} · {Number(itemStock) > 0 ? `${itemStock} in stock` : "Out of stock"}
                                </p>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className="text-sm font-bold text-[#14110D] tabular-nums">
                                {formatMoney(Number(item.price) || 0)}
                              </span>
                              <ArrowUpRight className="h-4 w-4 text-[#8A7F72]" />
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

          {/* Categories Bar */}
          {!hideHeader && (
            <div className="sticky top-[72px] z-30 mb-6 border-b border-[#E5DDD0] bg-[#FAF7F2]/95 backdrop-blur-xl">
              <div className="flex flex-wrap items-center gap-6 py-4">
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => { setCat("all"); setSubCat("all"); }}
                    className={`rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-[0.22em] transition ${
                      cat === "all" ? "bg-[#1A1815] text-white" : "border border-[#E5DDD0] text-[#6A6156] hover:border-[#B8935A] hover:text-[#1A1815]"
                    }`}
                  >
                    all
                  </button>
                  {(showAllCategories ? categories : categories.slice(0, 6)).map((c: any) => {
                    const cSlug = toSlug(c.slug || c.name);
                    return (
                      <button
                        key={c.id || cSlug}
                        type="button"
                        onClick={() => { setCat(cSlug); setSubCat("all"); }}
                        className={`rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-[0.22em] transition ${
                          cat === cSlug ? "bg-[#1A1815] text-white" : "border border-[#E5DDD0] text-[#6A6156] hover:border-[#B8935A] hover:text-[#1A1815]"
                        }`}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                  {categories.length > 6 && (
                    <button
                      type="button"
                      onClick={() => setShowAllCategories((v) => !v)}
                      className="flex items-center gap-1 rounded-full border border-[#E5DDD0] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#8F6E3D] hover:border-[#B8935A]"
                    >
                      {showAllCategories ? "less" : `+${categories.length - 6}`}
                      <ChevronDown className={`h-3 w-3 transition-transform ${showAllCategories ? "rotate-180" : ""}`} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Toolbar (Count + Grid columns) */}
          <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#E5DDD0] pb-3 lg:mb-7">
            <p className="text-xs text-[#7A6E5D] sm:text-sm tabular-nums">
              showing <strong className="text-[#14110D]">{displayedProducts.length}</strong> of <strong className="text-[#14110D]">{products.length}</strong> pieces
            </p>

            <div className="hidden items-center gap-1 lg:flex">
              <button
                type="button"
                onClick={() => setCols(3)}
                aria-label="3 columns"
                className={`rounded-lg p-2 cursor-pointer ${cols === 3 ? "bg-white text-[#14110D] shadow-sm" : "text-[#7A6E5D] hover:text-[#14110D]"}`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setCols(4)}
                aria-label="4 columns"
                className={`rounded-lg p-2 cursor-pointer ${cols === 4 ? "bg-white text-[#14110D] shadow-sm" : "text-[#7A6E5D] hover:text-[#14110D]"}`}
              >
                <Grid3X3 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Main Grid + Filter Sidebar */}
          <div className={hideFilters ? "min-w-0" : "flex flex-col lg:flex-row lg:items-start lg:gap-8"}>
            {!hideFilters && (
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
                onResetAll={() => {
                  filter.resetAllFilters();
                  setQ("");
                }}
              />
            )}

            <div ref={gridRef} className="min-w-0 flex-1">
              {hasAnyActiveFilterOrSearch ? (
                <LuxeFilteredResultsGrid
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
                <div className="flex flex-col items-center justify-center rounded-[24px] border border-[#E2D8C5] bg-white/40 py-24 text-center backdrop-blur-xl">
                  <Filter className="mx-auto h-8 w-8 text-[#8A7F72]" strokeWidth={1.4} />
                  <p className="mt-4 text-base font-medium text-[#14110D]">no pieces match</p>
                  <p className="mt-1 text-sm text-[#7A6E5D]">try clearing the search query or resetting filters.</p>
                </div>
              ) : (
                <div className={`grid grid-cols-2 gap-x-3.5 gap-y-8 sm:gap-x-5 sm:gap-y-10 ${cols === 3 ? "md:grid-cols-3" : "md:grid-cols-3 xl:grid-cols-4"}`}>
                  {displayedProducts.map((p, i) => (
                    <LuxeProductCard
                      key={p.id}
  product={p as any} // <-- Yahan 'as any' add karein
                      base={base}
                      stock={stockMap[String(p.id)] ?? (p as any).stock ?? p.inventory}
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


  export default FashionShopPage;