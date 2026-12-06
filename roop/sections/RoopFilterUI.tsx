// src/templates/beauty/roop/sections/RoopFilterUI.tsx

"use client";

import React, { useMemo, useState } from "react";
import { RotateCcw, ChevronDown, ChevronUp, SlidersHorizontal, X } from "lucide-react";
import { getSwatchHex } from "@/components/variation/beauty-shades";

export interface FilterGroupOption {
  value: string;
  count: number;
  hex?: string;
}

export interface AvailableFilterGroup {
  key: string;
  label: string;
  type: "color" | "size" | "attribute" | "brand";
  options: FilterGroupOption[];
}

export interface RoopFilterUIProps {
  availableFilters?: AvailableFilterGroup[] | Record<string, any> | null;
  colorHexMap?: Record<string, string>;
  priceBounds: { min: number; max: number };
  priceRange: { min: number; max: number };
  selectedVariants: Record<string, string[]>;
  activeFilterCount: number;
  totalProducts: number;
  onToggleVariant: (groupKey: string, optionValue: string) => void;
  onPriceChange: (min: number, max: number) => void;
  onResetAll: () => void;
}

function normalizeAvailableFilters(
  raw: AvailableFilterGroup[] | Record<string, any> | null | undefined
): AvailableFilterGroup[] {
  if (!raw) return [];

  if (Array.isArray(raw)) {
    return raw
      .filter((g) => g && typeof g === "object")
      .map((g, idx) => ({
        key: String(g.key || `group-${idx}`),
        label: String(g.label || g.key || "Filter"),
        type: (g.type as AvailableFilterGroup["type"]) || "attribute",
        options: Array.isArray(g.options)
          ? g.options.map((opt: any) =>
              typeof opt === "string"
                ? { value: opt, count: 0 }
                : {
                    value: String(opt?.value ?? opt?.label ?? ""),
                    count: Number(opt?.count ?? 0),
                    hex: opt?.hex,
                  }
            )
          : [],
      }));
  }

  if (typeof raw === "object") {
    return Object.entries(raw).map(([key, val]) => {
      const list = Array.isArray(val)
        ? val
        : Array.isArray((val as any)?.options)
          ? (val as any).options
          : [];

      const lowerKey = key.toLowerCase();
      const inferredType: AvailableFilterGroup["type"] =
        (val as any)?.type ||
        (lowerKey.includes("color") || lowerKey.includes("shade")
          ? "color"
          : lowerKey.includes("size")
            ? "size"
            : lowerKey.includes("brand")
              ? "brand"
              : "attribute");

      return {
        key,
        label:
          (val as any)?.label ||
          key
            .replace(/[-_]+/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase()),
        type: inferredType,
        options: list.map((opt: any) =>
          typeof opt === "string"
            ? { value: opt, count: 0 }
            : {
                value: String(opt?.value ?? opt?.label ?? ""),
                count: Number(opt?.count ?? 0),
                hex: opt?.hex,
              }
        ),
      };
    });
  }

  return [];
}

