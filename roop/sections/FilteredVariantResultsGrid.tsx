// src/templates/beauty/roop/sections/FilteredVariantResultsGrid.tsx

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
  return /size|sizes|measurement|weight|volume|dimension|fit|storage|ram|pack|ml|g/i.test(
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
  return parseStock(product?.stock) ?? parseStock(product?.inventory) ?? null;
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
      <div className="flex flex-col items-center justify-center rounded-sm border border-rose-200/70 bg-[#FBF2F3] py-16 text-center">
        <p className="font-display text-base font-medium text-[#1E191B]">
          No beauty products match your search or filter
          {subcategoryName ? ` in ${subcategoryName}` : ""}
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 cursor-pointer rounded-sm bg-[#1E191B] px-5 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-rose-900"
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
      <div className="flex flex-col items-center justify-center rounded-sm border border-rose-200/70 bg-[#FBF2F3] py-16 text-center">
        <p className="font-display text-base font-medium text-[#1E191B]">
          No shades or variants match your selected filters
          {subcategoryName ? ` in ${subcategoryName}` : ""}
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 cursor-pointer rounded-sm bg-[#1E191B] px-5 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-rose-900"
        >
          Reset Filters
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
      {cardEntries.map((entry) => {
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

        const href = buildProductDetailHref(base, product, variantQueryParams);
        const discountPct =
          finalCompareAt && finalCompareAt > finalPrice
            ? Math.round(
                ((finalCompareAt - finalPrice) / finalCompareAt) * 100
              )
            : 0;
        const isSoldOut = stockCount !== null && stockCount <= 0;

        return (
          <button
            key={cardKey}
            type="button"
            onClick={() => router.push(href)}
            className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-sm border border-rose-100 bg-white p-3 text-left transition hover:border-rose-300"
          >
            <div>
              <div className="relative mb-3 aspect-square w-full overflow-hidden rounded-sm bg-[#F8EAEC]">
                {finalImage && (
                  <img
                    src={finalImage}
                    alt={product.name}
                    className={`h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105 ${
                      isSoldOut ? "opacity-60 grayscale-[35%]" : ""
                    }`}
                  />
                )}
                {discountPct > 0 && !isSoldOut && (
                  <span className="absolute left-2 top-2 rounded-xs bg-[#1E191B] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-white">
                    −{discountPct}%
                  </span>
                )}
                {isSoldOut && (
                  <span className="absolute right-2 top-2 rounded-xs bg-rose-900 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-white">
                    Sold Out
                  </span>
                )}
              </div>

              {(product.brand || product.subcategory) && (
                <p className="truncate text-[10px] font-bold uppercase tracking-[0.16em] text-[#8A6D75]">
                  {product.brand || product.subcategory}
                </p>
              )}

              <p className="mt-0.5 break-words font-display text-sm font-semibold text-[#1E191B] transition-colors group-hover:text-rose-900">
                {product.name}
              </p>

              <div className="mt-1.5 flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  <span className="text-xs font-bold text-[#1E191B] sm:text-sm">
                    ₹{finalPrice.toLocaleString("en-IN")}
                  </span>
                  {finalCompareAt && (
                    <span className="text-[11px] text-[#8D7A80] line-through">
                      ₹{finalCompareAt.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
                {stockCount !== null && !isSoldOut && (
                  <span className="text-[10px] font-semibold text-[#6B5B60] tabular-nums">
                    {stockCount} in stock
                  </span>
                )}
              </div>

              {matchedTags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {matchedTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-xs bg-[#1E191B] px-2 py-0.5 text-[9.5px] font-semibold text-white"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {colorList.length > 0 && (
                <div className="mt-2.5 border-t border-rose-100 pt-2">
                  <p className="mb-1 text-[9.5px] font-bold uppercase tracking-wider text-[#8A6D75]">
                    Shades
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
                          className="inline-flex items-center gap-1 rounded-full border border-rose-200/80 bg-[#FBF2F3] px-2 py-0.5 text-[10px] font-medium text-[#1E191B]"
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
                <div className="mt-2 border-t border-rose-100 pt-2">
                  <p className="mb-1 text-[9.5px] font-bold uppercase tracking-wider text-[#8A6D75]">
                    Sizes / Finish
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
                          className={`rounded-xs border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                            isSizeSelected
                              ? "border-[#1E191B] bg-[#1E191B] text-white"
                              : "border-rose-200/80 bg-[#FBF2F3] text-[#3B3034]"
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