"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
  X,
  Check,
  Sparkles,
} from "lucide-react";
import {
  getSwatchHex,
  isColorOption,
  isMeasurementOption,
  SIZE_LABELS,
  sortVariantValues,
} from "@/components/variation/beauty-shades";

export interface LuxeFilterUIProps {
  availableFilters: Record<string, string[]>;
  colorHexMap?: Record<string, string>;
  priceBounds: { min: number; max: number };
  priceRange: { min: number; max: number };
  selectedVariants: Record<string, string[]>;
  activeFilterCount: number;
  totalProducts: number;
  onToggleVariant: (groupKey: string, value: string) => void;
  onPriceChange: (min: number, max: number) => void;
  onResetAll: () => void;
}

export default function LuxeFilterUI({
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
}: LuxeFilterUIProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    price: true,
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [localMin, setLocalMin] = useState<string>(String(priceRange.min));
  const [localMax, setLocalMax] = useState<string>(String(priceRange.max));

  useEffect(() => {
    setLocalMin(String(priceRange.min));
    setLocalMax(String(priceRange.max));
  }, [priceRange.min, priceRange.max]);

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !(prev[key] ?? true),
    }));
  };

  const hasValidPriceRange = priceBounds.max > priceBounds.min;
  const isPriceModified =
    hasValidPriceRange &&
    (priceRange.min > priceBounds.min || priceRange.max < priceBounds.max);

  const applyPrice = () => {
    const rawMin = localMin.trim() === "" ? priceBounds.min : Number(localMin);
    const rawMax = localMax.trim() === "" ? priceBounds.max : Number(localMax);

    const validMin = Number.isFinite(rawMin)
      ? Math.max(priceBounds.min, rawMin)
      : priceBounds.min;
    const validMax = Number.isFinite(rawMax)
      ? Math.min(priceBounds.max, rawMax)
      : priceBounds.max;

    const safeMin = Math.min(validMin, validMax);
    const safeMax = Math.max(validMin, validMax);

    setLocalMin(String(safeMin));
    setLocalMax(String(safeMax));
    onPriceChange(safeMin, safeMax);
  };

  const trackPercentages = useMemo(() => {
    if (!hasValidPriceRange) return { left: 0, right: 0 };
    const span = priceBounds.max - priceBounds.min;
    const minNum = Math.max(
      priceBounds.min,
      Math.min(Number(localMin) || priceBounds.min, priceBounds.max)
    );
    const maxNum = Math.max(
      minNum,
      Math.min(Number(localMax) || priceBounds.max, priceBounds.max)
    );
    const left = ((minNum - priceBounds.min) / span) * 100;
    const right = 100 - ((maxNum - priceBounds.min) / span) * 100;
    return { left: Math.max(0, left), right: Math.max(0, right) };
  }, [hasValidPriceRange, priceBounds.min, priceBounds.max, localMin, localMax]);

  const activeChips = useMemo(() => {
    const chips: Array<{ groupKey: string; value: string }> = [];
    Object.entries(selectedVariants || {}).forEach(([groupKey, vals]) => {
      if (Array.isArray(vals)) {
        vals.forEach((value) => chips.push({ groupKey, value }));
      }
    });
    return chips;
  }, [selectedVariants]);

  const totalActiveIndicators =
    activeFilterCount > 0
      ? activeFilterCount
      : activeChips.length + (isPriceModified ? 1 : 0);

  const renderPanel = () => (
    <div className="min-w-0 space-y-5 text-[#14110D]">
      {/* ─── Editorial Header ─── */}
      <div className="border-b border-[#E2D8C5]/80 pb-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            
            <div className="min-w-0">
              <h2 className="truncate font-[family-name:var(--store-display)] text-base font-medium leading-none tracking-wide text-[#14110D]">
                Filter Selection
              </h2>
              {/* <p className="mt-1 truncate text-[10px] font-medium uppercase tracking-[0.18em] text-[#8A7F72]">
                {totalProducts} Curated Pieces
              </p> */}
            </div>
          </div>

          {totalActiveIndicators > 0 && (
            <button
              type="button"
              onClick={onResetAll}
              className="group inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#D8CEBE] bg-white/80 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#7A6E5D] transition-all hover:border-[#14110D] hover:bg-[#14110D] hover:text-[#F7F1E6]"
            >
              <RotateCcw className="h-2.5 w-2.5 transition-transform duration-500 group-hover:-rotate-180" />
              Reset
            </button>
          )}
        </div>

        {/* ─── Active Filter Chips ─── */}
        {(activeChips.length > 0 || isPriceModified) && (
          <div className="mt-3.5 flex flex-wrap gap-1.5 pt-1">
            {isPriceModified && (
              <button
                type="button"
                onClick={() => onPriceChange(priceBounds.min, priceBounds.max)}
                className="inline-flex max-w-full cursor-pointer items-center gap-1 rounded-full border border-[#B8935A]/40 bg-[#B8935A]/12 px-2.5 py-1 text-[10px] font-semibold text-[#14110D] transition hover:bg-[#B8935A]/20"
              >
                <span className="truncate">
                  ₹{priceRange.min.toLocaleString("en-IN")} – ₹
                  {priceRange.max.toLocaleString("en-IN")}
                </span>
                <X className="h-2.5 w-2.5 shrink-0 text-[#7A6E5D]" />
              </button>
            )}
            {activeChips.map(({ groupKey, value }) => (
              <button
                key={`${groupKey}:${value}`}
                type="button"
                onClick={() => onToggleVariant(groupKey, value)}
                className="inline-flex max-w-full cursor-pointer items-center gap-1 rounded-full border border-[#14110D]/15 bg-white/90 px-2.5 py-1 text-[10px] font-semibold capitalize text-[#14110D] shadow-2xs transition hover:border-[#14110D] hover:bg-[#14110D] hover:text-white"
              >
                <span className="shrink-0 text-[9px] uppercase tracking-wider opacity-60">
                  {groupKey}:
                </span>
                <span className="truncate">{value}</span>
                <X className="h-2.5 w-2.5 shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ─── Price Range ─── */}
      {hasValidPriceRange && (
        <div className="border-b border-[#E2D8C5]/80 pb-5">
          <button
            type="button"
            onClick={() => toggleSection("price")}
            className="group flex w-full cursor-pointer items-center justify-between gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#14110D]"
          >
            <span className="flex items-center gap-2">
              Price Range
              {isPriceModified && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#B8935A]" />
              )}
            </span>
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/70 bg-white/60 transition-colors group-hover:border-[#B8935A]/50 group-hover:bg-white">
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#7A6E5D] transition-transform duration-300 ${
                  (openSections["price"] ?? true) ? "rotate-180" : ""
                }`}
              />
            </span>
          </button>

          {(openSections["price"] ?? true) && (
            <div className="mt-4 space-y-4">
              <div className="relative pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-semibold tabular-nums text-[#14110D]">
                  <span className="rounded-lg border border-[#E2D8C5] bg-white/85 px-2.5 py-1 shadow-2xs">
                    ₹{(Number(localMin) || priceBounds.min).toLocaleString("en-IN")}
                  </span>
                  <span className="text-[9px] uppercase tracking-[0.2em] text-[#8A7F72]">
                    to
                  </span>
                  <span className="rounded-lg border border-[#E2D8C5] bg-white/85 px-2.5 py-1 shadow-2xs">
                    ₹{(Number(localMax) || priceBounds.max).toLocaleString("en-IN")}
                  </span>
                </div>

                {/* Dual-Range Track */}
                <div className="relative mt-4 h-1.5 w-full rounded-full bg-[#E2D8C5]">
                  <div
                    className="absolute top-0 h-full rounded-full bg-gradient-to-r from-[#8F6E3D] via-[#B8935A] to-[#14110D]"
                    style={{
                      left: `${trackPercentages.left}%`,
                      right: `${trackPercentages.right}%`,
                    }}
                  />
                  <input
                    type="range"
                    min={priceBounds.min}
                    max={priceBounds.max}
                    value={localMin}
                    onChange={(e) => {
                      const val = Math.min(
                        Number(e.target.value),
                        Math.max(priceBounds.min, Number(localMax) - 10)
                      );
                      setLocalMin(String(val));
                    }}
                    onMouseUp={applyPrice}
                    onTouchEnd={applyPrice}
                    aria-label="Minimum price"
                    className="pointer-events-none absolute -top-1.5 h-4 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#14110D] [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110"
                  />
                  <input
                    type="range"
                    min={priceBounds.min}
                    max={priceBounds.max}
                    value={localMax}
                    onChange={(e) => {
                      const val = Math.max(
                        Number(e.target.value),
                        Math.min(priceBounds.max, Number(localMin) + 10)
                      );
                      setLocalMax(String(val));
                    }}
                    onMouseUp={applyPrice}
                    onTouchEnd={applyPrice}
                    aria-label="Maximum price"
                    className="pointer-events-none absolute -top-1.5 h-4 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#B8935A] [&::-webkit-slider-thumb]:bg-[#14110D] [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="relative min-w-0">
                  <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-[#8A7F72]">
                    ₹
                  </span>
                  <input
                    type="number"
                    value={localMin}
                    onChange={(e) => setLocalMin(e.target.value)}
                    onBlur={applyPrice}
                    onKeyDown={(e) => e.key === "Enter" && applyPrice()}
                    aria-label="Minimum price input"
                    className="w-full min-w-0 rounded-xl border border-[#E2D8C5] bg-white/80 py-2 pl-6 pr-2 text-xs font-semibold tabular-nums text-[#14110D] outline-none transition focus:border-[#B8935A] focus:bg-white"
                  />
                </div>
                <div className="relative min-w-0">
                  <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-[#8A7F72]">
                    ₹
                  </span>
                  <input
                    type="number"
                    value={localMax}
                    onChange={(e) => setLocalMax(e.target.value)}
                    onBlur={applyPrice}
                    onKeyDown={(e) => e.key === "Enter" && applyPrice()}
                    aria-label="Maximum price input"
                    className="w-full min-w-0 rounded-xl border border-[#E2D8C5] bg-white/80 py-2 pl-6 pr-2 text-xs font-semibold tabular-nums text-[#14110D] outline-none transition focus:border-[#B8935A] focus:bg-white"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── Dynamic Variant Groups ─── */}
      {Object.entries(availableFilters).map(([groupKey, rawValues]) => {
        if (!rawValues || rawValues.length === 0) return null;
        const values = sortVariantValues(rawValues);
        const isOpen = openSections[groupKey] ?? true;
        const isColor = isColorOption(groupKey);
        const isMeasure = isMeasurementOption(groupKey);
        const activeList = selectedVariants[groupKey] || [];

        return (
          <div
            key={groupKey}
            className="min-w-0 border-b border-[#E2D8C5]/80 pb-5 last:border-0 last:pb-0"
          >
            <button
              type="button"
              onClick={() => toggleSection(groupKey)}
              className="group flex w-full cursor-pointer items-center justify-between gap-2 text-left text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#14110D]"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate">{groupKey}</span>
                {activeList.length > 0 && (
                  <span className="flex h-4 min-w-[16px] shrink-0 items-center justify-center rounded-full bg-[#B8935A] px-1 text-[9px] font-bold text-white">
                    {activeList.length}
                  </span>
                )}
              </span>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/70 bg-white/60 transition-colors group-hover:border-[#B8935A]/50 group-hover:bg-white">
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#7A6E5D] transition-transform duration-300 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </span>
            </button>

            {isOpen && (
              <div className="mt-3.5 min-w-0">
                {isColor ? (
                  <div className="flex flex-wrap gap-2.5">
                    {values.map((val) => {
                      const isSelected = activeList.includes(val);
                      const hex = getSwatchHex(
                        val,
                        colorHexMap[val.toLowerCase().trim()]
                      );
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => onToggleVariant(groupKey, val)}
                          title={val}
                          className={`group/swatch relative flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full p-0.5 transition-all duration-300 ${
                            isSelected
                              ? "scale-105 ring-2 ring-[#B8935A] ring-offset-2 ring-offset-[#FAF5EB]"
                              : "border border-[#D8CEBE] hover:scale-105 hover:border-[#14110D]"
                          }`}
                        >
                          <span
                            className="h-full w-full rounded-full border border-black/15 shadow-inner"
                            style={{ backgroundColor: hex }}
                          />
                          {isSelected && (
                            <Check
                              className="absolute h-3.5 w-3.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
                              strokeWidth={3}
                            />
                          )}
                          <span className="pointer-events-none absolute -top-7 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#14110D] px-2 py-0.5 text-[9px] font-semibold capitalize tracking-wider text-[#F7F1E6] opacity-0 shadow-md transition-opacity duration-150 group-hover/swatch:opacity-100">
                            {val}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : isMeasure ? (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {values.map((item) => {
                      const isSelected = activeList.includes(item);
                      const fullTitle = SIZE_LABELS[item.toUpperCase()] || item;
                      return (
                        <button
                          key={item}
                          type="button"
                          title={fullTitle}
                          onClick={() => onToggleVariant(groupKey, item)}
                          className={`flex min-h-[38px] w-full min-w-0 cursor-pointer items-center justify-center rounded-xl border px-2 py-1.5 text-center text-[10px] font-semibold leading-tight tracking-wide break-words transition-all duration-200 active:scale-95 ${
                            isSelected
                              ? "border-[#14110D] bg-[#14110D] text-[#F7F1E6] shadow-sm ring-1 ring-[#B8935A]/60"
                              : "border-[#E2D8C5] bg-white/80 text-[#5C5347] hover:border-[#B8935A] hover:bg-white hover:text-[#14110D]"
                          }`}
                        >
                          <span className="line-clamp-3">{item}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="custom-scrollbar max-h-60 space-y-2 overflow-y-auto pr-1">
                    {values.map((val) => {
                      const isSelected = activeList.includes(val);
                      return (
                        <label
                          key={val}
                          className={`group flex min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                            isSelected
                              ? "border-[#14110D]/20 bg-white font-semibold text-[#14110D] shadow-2xs"
                              : "border-transparent bg-transparent text-[#6A6156] hover:bg-white/60 hover:text-[#14110D]"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`relative flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition-all ${
                                isSelected
                                  ? "border-[#14110D] bg-[#14110D]"
                                  : "border-[#8A7F72]/50 bg-white group-hover:border-[#B8935A]"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => onToggleVariant(groupKey, val)}
                                className="absolute inset-0 cursor-pointer opacity-0"
                              />
                              {isSelected && (
                                <Check
                                  className="h-3 w-3 text-[#F7F1E6]"
                                  strokeWidth={3}
                                />
                              )}
                            </span>
                            <span className="break-words capitalize">{val}</span>
                          </span>
                          {isSelected && (
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#B8935A]" />
                          )}
                        </label>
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
  );

  return (
    <>
      {/* ─── Mobile / Tablet Top Bar ─── */}
      <div className="mb-5 flex items-center justify-between gap-3 border-y border-[#E2D8C5]/80 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex cursor-pointer items-center gap-2 rounded-full border border-[#D8CEBE] bg-white/85 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#14110D] shadow-2xs backdrop-blur-md transition active:scale-95"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#8F6E3D]" />
          <span>Refine</span>
          {totalActiveIndicators > 0 && (
            <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#B8935A] px-1 text-[9px] font-bold text-white">
              {totalActiveIndicators}
            </span>
          )}
        </button>
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A6E5D]">
          {totalProducts} Pieces
        </span>
      </div>

      {/* ─── Desktop Growable Glass Sidebar ─── */}
      <aside className="hidden w-full max-w-[300px] shrink-0 lg:block lg:pr-7 xl:max-w-[320px] xl:pr-9">
        <div className="relative rounded-[28px] border border-[#E2D8C5]/90 bg-gradient-to-b from-[#FAF5EB]/95 to-[#F4ECE0]/90 p-5 shadow-[0_14px_40px_rgba(20,17,13,0.06)] backdrop-blur-2xl xl:p-6">
          <div className="pointer-events-none absolute inset-0 rounded-[28px] ring-1 ring-inset ring-white/70" />
          {renderPanel()}
        </div>
      </aside>

      {/* ─── Mobile / Tablet Responsive Drawer ─── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#14110D]/45 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />

          <div className="relative ml-auto flex h-full w-full max-w-md flex-col bg-[#FAF5EB] shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-[#E2D8C5] px-5 py-4 sm:px-6 sm:py-5">
              <div className="min-w-0">
                <span className="font-[family-name:var(--store-display)] text-lg font-medium tracking-wide text-[#14110D]">
                  Filter Atelier
                </span>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#8A7F72]">
                  {totalProducts} Matching Pieces
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E2D8C5] bg-white text-[#14110D] shadow-2xs transition hover:bg-[#14110D] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
              <div className="rounded-[24px] border border-[#E2D8C5]/80 bg-white/65 p-4 backdrop-blur-xl sm:p-5">
                {renderPanel()}
              </div>
            </div>

            <div className="shrink-0 border-t border-[#E2D8C5] bg-[#FAF5EB] p-4 sm:p-5">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-[#14110D] text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#F7F1E6] shadow-lg transition hover:bg-[#8F6E3D] active:scale-95"
              >
                View {totalProducts} Pieces
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}