export default function RoopFilterUI({
  availableFilters,
  colorHexMap = {},
  priceBounds,
  priceRange,
  selectedVariants,
  activeFilterCount,
  totalProducts,
  onToggleVariant,
  onPriceChange,
  onResetAll,
}: RoopFilterUIProps) {
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [mobileOpen, setMobileOpen] = useState(false);

  const safeFilters = useMemo(
    () => normalizeAvailableFilters(availableFilters),
    [availableFilters]
  );

  const toggleGroupCollapse = (key: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activeChips = useMemo(() => {
    const chips: Array<{ groupKey: string; label: string; value: string }> = [];
    Object.entries(selectedVariants || {}).forEach(([gk, vals]) => {
      if (!Array.isArray(vals)) return;
      const groupObj = safeFilters.find(
        (g) => g.key.toLowerCase() === gk.toLowerCase()
      );
      vals.forEach((v) => {
        chips.push({
          groupKey: groupObj?.key || gk,
          label: groupObj?.label || gk,
          value: v,
        });
      });
    });
    return chips;
  }, [selectedVariants, safeFilters]);

  const isPriceFiltered =
    priceBounds.max > priceBounds.min &&
    (priceRange.min > priceBounds.min || priceRange.max < priceBounds.max);

  const filterContent = (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-rose-200/70 pb-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8A6D75]">
            REFINE SELECTION
          </p>
          <p className="mt-0.5 text-xs font-semibold text-[#1E191B] tabular-nums">
            {totalProducts} {totalProducts === 1 ? "item" : "items"} available
          </p>
        </div>

        {(activeFilterCount > 0 || isPriceFiltered) && (
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-rose-200 bg-[#FBF2F3] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#1E191B] transition hover:border-[#1E191B]"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Active Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {activeChips.map((chip) => (
            <button
              key={`${chip.groupKey}::${chip.value}`}
              type="button"
              onClick={() => onToggleVariant(chip.groupKey, chip.value)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-sm bg-[#1E191B] px-2.5 py-1 text-[10px] font-semibold text-white transition hover:bg-rose-900"
            >
              <span>
                {chip.label}: {chip.value}
              </span>
              <X className="h-3 w-3" />
            </button>
          ))}
        </div>
      )}

      {/* Price Range */}
      {priceBounds.max > priceBounds.min && (
        <div className="border-b border-rose-100 pb-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1E191B]">
            Price Range
          </p>
          <div className="mt-3 flex items-center justify-between text-xs font-semibold text-[#3B3034] tabular-nums">
            <span>₹{priceRange.min.toLocaleString("en-IN")}</span>
            <span>₹{priceRange.max.toLocaleString("en-IN")}</span>
          </div>
          <input
            type="range"
            min={priceBounds.min}
            max={priceBounds.max}
            value={priceRange.max}
            onChange={(e) =>
              onPriceChange(priceRange.min, Number(e.target.value))
            }
            className="mt-2 h-1.5 w-full cursor-pointer accent-[#1E191B]"
          />
        </div>
      )}

      {/* Filter Groups */}
      <div className="divide-y divide-rose-100">
        {safeFilters.map((group) => {
          const isCollapsed = Boolean(collapsedGroups[group.key]);
          const selectedForGroup = selectedVariants?.[group.key] || [];
          const options = Array.isArray(group.options) ? group.options : [];

          return (
            <div key={group.key} className="py-3.5 first:pt-0 last:pb-0">
              <button
                type="button"
                onClick={() => toggleGroupCollapse(group.key)}
                className="flex w-full cursor-pointer items-center justify-between text-left"
              >
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1E191B]">
                  {group.label}
                </span>
                {isCollapsed ? (
                  <ChevronDown className="h-3.5 w-3.5 text-[#6B5B60]" />
                ) : (
                  <ChevronUp className="h-3.5 w-3.5 text-[#6B5B60]" />
                )}
              </button>

              {!isCollapsed && (
                <div className="mt-2.5">
                  {group.type === "color" ? (
                    <div className="flex flex-wrap gap-2">
                      {options.map((opt) => {
                        const isSelected = selectedForGroup.some(
                          (v) => v.toLowerCase() === opt.value.toLowerCase()
                        );
                        const hex =
                          colorHexMap?.[opt.value.toLowerCase()] ||
                          opt.hex ||
                          getSwatchHex(opt.value);

                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              onToggleVariant(group.key, opt.value)
                            }
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                              isSelected
                                ? "border-[#1E191B] bg-[#1E191B] text-white"
                                : "border-rose-200 bg-[#FBF2F3] text-[#1E191B] hover:border-[#1E191B]"
                            }`}
                          >
                            <span
                              className="h-3 w-3 shrink-0 rounded-full border border-black/20"
                              style={{ backgroundColor: hex }}
                            />
                            <span className="capitalize">{opt.value}</span>
                            {opt.count > 0 && (
                              <span className="text-[9.5px] opacity-70 tabular-nums">
                                ({opt.count})
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {options.map((opt) => {
                        const isSelected = selectedForGroup.some(
                          (v) => v.toLowerCase() === opt.value.toLowerCase()
                        );
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              onToggleVariant(group.key, opt.value)
                            }
                            className={`cursor-pointer rounded-sm border px-2.5 py-1 text-[11px] font-medium transition tabular-nums ${
                              isSelected
                                ? "border-[#1E191B] bg-[#1E191B] text-white"
                                : "border-rose-200 bg-white text-[#3B3034] hover:border-[#1E191B]"
                            }`}
                          >
                            {opt.value}
                            {opt.count > 0 && (
                              <span className="ml-1 text-[9.5px] opacity-65">
                                ({opt.count})
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle */}
      <div className="mb-4 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex w-full cursor-pointer items-center justify-between rounded-sm border border-rose-200 bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#1E191B]"
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters</span>
          </span>
          <span className="rounded-sm bg-[#FBF2F3] px-2 py-0.5 text-[10px] tabular-nums">
            {activeFilterCount} active
          </span>
        </button>

        {mobileOpen && (
          <div className="mt-2 rounded-sm border border-rose-200 bg-white p-4">
            {filterContent}
          </div>
        )}
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden rounded-sm border border-rose-200/70 bg-white p-4 lg:block">
        {filterContent}
      </div>
    </>
  );
}

export { RoopFilterUI };