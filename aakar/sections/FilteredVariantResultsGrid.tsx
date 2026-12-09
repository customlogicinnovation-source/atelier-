// src/templates/fashion/aakar/sections/FilteredVariantResultsGrid.tsx

"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { getSwatchHex } from "@/components/variation/beauty-shades";
import type { UIProduct } from "@/lib/store-data";

export interface FilteredVariantResultsGridProps {
  base: string;
  products: UIProduct[];
  selectedVariants: Record<string, string[]>;
  searchQuery?: string;
  colorHexMap?: Record<string, string>;
  subcategoryName?: string;
  priceRange?: { min: number; max: number };
  hasCustomPrice?: boolean;
  stockMap?: Record<string, number>;
  onResetFilters: () => void;
}

const AAKAR_ACCENTS = [
  {
    band: "#F39C00",
    medallionBg: "#FDE2C8",
    medallionText: "#0B3253",
    pillBg: "#FFF4E5",
    pillText: "#0D2842",
  },
  {
    band: "#009EB0",
    medallionBg: "#FDD7CC",
    medallionText: "#0B3253",
    pillBg: "#E6F7F9",
    pillText: "#0D2842",
  },
  {
    band: "#F28B9C",
    medallionBg: "#FDE2C8",
    medallionText: "#0B3253",
    pillBg: "#FFEBF0",
    pillText: "#0D2842",
  },
  {
    band: "#C87D4B",
    medallionBg: "#F6E7D8",
    medallionText: "#141210",
    pillBg: "#FAF0E6",
    pillText: "#141210",
  },
];

interface CardEntry {
  cardKey: string;
  product: any;
  finalImage: string;
  finalPrice: number;
  finalCompareAt: number | null;
  stockCount: number | null;
  colorList: Array<{ label: string; hex?: string; image?: string }>;
  sizeList: string[];
  matchedTags: string[];
  variantQueryParams: Record<string, string>;
}

interface ComboNormalized {
  v: any;
  idx: number;
  entries: Array<{ key: string; val: string }>;
  price: number;
  compareAt: number | null;
  stock: number | null;
  image: string;
  colorVal: string;
  sizeVals: string[];
}

function slugifyVal(val: string): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function parsePrice(val: unknown): number | null {
  if (val === undefined || val === null || val === "") return null;
  if (typeof val === "number") return Number.isFinite(val) ? val : null;
  const cleaned = String(val).replace(/[^0-9.-]+/g, "");
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function parseStock(val: unknown): number | null {
  if (val === undefined || val === null || val === "") return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

function getVariantImage(v: any, fallbackImg = ""): string {
  return (
    (Array.isArray(v?.images) && v.images[0]
      ? typeof v.images[0] === "string"
        ? v.images[0]
        : v.images[0]?.url
      : null) ||
    (typeof v?.image === "string" ? v.image : v?.image?.url) ||
    fallbackImg
  );
}

function isColorKey(key: string): boolean {
  return /color|colour|shade|shades|tone|tint|hue|swatch/i.test(key);
}

function isSizeOrSpecKey(key: string): boolean {
  return /size|sizes|measurement|weight|volume|dimension|fit|storage|ram/i.test(
    key
  );
}

function isPairFilterKey(key: string): boolean {
  return /^(color|colour|shade|shades|size|sizes|storage|ram|memory|pack|weight|volume)$/i.test(
    key.trim()
  );
}

function getOptionsEntries(v: any): Array<{ key: string; val: string }> {
  const optsObj =
    v?.options && typeof v.options === "object" && !Array.isArray(v.options)
      ? v.options
      : v?.attributes && typeof v.attributes === "object"
        ? v.attributes
        : null;
  if (!optsObj) return [];

  return Object.entries(optsObj)
    .map(([k, val]) => ({
      key: String(k).trim(),
      val: String(val ?? "").trim(),
    }))
    .filter((e) => e.key.length > 0 && e.val.length > 0);
}

function collectNonComboMatchedTags(
  product: any,
  selectedVariants: Record<string, string[]>,
  searchQuery: string
): Array<{ tag: string; queryKey: string; queryVal: string }> {
  const result: Array<{ tag: string; queryKey: string; queryVal: string }> = [];
  const qLower = String(searchQuery || "").trim().toLowerCase();

  const pushMatch = (key: string, val: string) => {
    const cleanKey = key.trim();
    const cleanVal = val.trim();
    if (!cleanKey || !cleanVal) return;
    const tag = `${cleanKey}: ${cleanVal}`;
    if (!result.some((r) => r.tag.toLowerCase() === tag.toLowerCase())) {
      result.push({
        tag,
        queryKey: cleanKey.toLowerCase(),
        queryVal: cleanVal,
      });
    }
  };

  for (const [filterKey, allowedVals] of Object.entries(
    selectedVariants || {}
  )) {
    if (!Array.isArray(allowedVals) || allowedVals.length === 0) continue;
    if (isPairFilterKey(filterKey)) continue;

    if (/^brands?$/i.test(filterKey.trim()) && product?.brand) {
      const bStr = String(product.brand).trim();
      if (
        allowedVals.some(
          (av) => String(av).toLowerCase().trim() === bStr.toLowerCase()
        )
      ) {
        pushMatch("Brand", bStr);
      }
    }

    const attrSections = Array.isArray(product?.attributeSections)
      ? product.attributeSections
      : Array.isArray(product?.attribute_sections)
        ? product.attribute_sections
        : [];

    for (const sec of attrSections) {
      const secTitle = String(
        sec?.heading || sec?.title || sec?.name || ""
      ).trim();
      const rowsArr = Array.isArray(sec?.rows)
        ? sec.rows
        : Array.isArray(sec?.items)
          ? sec.items
          : [];
      for (const r of rowsArr) {
        const label = String(r?.label || r?.key || secTitle || "").trim();
        const val = String(r?.value ?? "").trim();
        if (!label || !val) continue;
        if (
          label.toLowerCase() === filterKey.toLowerCase().trim() &&
          allowedVals.some(
            (av) => String(av).toLowerCase().trim() === val.toLowerCase()
          )
        ) {
          pushMatch(label, val);
        }
      }
    }
  }

  if (qLower.length > 0) {
    if (
      product?.brand &&
      String(product.brand).toLowerCase().includes(qLower)
    ) {
      pushMatch("Brand", String(product.brand).trim());
    }
    const attrSections = Array.isArray(product?.attributeSections)
      ? product.attributeSections
      : Array.isArray(product?.attribute_sections)
        ? product.attribute_sections
        : [];
    for (const sec of attrSections) {
      const secTitle = String(
        sec?.heading || sec?.title || sec?.name || ""
      ).trim();
      const rowsArr = Array.isArray(sec?.rows)
        ? sec.rows
        : Array.isArray(sec?.items)
          ? sec.items
          : [];
      for (const r of rowsArr) {
        const label = String(r?.label || r?.key || secTitle || "").trim();
        const val = String(r?.value ?? "").trim();
        if (
          val &&
          (val.toLowerCase().includes(qLower) ||
            label.toLowerCase().includes(qLower))
        ) {
          pushMatch(label || "Attribute", val);
        }
      }
    }
  }

  return result;
}

function resolveProductStock(
  product: any,
  stockMap?: Record<string, number>
): number | null {
  const pid = String(product?.id ?? "").trim();
  if (pid && stockMap && stockMap[pid] !== undefined) {
    return parseStock(stockMap[pid]);
  }
  const direct =
    parseStock(product?.stock) ?? parseStock(product?.inventory) ?? null;
  return direct;
}

function mergeCombosIntoCards(
  product: any,
  combos: ComboNormalized[],
  selectedVariants: Record<string, string[]>,
  searchQuery: string,
  highlightPriceInRange: boolean,
  stockMap?: Record<string, number>
): CardEntry[] {
  const productBasePrice = parsePrice(product?.price) ?? 0;
  const productCompareAt = parsePrice(product?.compareAtPrice) ?? null;
  const productStock = resolveProductStock(product, stockMap);
  const qLower = String(searchQuery || "").trim().toLowerCase();
  const extraMatches = collectNonComboMatchedTags(
    product,
    selectedVariants,
    searchQuery
  );

  const groupedMap = new Map<
    string,
    {
      groupKey: string;
      finalPrice: number;
      finalCompareAt: number | null;
      stockCount: number | null;
      finalImage: string;
      colorList: Array<{ label: string; hex?: string; image?: string }>;
      sizeList: string[];
      matchedTags: string[];
      variantQueryParams: Record<string, string>;
    }
  >();

  for (const item of combos) {
    const finalPrice =
      item.price !== null && item.price > 0 ? item.price : productBasePrice;
    const rawCompare = item.compareAt ?? productCompareAt;
    const finalCompareAt =
      rawCompare && rawCompare > finalPrice ? rawCompare : null;

    const colorNorm = item.colorVal ? item.colorVal.toLowerCase() : "_default_";
    const groupKey = `${colorNorm}::${finalPrice}`;

    let existing = groupedMap.get(groupKey);
    if (!existing) {
      existing = {
        groupKey,
        finalPrice,
        finalCompareAt,
        stockCount: item.stock ?? productStock,
        finalImage: item.image || product?.image || "",
        colorList: [],
        sizeList: [],
        matchedTags: [],
        variantQueryParams: {},
      };
      groupedMap.set(groupKey, existing);
    } else {
      if (!existing.finalImage && item.image) {
        existing.finalImage = item.image;
      }
      if (!existing.finalCompareAt && finalCompareAt) {
        existing.finalCompareAt = finalCompareAt;
      }
      if (item.stock !== null) {
        existing.stockCount =
          existing.stockCount !== null
            ? existing.stockCount + item.stock
            : item.stock;
      }
    }

    for (const extra of extraMatches) {
      if (!existing.matchedTags.includes(extra.tag)) {
        existing.matchedTags.push(extra.tag);
      }
      if (!existing.variantQueryParams[extra.queryKey]) {
        existing.variantQueryParams[extra.queryKey] = extra.queryVal;
      }
    }

    for (const { key, val } of item.entries) {
      if (isColorKey(key)) {
        if (
          !existing.colorList.some(
            (c) => c.label.toLowerCase() === val.toLowerCase()
          )
        ) {
          existing.colorList.push({
            label: val,
            hex: item.v?.hex,
            image: item.image || undefined,
          });
        }
        if (!existing.variantQueryParams["color"]) {
          existing.variantQueryParams["color"] = val;
        }
      } else if (isSizeOrSpecKey(key)) {
        if (
          !existing.sizeList.some((s) => s.toLowerCase() === val.toLowerCase())
        ) {
          existing.sizeList.push(val);
        }
      }

      const isSelectedVal = (selectedVariants?.[key] || []).some(
        (sv) => sv.toLowerCase() === val.toLowerCase()
      );
      const matchesSearch =
        qLower.length > 0 &&
        (val.toLowerCase().includes(qLower) ||
          key.toLowerCase().includes(qLower));

      if (isSelectedVal || matchesSearch || highlightPriceInRange) {
        if (isColorKey(key)) {
          const tag = `${key}: ${val}`;
          if (!existing.matchedTags.includes(tag)) {
            existing.matchedTags.push(tag);
          }
        } else if (isSizeOrSpecKey(key)) {
          const keyLower = key.toLowerCase();
          const existingBadgePrefix = `${key}: `;
          const prevBadge = existing.matchedTags.find((t) =>
            t.toLowerCase().startsWith(existingBadgePrefix.toLowerCase())
          );

          if (prevBadge) {
            const existingVals = prevBadge
              .slice(existingBadgePrefix.length)
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);
            if (
              !existingVals.some((ev) => ev.toLowerCase() === val.toLowerCase())
            ) {
              existingVals.push(val);
              const updatedTag = `${key}: ${existingVals.join(", ")}`;
              existing.matchedTags = existing.matchedTags.map((t) =>
                t === prevBadge ? updatedTag : t
              );
            }
          } else {
            existing.matchedTags.push(`${key}: ${val}`);
          }

          if (!existing.variantQueryParams[keyLower]) {
            existing.variantQueryParams[keyLower] = val;
          }
        } else {
          const tag = `${key}: ${val}`;
          if (!existing.matchedTags.includes(tag)) {
            existing.matchedTags.push(tag);
          }
          if (!existing.variantQueryParams[key.toLowerCase()]) {
            existing.variantQueryParams[key.toLowerCase()] = val;
          }
        }
      }
    }
  }

  return Array.from(groupedMap.values()).map((g) => ({
    cardKey: `${product.id || product.slug || product.name}__${slugifyVal(g.groupKey)}`,
    product,
    finalImage: g.finalImage,
    finalPrice: g.finalPrice,
    finalCompareAt: g.finalCompareAt,
    stockCount: g.stockCount,
    colorList: g.colorList,
    sizeList: g.sizeList,
    matchedTags: g.matchedTags,
    variantQueryParams: g.variantQueryParams,
  }));
}

function buildCardEntries(
  product: any,
  selectedVariants: Record<string, string[]>,
  searchQuery: string,
  priceRange?: { min: number; max: number },
  hasCustomPrice = false,
  stockMap?: Record<string, number>
): CardEntry[] {
  const rawVariants = Array.isArray(product?.variants)
    ? product.variants
    : Array.isArray(product?.variantCombinations)
      ? product.variantCombinations
      : [];

  const productBasePrice = parsePrice(product?.price) ?? 0;
  const productStock = resolveProductStock(product, stockMap);
  const qLower = String(searchQuery || "").trim().toLowerCase();

  const validCombos: ComboNormalized[] = rawVariants
    .filter((v: any) => v && v?.name !== "__SIZE_GUIDE__")
    .map((v: any, idx: number): ComboNormalized => {
      const entries = getOptionsEntries(v);
      const colorEntry = entries.find((e) => isColorKey(e.key));
      const sizeVals = entries
        .filter((e) => isSizeOrSpecKey(e.key))
        .map((e) => e.val);

      return {
        v,
        idx,
        entries,
        price: parsePrice(v?.price) ?? productBasePrice,
        compareAt: parsePrice(v?.compareAtPrice) ?? null,
        stock: parseStock(v?.stock ?? v?.inventory ?? v?.qty),
        image: getVariantImage(v, ""),
        colorVal: colorEntry?.val || "",
        sizeVals,
      };
    })
    .filter((item: ComboNormalized) => item.entries.length > 0);

  const activeFilterEntries = Object.entries(selectedVariants || {}).filter(
    ([, vals]) => Array.isArray(vals) && vals.length > 0
  );
  const activePairEntries = activeFilterEntries.filter(([k]) =>
    isPairFilterKey(k)
  );

  const matchingCombos = validCombos.filter(({ entries, price }) => {
    const matchesPairFilters = activePairEntries.every(
      ([filterKey, allowedVals]) => {
        const entry = entries.find(
          (e) => e.key.toLowerCase() === filterKey.toLowerCase()
        );
        if (!entry) return false;
        const allowedLower = allowedVals.map((a) =>
          String(a).toLowerCase().trim()
        );
        return allowedLower.includes(entry.val.toLowerCase());
      }
    );
    if (!matchesPairFilters) return false;

    if (hasCustomPrice && priceRange) {
      if (price < priceRange.min || price > priceRange.max) return false;
    }

    return true;
  });

  if (hasCustomPrice && matchingCombos.length > 0) {
    return mergeCombosIntoCards(
      product,
      matchingCombos,
      selectedVariants,
      searchQuery,
      true,
      stockMap
    );
  }

  if (activePairEntries.length > 0 && matchingCombos.length > 0) {
    return mergeCombosIntoCards(
      product,
      matchingCombos,
      selectedVariants,
      searchQuery,
      false,
      stockMap
    );
  }

  if (qLower.length > 0 && validCombos.length > 0) {
    const searchMatchedCombos = validCombos.filter(({ entries }) =>
      entries.some(
        (e) =>
          e.val.toLowerCase().includes(qLower) ||
          e.key.toLowerCase().includes(qLower)
      )
    );
    if (searchMatchedCombos.length > 0) {
      return mergeCombosIntoCards(
        product,
        searchMatchedCombos,
        selectedVariants,
        searchQuery,
        false,
        stockMap
      );
    }
  }

  const colorList: Array<{ label: string; hex?: string; image?: string }> = [];
  const sizeList: string[] = [];
  const variantQueryParams: Record<string, string> = {};

  for (const { v, entries, image } of validCombos) {
    for (const { key, val } of entries) {
      if (isColorKey(key)) {
        if (
          !colorList.some((c) => c.label.toLowerCase() === val.toLowerCase())
        ) {
          colorList.push({
            label: val,
            hex: v?.hex,
            image: image || undefined,
          });
        }
      } else if (isSizeOrSpecKey(key)) {
        if (!sizeList.some((s) => s.toLowerCase() === val.toLowerCase())) {
          sizeList.push(val);
        }
      }
    }
  }

  const matchedTags: string[] = [];
  const extraMatches = collectNonComboMatchedTags(
    product,
    selectedVariants,
    searchQuery
  );
  for (const extra of extraMatches) {
    if (!matchedTags.includes(extra.tag)) matchedTags.push(extra.tag);
    if (!variantQueryParams[extra.queryKey]) {
      variantQueryParams[extra.queryKey] = extra.queryVal;
    }
  }

  for (const [filterKey, allowedVals] of activeFilterEntries) {
    if (!Array.isArray(allowedVals) || allowedVals.length === 0) continue;
    const tag = `${filterKey}: ${allowedVals.join(", ")}`;
    if (!matchedTags.includes(tag)) matchedTags.push(tag);
    if (!variantQueryParams[filterKey.toLowerCase()]) {
      variantQueryParams[filterKey.toLowerCase()] = String(allowedVals[0]);
    }
  }

  const rawCompare = parsePrice(product?.compareAtPrice) ?? null;
  const finalCompareAt =
    rawCompare && rawCompare > productBasePrice ? rawCompare : null;

  return [
    {
      cardKey: String(product.id || product.slug || product.name),
      product,
      finalImage: product?.image || "",
      finalPrice: productBasePrice,
      finalCompareAt,
      stockCount: productStock,
      colorList,
      sizeList,
      matchedTags,
      variantQueryParams,
    },
  ];
}

function buildProductDetailHref(
  base: string,
  product: any,
  variantParams: Record<string, string>
): string {
  const prodIdentifier = String(
    product?.slug || product?.id || slugifyVal(product?.name || "")
  ).trim();

  const cleanBase = String(base || "").replace(/\/+$/, "");
  const pathname =
    typeof window !== "undefined" && window.location.pathname
      ? window.location.pathname
      : cleanBase || "/";

  const params = new URLSearchParams(
    typeof window !== "undefined" ? window.location.search : ""
  );
  params.set("page", "product");
  params.set("product", prodIdentifier);
  params.delete("subcategory");
  params.delete("category");

  Object.entries(variantParams).forEach(([k, val]) => {
    if (val) params.set(k, val);
  });

  return `${pathname}?${params.toString()}`;
}

export default function FilteredVariantResultsGrid({
  base,
  products,
  selectedVariants,
  searchQuery = "",
  colorHexMap = {},
  subcategoryName,
  priceRange,
  hasCustomPrice = false,
  stockMap,
  onResetFilters,
}: FilteredVariantResultsGridProps) {
  const router = useRouter();

  if (!products || products.length === 0) {
    return (
      <div className="flex animate-[aakarCardUp_360ms_cubic-bezier(0.22,1,0.36,1)_both] flex-col items-center justify-center rounded-[24px] border border-stone-200/80 bg-white py-16 text-center shadow-2xs">
        <p className="font-display text-base font-bold text-[#0D2842]">
          No pieces match your search or filter
          {subcategoryName ? ` in ${subcategoryName}` : ""}
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 cursor-pointer rounded-full bg-[#0B3253] px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-[#C87D4B]"
        >
          Reset Filters
        </button>
      </div>
    );
  }

  const cardEntries = products.flatMap((product: any) =>
    buildCardEntries(
      product,
      selectedVariants,
      searchQuery,
      priceRange,
      hasCustomPrice,
      stockMap
    )
  );

  if (cardEntries.length === 0) {
    return (
      <div className="flex animate-[aakarCardUp_360ms_cubic-bezier(0.22,1,0.36,1)_both] flex-col items-center justify-center rounded-[24px] border border-stone-200/80 bg-white py-16 text-center shadow-2xs">
        <p className="font-display text-base font-bold text-[#0D2842]">
          No variants match your selected filters
          {subcategoryName ? ` in ${subcategoryName}` : ""}
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 cursor-pointer rounded-full bg-[#0B3253] px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-[#C87D4B]"
        >
          Reset Filters
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
      {cardEntries.map((entry, idx) => {
        const {
          cardKey,
          product,
          finalImage,
          finalPrice,
          finalCompareAt,
          stockCount,
          colorList,
          sizeList,
          matchedTags,
          variantQueryParams,
        } = entry;

        const accent = AAKAR_ACCENTS[idx % AAKAR_ACCENTS.length];
        const href = buildProductDetailHref(base, product, variantQueryParams);
        const discountPct =
          finalCompareAt && finalCompareAt > finalPrice
            ? Math.round(
                ((finalCompareAt - finalPrice) / finalCompareAt) * 100
              )
            : 0;

        const isSoldOut = stockCount !== null && stockCount <= 0;
        const isLowStock =
          stockCount !== null && stockCount > 0 && stockCount <= 3;

        return (
          <button
            key={cardKey}
            type="button"
            style={{
              animation: `aakarCardUp 440ms cubic-bezier(0.22,1,0.36,1) ${Math.min(
                idx * 45,
                380
              )}ms both`,
            }}
            onClick={() => router.push(href)}
            className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] border border-stone-200/80 bg-white p-3.5 text-left shadow-[0_14px_34px_-18px_rgba(20,18,16,0.22)] transition-all duration-500 ease-out hover:-translate-y-1.5 hover:border-stone-300 hover:shadow-[0_24px_50px_-20px_rgba(20,18,16,0.28)]"
          >
            {/* Aakar Angled Top Accent Ribbon */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-90 transition-transform duration-500 group-hover:scale-[1.02]"
              style={{
                backgroundColor: accent.band,
                clipPath: "polygon(0 0, 100% 0, 100% 55%, 0 100%)",
              }}
            />

            <div className="relative z-10">
              <div className="relative mb-3 aspect-[4/5] w-full overflow-hidden rounded-2xl border-2 border-white bg-[#FAF7F2] shadow-xs">
                {finalImage && (
                  <img
                    src={finalImage}
                    alt={product.name}
                    className={`h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105 ${
                      isSoldOut ? "opacity-60 grayscale-[35%]" : ""
                    }`}
                  />
                )}

                {discountPct > 0 && !isSoldOut && (
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-amber-900 shadow-2xs">
                    −{discountPct}% OFF
                  </span>
                )}

                {isSoldOut && (
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-[#0D2842] px-2.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-white shadow-2xs">
                    Sold Out
                  </span>
                )}

                {isLowStock && (
                  <span className="absolute right-2.5 top-2.5 rounded-full bg-rose-100 px-2.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-rose-800 shadow-2xs">
                    {stockCount} left
                  </span>
                )}
              </div>

              {(product.brand || product.subcategory) && (
                <p className="truncate text-[10px] font-bold uppercase tracking-[0.16em] text-[#C87D4B]">
                  {product.brand || product.subcategory}
                </p>
              )}

              <p className="mt-0.5 font-display text-sm font-black italic uppercase tracking-tight text-[#0D2842] transition-colors group-hover:text-[#C87D4B]">
                {product.name}
              </p>

              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  <span className="font-display text-xs font-black text-[#0D2842] sm:text-sm">
                    ₹{finalPrice.toLocaleString("en-IN")}
                  </span>
                  {finalCompareAt && (
                    <span className="text-[11px] font-semibold text-stone-400 line-through">
                      ₹{finalCompareAt.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
                {stockCount !== null && !isSoldOut && (
                  <span className="rounded-full bg-[#FAF7F2] px-2 py-0.5 text-[9.5px] font-bold text-stone-600 tabular-nums">
                    Stock: {stockCount}
                  </span>
                )}
              </div>

              {matchedTags.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {matchedTags.map((tag) => (
                    <span
                      key={tag}
                      style={{
                        backgroundColor: accent.medallionBg,
                        color: accent.medallionText,
                      }}
                      className="rounded-full px-2.5 py-0.5 text-[9.5px] font-extrabold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {colorList.length > 0 && (
                <div className="mt-2.5 border-t border-stone-100 pt-2">
                  <p className="mb-1.5 text-[9.5px] font-bold uppercase tracking-wider text-stone-400">
                    Colors / Shades
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {colorList.map((c) => {
                      const swatchBg =
                        colorHexMap?.[c.label.toLowerCase()] ||
                        c.hex ||
                        getSwatchHex(c.label);
                      return (
                        <span
                          key={c.label}
                          className="inline-flex items-center gap-1.5 rounded-full border border-stone-200/90 bg-[#FAF7F2] px-2 py-0.5 text-[10px] font-semibold text-[#0D2842]"
                        >
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20"
                            style={{ backgroundColor: swatchBg }}
                          />
                          <span className="capitalize">{c.label}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {sizeList.length > 0 && (
                <div className="mt-2 border-t border-stone-100 pt-2">
                  <p className="mb-1.5 text-[9.5px] font-bold uppercase tracking-wider text-stone-400">
                    Sizes / Variants
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {sizeList.map((sz) => {
                      const isSizeSelected = (
                        selectedVariants?.["Size"] ||
                        selectedVariants?.["size"] ||
                        []
                      ).some(
                        (s) => s.toLowerCase() === sz.toLowerCase()
                      );

                      return (
                        <span
                          key={sz}
                          className={`rounded-full border px-2 py-0.5 text-[9.5px] font-bold tabular-nums ${
                            isSizeSelected
                              ? "border-[#0D2842] bg-[#0D2842] text-white"
                              : "border-stone-200 bg-[#FAF7F2] text-stone-700"
                          }`}
                        >
                          {sz}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}